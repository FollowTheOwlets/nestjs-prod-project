import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client as MinioClient, ClientOptions } from 'minio';
import { S3Service } from '~src/data/storages/s3/s3.service';

@Module({
  providers: [
    {
      provide: MinioClient,
      useFactory: (config: ConfigService) => {
        return new MinioClient(config.getOrThrow<ClientOptions>('s3'));
      },
      inject: [ConfigService]
    },
    S3Service
  ],
  exports: [S3Service]
})
export class S3Module {}
