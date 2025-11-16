
import { NestFactory } from '@nestjs/core';
import { Transport } from '@nestjs/microservices';
import * as dotenv from 'dotenv';
import { WorkerModule } from './infrastructure/queue/worker.module';

dotenv.config();

async function bootstrap() {
  const app = await NestFactory.createMicroservice(WorkerModule, {
    transport: Transport.RMQ,
    options: {
      urls: [process.env.RABBITMQ_URL || 'amqp://localhost:5672'],
      queue: process.env.RABBITMQ_QUEUE || 'upload_image_queue',
      queueOptions: {
        durable: true,
      },
    },
  });

  await app.listen();
  console.log('🐇 RabbitMQ worker is running...');
}

bootstrap();
