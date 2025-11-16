import { Injectable, OnModuleInit, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class RabbitMQService implements OnModuleInit {
  constructor(@Inject('IMAGE_UPLOAD_SERVICE') private readonly client: ClientProxy) {}

  async onModuleInit() {
    await this.client.connect(); 
  }

  sendImageUploadMessage(message: any) {
    this.client.emit('upload_image', message); 
  }
}
