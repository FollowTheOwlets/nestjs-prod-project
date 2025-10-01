import { Injectable } from '@nestjs/common';
import { S3Service } from '~src/data/storages/s3/s3.service';
import { ConfigService } from '@nestjs/config';
import { OfferIndexDataService } from '~src/data/modules/offer-index/offer-index-data.service';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { OfferIndexEntity } from '~src/data/modules/offer-index/entities/offer-index.entity';
import { ClientInfoEntity } from '~src/data/modules/client-info/entities/client-info.entity';

@Injectable()
export class OfferS3DataService {
  private readonly bucket: string;

  constructor(
    private readonly s3Service: S3Service,
    private readonly configService: ConfigService,
    private readonly offerIndexDataService: OfferIndexDataService
  ) {
    this.bucket = this.configService.getOrThrow('s3.buckets.offer');
  }

  @Trace('OfferS3DataService.getViewLink')
  async getViewLink(
    phone: string,
    retailPoint: string,
    loyaltyProgram: string
  ): Promise<string | null> {
    const offer =
      await this.offerIndexDataService.findActualOfferByPhoneAndRetailPointAndLoyaltyProgram(
        phone,
        retailPoint,
        loyaltyProgram
      );
    if (!offer || !offer.hasS3Save) {
      return null;
    }
    return this.s3Service.getViewLink(
      this.key(offer.id, phone, retailPoint, loyaltyProgram),
      this.bucket
    );
  }

  @Trace('OfferS3DataService.uploadFile')
  async uploadFile(
    offerIndex: OfferIndexEntity,
    client: ClientInfoEntity,
    buffer: Buffer<ArrayBufferLike>
  ) {
    return this.s3Service.uploadFile(
      this.key(offerIndex.id, client.phone, offerIndex.retailPoint, offerIndex.loyaltyProgram),
      buffer,
      this.bucket
    );
  }

  @Trace('OfferS3DataService.removeFile')
  async removeFile(offerIndex: OfferIndexEntity, client: ClientInfoEntity) {
    return this.s3Service.removeFile(
      this.key(offerIndex.id, client.phone, offerIndex.retailPoint, offerIndex.loyaltyProgram),
      this.bucket
    );
  }

  private key(id: number, phone: string, retailPoint: string, loyaltyProgram: string) {
    return `${id}-${retailPoint}-${loyaltyProgram}-${phone}`;
  }
}
