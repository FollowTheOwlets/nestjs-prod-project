import { Module } from '@nestjs/common';
import { ConfigModule } from '~src/common/modules/config/config.module';
import { LoggingModule } from '~src/common/modules/logging/logging.module';
import { TraceModule } from '~src/telemetry/trace/trace.module';
import { HttpModule } from '~src/http/http.module';
import { YamlConfigModule } from '@followtheowlets/yaml-conf';
import { EventModulesModule } from '~src/events/modules/event-modules.module';
import { ScheduleModulesModule } from '~src/schedule/modules/schedule-modules.module';
import { OutboxEmitterModule } from '~src/events/emitter/outbox-emitter.module';
import { PdfModule } from '~src/logic/modules/pdf/pdf.module';
import { StoragesModule } from './data/storages/storages.module';
import { LinksModule } from '~src/logic/modules/links/links.module';
import { SystemModule } from './system/system.module';

@Module({
  imports: [
    YamlConfigModule.forRoot({ filePath: 'config' }),
    OutboxEmitterModule,
    EventModulesModule,
    ScheduleModulesModule,
    ConfigModule,
    LoggingModule,
    PdfModule,
    TraceModule,
    HttpModule,
    StoragesModule,
    LinksModule,
    SystemModule
  ]
})
export class AppModule {}
