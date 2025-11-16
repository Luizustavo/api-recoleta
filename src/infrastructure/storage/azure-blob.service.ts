import { Injectable, Logger } from '@nestjs/common';
import { BlobServiceClient } from '@azure/storage-blob';
import { v4 as uuidv4 } from 'uuid';
import * as sharp from 'sharp';
import * as path from 'path';

@Injectable()
export class AzureBlobService {
  private readonly logger = new Logger(AzureBlobService.name);
  private blobServiceClient: BlobServiceClient;
  private containerName: string;

  constructor() {
    // Carrega dotenv apenas se não estiver em produção
    if (process.env.NODE_ENV !== 'production') {
      require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });
      this.logger.log('Carregando .env local');
    } else {
      this.logger.log('Rodando em produção, usando Environment Variables');
    }

    this.containerName = process.env.AZURE_STORAGE_CONTAINER || 'waste-images';

    if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
      throw new Error('AZURE_STORAGE_CONNECTION_STRING não configurada');
    }

    this.blobServiceClient = BlobServiceClient.fromConnectionString(
      process.env.AZURE_STORAGE_CONNECTION_STRING,
    );
  }

 
  async uploadBase64Image(base64: string, folder = 'wastes'): Promise<string> {
    const buffer = Buffer.from(base64, 'base64');
    const { format } = await sharp(buffer).metadata();

    if (!format) throw new Error('Não foi possível detectar o formato da imagem');

    const extension = format;
    const fileName = `${uuidv4()}.${extension}`;
    const blobName = `${folder}/${fileName}`;

    const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    if (!(await containerClient.exists())) await containerClient.create();

    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: { blobContentType: `image/${format}` },
    });

    this.logger.log('Imagem enviada para Blob Storage: ' + blobName);
    return blobName;
  }

  /** Download da imagem como Buffer */
  async downloadBlob(blobName: string): Promise<Buffer> {
    const containerClient = this.blobServiceClient.getContainerClient(this.containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    this.logger.log('Tentando baixar blob: ' + blobName);

    
    const containerExists = await containerClient.exists();
    this.logger.log(`Container "${this.containerName}" existe? ${containerExists}`);

  
    const blobExists = await blockBlobClient.exists();
    this.logger.log(`Blob "${blobName}" existe? ${blobExists}`);

    if (!blobExists) {
      throw new Error('Blob não encontrado: ' + blobName);
    }

    const downloadResponse = await blockBlobClient.download(0);
    if (!downloadResponse.readableStreamBody) throw new Error('Stream do blob inválida');

    const stream = downloadResponse.readableStreamBody;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    this.logger.log('Download concluído: ' + blobName);
    return Buffer.concat(chunks);
  }

}
