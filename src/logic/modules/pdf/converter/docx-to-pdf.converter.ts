import { Injectable } from '@nestjs/common';
import { Trace } from '~src/telemetry/trace/decorators/trace.decorator';
import { ConvertApi } from '~src/http/external-client/api/convert-word-to-pdf/convert.api';

@Injectable()
export class DocxToPdfConverter {
  constructor(private readonly convertApi: ConvertApi) {}

  @Trace('DoxToPdfConverter.convert')
  async convert(docxBuf: Buffer): Promise<Buffer<ArrayBufferLike>> {
    return await this.convertApi.convert(docxBuf);
  }
}
