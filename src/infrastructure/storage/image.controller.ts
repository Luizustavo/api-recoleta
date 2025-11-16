import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { Response } from 'express';
import { AzureBlobService } from './azure-blob.service';

@Controller() 
export class WasteImageController {
  constructor(private readonly azureBlobService: AzureBlobService) {}

  
  @Get('wastes/:imageName')
  async getWasteImage(@Param('imageName') imageName: string, @Res() res: Response) {
    const blobPath = `wastes/${imageName}`;
    return this.serveImage(blobPath, res);
  }

  
  @Get('api/waste-image/*')
  async getImage(@Param() params, @Res() res: Response) {
    const blobPath = params[0];
    return this.serveImage(blobPath, res);
  }

  private async serveImage(blobPath: string, res: Response) {
    console.log('[WasteImageController] Tentando baixar blob:', blobPath);

    try {
      const buffer = await this.azureBlobService.downloadBlob(blobPath);

      if (!buffer) {
        console.log('[WasteImageController] Nenhum dado recebido do Azure Blob');
        throw new NotFoundException('Imagem não encontrada');
      }

      
      const ext = blobPath.split('.').pop()?.toLowerCase();
      let mimeType = 'application/octet-stream';
      if (ext === 'png') mimeType = 'image/png';
      else if (ext === 'jpg' || ext === 'jpeg') mimeType = 'image/jpeg';
      else if (ext === 'gif') mimeType = 'image/gif';
      else if (ext === 'webp') mimeType = 'image/webp';

      console.log('[WasteImageController] Enviando imagem com MIME:', mimeType);

      res.setHeader('Content-Type', mimeType);
      res.send(buffer);
    } catch (error) {
      console.log('[WasteImageController] Erro ao buscar imagem:', error.message);
      throw new NotFoundException('Imagem não encontrada');
    }
  }
}