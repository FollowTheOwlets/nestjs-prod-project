import { Injectable } from '@nestjs/common';
import { S3Service } from '~src/data/storages/s3/s3.service';
import { ConfigService } from '@nestjs/config';
import { ActDataService } from '~src/data/modules/act/act-data.service';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';

@Injectable()
export class ActS3DataService {
  private readonly bucket: string;

  constructor(
    private readonly s3Service: S3Service,
    private readonly configService: ConfigService,
    private readonly actDataService: ActDataService
  ) {
    this.bucket = this.configService.getOrThrow('s3.buckets.act');
  }

  @Trace('ActS3DataService.getViewLink')
  async getViewLink(id: number): Promise<string | null> {
    const act = await this.actDataService.findById(id);
    if (!act) {
      return null;
    }
    return this.s3Service.getViewLink(`${act.id}`, this.bucket);
  }

  @Trace('ActS3DataService.uploadFile')
  async uploadFile(name: string, buffer: Buffer<ArrayBuffer>) {
    return this.s3Service.uploadFile(name, buffer, this.bucket);
  }
}
