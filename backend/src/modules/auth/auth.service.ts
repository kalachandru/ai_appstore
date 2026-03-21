import {
  Injectable,
  Inject,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { DB_POOL } from '../../database/database.module';

export interface TokenPair {
  access_token: string;
  refresh_token: string;
}

export interface UserRecord {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
  avatar_url: string | null;
  is_active: boolean;
  created_at: Date;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly BCRYPT_ROUNDS = 12;

  constructor(
    @Inject(DB_POOL) private readonly db: Pool,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<TokenPair> {
    const existingResult = await this.db.query<{ id: string }>(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()],
    );

    if (existingResult.rows.length > 0) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, this.BCRYPT_ROUNDS);
    const userId = uuidv4();

    await this.db.query(
      `INSERT INTO users (id, email, password_hash, display_name, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'user', true, NOW(), NOW())`,
      [userId, email.toLowerCase(), passwordHash, displayName || null],
    );

    return this.generateTokens(userId, email.toLowerCase(), 'user');
  }

  async login(email: string, password: string): Promise<TokenPair> {
    const result = await this.db.query<UserRecord & { password_hash: string }>(
      'SELECT id, email, password_hash, role, is_active, display_name FROM users WHERE email = $1',
      [email.toLowerCase()],
    );

    if (result.rows.length === 0) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const user = result.rows[0];

    if (!user.is_active) {
      throw new UnauthorizedException('Account is inactive. Please contact support.');
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.db.query(
      'UPDATE users SET last_login_at = NOW() WHERE id = $1',
      [user.id],
    );

    return this.generateTokens(user.id, user.email, user.role);
  }

  async refreshToken(refreshToken: string): Promise<TokenPair> {
    let payload: JwtPayload;

    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET') ||
                this.configService.get<string>('JWT_SECRET') + '_refresh',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const result = await this.db.query<{ id: string; email: string; role: string; is_active: boolean }>(
      'SELECT id, email, role, is_active FROM users WHERE id = $1',
      [payload.sub],
    );

    if (result.rows.length === 0 || !result.rows[0].is_active) {
      throw new UnauthorizedException('User not found or inactive.');
    }

    const user = result.rows[0];
    return this.generateTokens(user.id, user.email, user.role);
  }

  async validateGoogleUser(profile: {
    id: string;
    emails?: Array<{ value: string }>;
    displayName?: string;
    photos?: Array<{ value: string }>;
  }): Promise<UserRecord> {
    const email = profile.emails?.[0]?.value;

    if (!email) {
      throw new UnauthorizedException('Google profile does not have an email address.');
    }

    const existingResult = await this.db.query<UserRecord>(
      'SELECT id, email, display_name, role, avatar_url, is_active FROM users WHERE email = $1',
      [email.toLowerCase()],
    );

    if (existingResult.rows.length > 0) {
      const user = existingResult.rows[0];

      await this.db.query(
        'UPDATE users SET last_login_at = NOW(), google_id = $2 WHERE id = $1',
        [user.id, profile.id],
      );

      return user;
    }

    const userId = uuidv4();
    const displayName = profile.displayName || email.split('@')[0];
    const avatarUrl = profile.photos?.[0]?.value || null;

    const insertResult = await this.db.query<UserRecord>(
      `INSERT INTO users (id, email, display_name, avatar_url, google_id, role, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'user', true, NOW(), NOW())
       RETURNING id, email, display_name, role, avatar_url, is_active, created_at`,
      [userId, email.toLowerCase(), displayName, avatarUrl, profile.id],
    );

    return insertResult.rows[0];
  }

  generateTokens(userId: string, email: string, role: string): TokenPair {
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: userId,
      email,
      role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '1h',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret:
        this.configService.get<string>('JWT_REFRESH_SECRET') ||
        this.configService.get<string>('JWT_SECRET') + '_refresh',
      expiresIn: '30d',
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async requestPasswordReset(email: string): Promise<void> {
    const result = await this.db.query<{ id: string; email: string }>(
      'SELECT id, email FROM users WHERE email = $1 AND is_active = true',
      [email.toLowerCase()],
    );

    // Always return success to prevent user enumeration
    if (result.rows.length === 0) return;

    const user = result.rows[0];
    const resetToken = this.jwtService.sign(
      { sub: user.id, purpose: 'password_reset' },
      {
        secret: this.configService.get<string>('JWT_SECRET') + '_reset',
        expiresIn: '1h',
      },
    );

    const tokenHash = await bcrypt.hash(resetToken, 8);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.db.query(
      `UPDATE users SET reset_token_hash = $1, reset_token_expires_at = $2 WHERE id = $3`,
      [tokenHash, expiresAt, user.id],
    );

    const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${encodeURIComponent(resetToken)}`;

    // In production, send via email. For now, log to console.
    this.logger.log(`[PASSWORD RESET] ${user.email} → ${resetUrl}`);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    let payload: JwtPayload;

    try {
      payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('JWT_SECRET') + '_reset',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired reset token.');
    }

    if ((payload as unknown as { purpose?: string }).purpose !== 'password_reset') {
      throw new UnauthorizedException('Invalid token purpose.');
    }

    const result = await this.db.query<{ id: string; reset_token_hash: string; reset_token_expires_at: Date }>(
      `SELECT id, reset_token_hash, reset_token_expires_at
       FROM users WHERE id = $1 AND is_active = true`,
      [payload.sub],
    );

    if (result.rows.length === 0 || !result.rows[0].reset_token_hash) {
      throw new UnauthorizedException('Invalid or expired reset token.');
    }

    const user = result.rows[0];

    if (new Date() > user.reset_token_expires_at) {
      throw new UnauthorizedException('Reset token has expired.');
    }

    const tokenValid = await bcrypt.compare(token, user.reset_token_hash);
    if (!tokenValid) {
      throw new UnauthorizedException('Invalid reset token.');
    }

    const passwordHash = await bcrypt.hash(newPassword, this.BCRYPT_ROUNDS);

    await this.db.query(
      `UPDATE users SET password_hash = $1, reset_token_hash = NULL, reset_token_expires_at = NULL, updated_at = NOW()
       WHERE id = $2`,
      [passwordHash, user.id],
    );
  }

  async validateUser(userId: string): Promise<UserRecord | null> {
    const result = await this.db.query<UserRecord>(
      'SELECT id, email, display_name, role, avatar_url, is_active, created_at FROM users WHERE id = $1 AND is_active = true',
      [userId],
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }
}
