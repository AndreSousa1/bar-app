import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { TableStatus } from '@prisma/client';

function slugify(num: number): string {
  return `mesa-${num}`;
}

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: { number: number; slug?: string }) {
    const slug = dto.slug?.trim() || slugify(dto.number);

    // unicidade de number/slug é garantida por índices; tratamos erro amigável
    try {
      return await this.prisma.table.create({
        data: { number: dto.number, slug, status: TableStatus.AVAILABLE },
      });
    } catch {
      throw new BadRequestException('Número ou slug já existentes.');
    }
  }

  async findAll(params: { q?: string; page: number; pageSize: number; status?: TableStatus }) {
    const { page, pageSize, status } = params;
    const where = status ? { status } : {};
    const [items, total] = await Promise.all([
      this.prisma.table.findMany({
        where,
        orderBy: { number: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.table.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  async findOne(id: string) {
    const t = await this.prisma.table.findUnique({ where: { id } });
    if (!t) throw new NotFoundException('Mesa não encontrada');
    return t;
  }

  async update(id: string, dto: { number?: number; slug?: string; status?: TableStatus }) {
    await this.findOne(id);
    try {
      return await this.prisma.table.update({
        where: { id },
        data: {
          ...(typeof dto.number === 'number' ? { number: dto.number } : {}),
          ...(dto.slug ? { slug: dto.slug } : {}),
          ...(dto.status ? { status: dto.status } : {}),
        },
      });
    } catch {
      throw new BadRequestException(
        'Não foi possível atualizar a mesa (conflito de number/slug?).',
      );
    }
  }

  async remove(id: string) {
    // regra simples: impedir exclusão se houver pedidos na mesa
    const count = await this.prisma.order.count({ where: { tableId: id } });
    if (count > 0) throw new BadRequestException('Mesa possui pedidos vinculados.');

    await this.findOne(id);
    await this.prisma.table.delete({ where: { id } });
    return { ok: true };
  }
}
