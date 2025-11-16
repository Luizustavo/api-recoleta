import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WASTE_REPOSITORY_TOKEN } from '../../constants';

@Injectable()
export class WasteRepositoryWorker {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.waste.findUnique({ where: { id } });
  }

  async update(id: string, data: Partial<any>) {
    return this.prisma.waste.update({
      where: { id },
      data,
    });
  }
}
