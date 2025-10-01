import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type JwtFromRequestFunction } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import type { JwtPayload, JwtUser } from '../auth.types';

// extractor fora da classe (ou declarado antes do super)
const fromAuthHeader: JwtFromRequestFunction<Request> = (req) => {
  const raw = req?.headers?.authorization;
  if (typeof raw !== 'string') return null;

  const parts = raw.split(' ');
  const type = parts[0]?.toLowerCase();
  const token = parts[1];

  return type === 'bearer' && typeof token === 'string' && token.length > 0 ? token : null;
};

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    // NÃO use this aqui. Leia o segredo a partir do parâmetro 'config'
    const secret = config.get<string>('JWT_ACCESS_SECRET');
    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET não definido nas variáveis de ambiente');
    }

    super({
      jwtFromRequest: fromAuthHeader,
      secretOrKey: secret,
      ignoreExpiration: false,
    });
  }

  validate(payload: JwtPayload): JwtUser {
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}
