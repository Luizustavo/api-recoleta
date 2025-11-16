import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TelemetryModule } from './infrastructure/telemetry/telemetry.module';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { PresentationModule } from './infrastructure/presentation/presentation.module';
import { AzureBlobModule } from './infrastructure/storage/azure-blob.module';
import { WasteImageController } from './infrastructure/storage/image.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TelemetryModule,
    PersistenceModule,
    PresentationModule,
    AzureBlobModule, 
  ],
  controllers: [WasteImageController], 
  providers: [],
})
export class AppModule {}
