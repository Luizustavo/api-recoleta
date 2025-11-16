import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';

@Controller()
export class ImageUploadController {
  @EventPattern('upload_image')
  handleUploadImage(@Payload() data: any) {
    console.log('Mensagem recebida no worker:', data);
    
}
}