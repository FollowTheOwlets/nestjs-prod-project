import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { HealthcheckHttpModule } from '~src/http/modules/healthcheck/healthcheck-http.module';
import { CacheModule } from '@nestjs/cache-manager';
import { ClientsHttpModule } from './modules/clients/clients-http.module';
import { AccountPaymentsHttpModule } from './modules/account-payments/account-payments-http.module';
import { PayCallbackHttpModule } from './modules/pay-callback/pay-callback-http.module';
import { ActHttpModule } from './modules/act/act-http.module';
import { DocumentsModule } from '~src/http/modules/documents/documents.module';
import { ReportModule } from './modules/report/report.module';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpExceptionFilter } from '~src/http/filter/http-exception.filter';
import { TracingInterceptor } from '~src/http/interceptors/tracing.interceptor';
import { XRequestMiddleware } from '~src/http/middleware/x-request.middleware';
import { RequestLogMiddleware } from '~src/http/middleware/request-log.middleware';
import { RetailConfigHttpModule } from './modules/retail-config/retail-config-http.module';
import { OffersHttpModule } from './modules/offers/offers-http.module';

@Module({
  imports: [
    HealthcheckHttpModule,
    CacheModule.register(),
    ClientsHttpModule,
    AccountPaymentsHttpModule,
    PayCallbackHttpModule,
    ActHttpModule,
    DocumentsModule,
    ReportModule,
    RetailConfigHttpModule,
    OffersHttpModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TracingInterceptor
    }
  ]
})
export class HttpModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    return consumer
      .apply(XRequestMiddleware)
      .forRoutes('*')
      .apply(RequestLogMiddleware)
      .forRoutes('*');
  }
}
