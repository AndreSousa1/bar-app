import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { Prisma } from '@prisma/client';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: { name: string }) {
    try {
      return await this.prisma.category.create({ data: { name: dto.name } });
    } catch (e) {
      console.error('Erro ao criar categoria:', e);
      throw new BadRequestException('Não foi possível criar a categoria (talvez nome já exista).');
    }
  }

  async findAll(params: { q?: string; page: number; pageSize: number }) {
    const { q, page, pageSize } = params;
    const where: Prisma.CategoryWhereInput = q
      ? { name: { contains: q, mode: 'insensitive' } }
      : {};
    const [items, total] = await Promise.all([
      this.prisma.category.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.category.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  async findOne(id: string) {
    const cat = await this.prisma.category.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Categoria não encontrada');
    return cat;
  }

  async update(id: string, dto: { name?: string }) {
    await this.findOne(id);
    try {
      return await this.prisma.category.update({
        where: { id },
        data: { ...(dto.name ? { name: dto.name } : {}) },
      });
    } catch {
      throw new BadRequestException('Não foi possível atualizar a categoria.');
    }
  }

  async remove(id: string) {
    // checa se há produtos vinculados
    const count = await this.prisma.product.count({ where: { categoryId: id } });
    if (count > 0) throw new BadRequestException('Categoria possui produtos vinculados.');

    await this.findOne(id);
    await this.prisma.category.delete({ where: { id } });
    return { ok: true };
  }
}
