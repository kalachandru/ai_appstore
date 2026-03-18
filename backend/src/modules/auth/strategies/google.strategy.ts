import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as GoogleOAuthStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService, UserRecord } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(GoogleOAuthStrategy, 'google') {
  private readonly logger = new Logger(GoogleStrategy.name);

  constructor(
    private readonly authService: AuthService,
    configService: ConfigService,
  ) {
    const clientID = configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = configService.get<string>('GOOGLE_CLIENT_SECRET');
    const callbackURL = configService.get<string>('GOOGLE_CALLBACK_URL') ||
      'http://localhost:3001/api/v1/auth/google/callback';

    if (!clientID || !clientSecret) {
      // In dev mode without Google credentials, use placeholder values.
      // Google OAuth endpoints will return errors if called, but the app will start.
      Logger.warn(
        'GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set. Google OAuth will not function.',
        GoogleStrategy.name,
      );
    }

    super({
      clientID: clientID || 'GOOGLE_CLIENT_ID_NOT_SET',
      clientSecret: clientSecret || 'GOOGLE_CLIENT_SECRET_NOT_SET',
      callbackURL,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const user: UserRecord = await this.authService.validateGoogleUser(profile);
      done(null, user);
    } catch (error) {
      this.logger.error('Google OAuth validation failed', error);
      done(error as Error, undefined);
    }
  }
}
