import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AzureBlobService } from '@/infrastructure/storage/azure-blob.service';

@Controller()
export class ImageUploadConsumer {
  private readonly logger = new Logger(ImageUploadConsumer.name);

  constructor(private readonly azureBlobService: AzureBlobService) {}

  @EventPattern('upload_image')
  async handleUpload(@Payload() data: any) {
    try {
      const { base64Image, userId, wasteId } = data;
      this.logger.log(`Processando imagem para userId=${userId}`);

      const blobName = await this.azureBlobService.uploadBase64Image(base64Image);
      this.logger.log(`Imagem enviada com sucesso: ${blobName}`);

    } catch (error) {
      this.logger.error(`Erro ao processar imagem: ${error}`);
    }
  }
}
