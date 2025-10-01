import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generate } from 'otp-generator';

@Injectable()
export class LinksService {
  constructor(private readonly config: ConfigService) {}

  getActStaticLink(id: number) {
    return `${this.config.getOrThrow('app.host')}/v1/documents/acts/${id}/${generate(6, {
      upperCaseAlphabets: false,
      specialChars: false
    })}`;
  }

  getOfferStaticLink(phone: string, retailPoint: string, loyaltyProgram: string) {
    return `${this.config.getOrThrow('app.host')}/v1/documents/offers/${phone}/${retailPoint}/${loyaltyProgram}/${generate(
      6,
      {
        upperCaseAlphabets: false,
        specialChars: false
      }
    )}`;
  }
}
