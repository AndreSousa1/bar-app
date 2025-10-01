import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { Role } from '@prisma/client';

type CreateUserInput = {
  name: string;
  email: string;
  password: string; // texto puro de entrada
  role: Role;
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create({ name, email, password, role }: CreateUserInput) {
    const saltRounds = Number(this.config.get('BCRYPT_SALT_ROUNDS') ?? 10);
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // no schema o campo chama "password" — vamos salvar o hash nele
    return this.prisma.user.create({
      data: { name, email, password: passwordHash, role },
    });
  }
}
