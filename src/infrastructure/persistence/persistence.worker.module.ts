import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { WasteRepositoryWorker } from './prisma/repositories/waste.repository.worker';
import { WASTE_REPOSITORY_TOKEN } from './constants';

@Module({
  providers: [
    PrismaService,
    {
      provide: WASTE_REPOSITORY_TOKEN,
      useClass: WasteRepositoryWorker,
    },
  ],
  exports: [WASTE_REPOSITORY_TOKEN],
})
export class PersistenceWorkerModule {}
