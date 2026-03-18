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
