import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client as MinioClient } from 'minio';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';

@Injectable()
export class S3Service {
  constructor(
    private readonly configService: ConfigService,
    private readonly client: MinioClient
  ) {}

  @Trace('S3Service.uploadFile')
  async uploadFile(key: string, buffer: Buffer, bucket: string): Promise<void> {
    await this.client.putObject(bucket, key, buffer);
  }

  @Trace('S3Service.getDownloadLink')
  async getDownloadLink(
    key: string,
    bucket: string,
    expiresIn: number = this.configService.getOrThrow<number>('s3.expire-in-links-seconds')
  ): Promise<string> {
    return await this.client.presignedGetObject(bucket, key, expiresIn);
  }

  @Trace('S3Service.getViewLink')
  async getViewLink(
    key: string,
    bucket: string,
    expiresIn: number = this.configService.getOrThrow<number>('s3.expire-in-links-seconds')
  ): Promise<string> {
    const filename = key.split('/').pop();
    const params = {
      'response-content-disposition': `inline; filename="${filename}.pdf"`,
      'response-content-type': 'application/pdf'
    };
    return this.client.presignedGetObject(bucket, key, expiresIn, params);
  }

  @Trace('S3Service.getFile', { root: false }, { logInput: true, logOutput: true })
  async getFile(bucket: string, key: string): Promise<Buffer> {
    try {
      const stream = await this.client.getObject(bucket, key);
      const chunks: Buffer[] = [];
      return await new Promise<Buffer>((resolve, reject) => {
        stream.on('data', (chunk: Buffer) => chunks.push(chunk));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', (err) => reject(err));
      });
    } catch (err) {
      throw err;
    }
  }

  @Trace('S3Service.removeFile')
  async removeFile(key: string, bucket: string) {
    return await this.client.removeObject(bucket, key);
  }
}
