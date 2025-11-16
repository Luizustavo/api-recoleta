import { Injectable, Logger, Inject } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AzureBlobService } from '../storage/azure-blob.service';
import { WASTE_REPOSITORY_TOKEN } from '../persistence/constants';

interface ImageUploadMessage {
  base64Image: string;
  userId: string;
  wasteId: string;
}

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    private readonly azureBlobService: AzureBlobService,

    @Inject(WASTE_REPOSITORY_TOKEN)
    private readonly wasteRepository: any,  // 👈 MUDOU!
  ) {}

  @EventPattern('upload_image')
  async handleUploadImage(@Payload() data: ImageUploadMessage) {
    try {
      this.logger.log(
        `Processing image for wasteId=${data.wasteId}, userId=${data.userId}`
      );

      // 1️⃣ Upload da imagem para o Azure Blob Storage
      const blobName = await this.azureBlobService.uploadBase64Image(data.base64Image);
      this.logger.log(`Image uploaded to Azure Blob Storage: ${blobName}`);

      // 2️⃣ Atualiza o WasteEntity com a URL da imagem
      const waste = await this.wasteRepository.findById(data.wasteId);

      if (!waste) {
        this.logger.warn(`Waste not found for wasteId=${data.wasteId}`);
        return;
      }

      const images = Array.isArray(waste.images) ? waste.images : [];
      images.push(blobName);

      await this.wasteRepository.update(waste.id, { images });

      this.logger.log(`Waste updated with new image: ${blobName}`);
    } catch (error) {
      this.logger.error(`Error processing image: ${error}`);
    }
  }
}
