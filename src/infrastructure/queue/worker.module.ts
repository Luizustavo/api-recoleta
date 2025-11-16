// src/infrastructure/queue/worker.module.ts
import { Module } from '@nestjs/common';
import { WorkerService } from './worker.service';
import { AzureBlobModule } from '../storage/azure-blob.module';
import { PersistenceModule } from '../persistence/persistence.module';

@Module({
  imports: [
    AzureBlobModule,
    PersistenceModule, 
  ],
  providers: [WorkerService],
  controllers: [WorkerService], 
})
export class WorkerModule {}
