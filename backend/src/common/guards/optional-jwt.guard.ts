import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Tries to decode the JWT if present — sets req.user if valid.
 * Does NOT reject unauthenticated requests (allows anonymous access).
 */
@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest<TUser = unknown>(_err: unknown, user: TUser): TUser {
    // Unlike JwtAuthGuard, never throw — just return null for unauthenticated
    return (user ?? null) as TUser;
  }
}
