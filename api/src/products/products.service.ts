import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import type { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: { name: string; price: string; categoryId: string; active?: boolean }) {
    // valida existência da categoria
    const cat = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!cat) throw new BadRequestException('Categoria inexistente.');

    return this.prisma.product.create({
      data: {
        name: dto.name,
        // Prisma aceita string para Decimal
        price: dto.price,
        categoryId: dto.categoryId,
        active: dto.active ?? true,
      },
    });
  }

  async findAll(params: {
    q?: string;
    page: number;
    pageSize: number;
    categoryId?: string;
    active?: boolean;
  }) {
    const { q, page, pageSize, categoryId, active } = params;

    const where: Prisma.ProductWhereInput = {
      ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(typeof active === 'boolean' ? { active } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { category: true },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  async findOne(id: string) {
    const prod = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!prod) throw new NotFoundException('Produto não encontrado');
    return prod;
  }

  async update(
    id: string,
    dto: { name?: string; price?: string; categoryId?: string; active?: boolean },
  ) {
    // valida id
    await this.findOne(id);

    if (dto.categoryId) {
      const cat = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!cat) throw new BadRequestException('Categoria inexistente.');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.price ? { price: dto.price } : {}),
        ...(typeof dto.active === 'boolean' ? { active: dto.active } : {}),
        ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
      },
    });
  }

  async remove(id: string) {
    // checar se há order items vinculados
    const count = await this.prisma.orderItem.count({ where: { productId: id } });
    if (count > 0) throw new BadRequestException('Produto está presente em pedidos.');

    await this.findOne(id);
    await this.prisma.product.delete({ where: { id } });
    return { ok: true };
  }
}
