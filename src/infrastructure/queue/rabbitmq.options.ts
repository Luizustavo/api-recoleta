import { Transport, MicroserviceOptions } from '@nestjs/microservices';

export const rabbitMQOptions: MicroserviceOptions = {
  transport: Transport.RMQ,
  options: {
    urls: [process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672'],
    queue: process.env.RABBITMQ_QUEUE || 'image_upload_queue',
    queueOptions: {
      durable: true,
    },
  },
};
