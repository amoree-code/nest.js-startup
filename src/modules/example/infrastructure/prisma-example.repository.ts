import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../lib/prisma/prisma.service.js';
import { type Paginated, pageOf } from '../../../shared/pagination/pagination.js';
import type { Example } from '../domain/example.js';
import { type ExampleFilter, ExampleRepository } from '../domain/example.repository.js';

@Injectable()
export class PrismaExampleRepository extends ExampleRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async list({ name, status, ...request }: ExampleFilter): Promise<Paginated<Example>> {
    const where: Prisma.ExampleWhereInput = {
      ...(name && { name: { contains: name, mode: 'insensitive' } }),
      ...(status && { status }),
    };
    const { skip, take, meta } = pageOf(request, await this.prisma.example.count({ where }));
    const items = await this.prisma.example.findMany({
      where,
      skip,
      take,
      // The id settles rows created in the same millisecond, or they could repeat across pages.
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });
    return { items, ...meta };
  }

  create(name: string): Promise<Example> {
    return this.prisma.example.create({ data: { name } });
  }

  // The "many" forms: one query, and a missing row is an empty result instead of a Prisma error.
  async rename(id: string, name: string): Promise<Example | null> {
    const [example] = await this.prisma.example.updateManyAndReturn({
      where: { id },
      data: { name },
    });
    return example ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.example.deleteMany({ where: { id } });
    return count > 0;
  }
}
