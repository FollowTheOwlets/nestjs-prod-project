import { Module } from '@nestjs/common';
import { ClientsHttpService } from './services/clients-http.service';
import { ClientsHttpController } from './controllers/clients-http.controller';
import { ClientInfoDataModule } from '~src/data/modules/client-info/client-info-data.module';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';
import { S3Module } from '~src/data/storages/s3/s3.module';
import { OfferIndexDataModule } from '~src/data/modules/offer-index/offer-index-data.module';
import { CreateOfferLogicModule } from '~src/logic/modules/create-offer/create-offer-logic.module';
import { ClientContextLogicModule } from '~src/logic/modules/client-context/client-context-logic.module';
import { ClientsOffersHttpService } from '~src/http/modules/clients/services/clients-offers-http.service';
import { ClientsHttpController_V2 } from '~src/http/modules/clients/controllers/clients-http.v2.controller';
import { ClientsHttpV2Service } from '~src/http/modules/clients/services/clients-http.v2.service';

@Module({
  imports: [
    ClientInfoDataModule,
    OfferIndexDataModule,
    PdfModule,
    S3Module,
    CreateOfferLogicModule,
    ClientContextLogicModule
  ],
  controllers: [ClientsHttpController, ClientsHttpController_V2],
  providers: [ClientsHttpService, ClientsOffersHttpService, ClientsHttpV2Service]
})
export class ClientsHttpModule {}
