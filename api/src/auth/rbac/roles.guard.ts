import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import type { JwtUser } from '../auth.types';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', ctx.getHandler()) ?? [];
    if (requiredRoles.length === 0) return true;

    const req = ctx.switchToHttp().getRequest<Request>();
    const user = req.user as JwtUser | undefined;

    if (!user) throw new ForbiddenException('No user in request');
    if (!requiredRoles.includes(user.role)) throw new ForbiddenException('Insufficient role');

    return true;
  }
}
