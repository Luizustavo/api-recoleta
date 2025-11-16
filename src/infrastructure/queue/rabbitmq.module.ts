// src/infrastructure/queue/rabbitmq.module.ts

import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

export const IMAGE_UPLOAD_SERVICE = 'IMAGE_UPLOAD_SERVICE';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: IMAGE_UPLOAD_SERVICE,
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'],
          queue: process.env.RABBITMQ_QUEUE ?? 'image_upload_queue',
          queueOptions: { durable: true },
        },
      },
    ]),
  ],
  exports: [ClientsModule], 
})
export class RabbitMQModule {}
