import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, Modifier } from '@prisma/client';
import { PrismaService } from '../prisma.service';

export interface CreateModifierDto {
  name: string;
  extraPrice: string;
  active?: boolean;
}
export interface UpdateModifierDto {
  name?: string;
  extraPrice?: string;
  active?: boolean;
}
export interface ListParams {
  q?: string;
  page: number;
  pageSize: number;
  active?: boolean;
}
export interface ListResult {
  items: Modifier[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable()
export class ModifiersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateModifierDto): Promise<Modifier> {
    const created = await this.prisma.modifier.create({
      data: {
        name: dto.name,
        extraPrice: dto.extraPrice, // Prisma aceita string/number/Decimal
        active: dto.active ?? true,
      },
    });
    return created;
  }

  async findAll(params: ListParams): Promise<ListResult> {
    const { q, page, pageSize, active } = params;

    const where: Prisma.ModifierWhereInput = {
      ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      ...(typeof active === 'boolean' ? { active } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.modifier.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.modifier.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  async findOne(id: string): Promise<Modifier> {
    const modifier = await this.prisma.modifier.findUnique({ where: { id } });
    if (!modifier) throw new NotFoundException('Modificador não encontrado');
    return modifier;
  }

  async update(id: string, dto: UpdateModifierDto): Promise<Modifier> {
    // garante 404 se não existir
    await this.findOne(id);

    const updated = await this.prisma.modifier.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.extraPrice ? { extraPrice: dto.extraPrice } : {}),
        ...(typeof dto.active === 'boolean' ? { active: dto.active } : {}),
      },
    });

    return updated;
  }

  async remove(id: string): Promise<{ ok: true }> {
    // bloqueia remoção se algum produto usar esse modificador
    const vinculado = await this.prisma.productModifier.findFirst({
      where: { modifierId: id },
      select: { productId: true },
    });
    if (vinculado) throw new BadRequestException('Modificador vinculado a produto.');

    await this.findOne(id);
    await this.prisma.modifier.delete({ where: { id } });
    return { ok: true };
  }
}
