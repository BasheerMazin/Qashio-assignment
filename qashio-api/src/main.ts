import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        clientId: 'events-consumer',
        brokers: [configService.get<string>('kafka.broker', 'localhost:9092')],
      },
      consumer: {
        groupId: 'events-consumer-group',
      },
    },
  });

  await app.startAllMicroservices();
  await app.listen(configService.get<number>('PORT', 3000));
}
void bootstrap();
