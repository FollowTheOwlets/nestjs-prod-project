import { Logger, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService, Logger],
      useFactory: (configService: ConfigService, logger: Logger) => ({
        uri: configService.get<string>('database.mongo.url'),
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        retryWrites: true,
        onConnectionCreate: (connection: Connection) => {
          const log = (message: string) => () => logger.debug(message);
          const warn = (message: string) => () => logger.warn(message);

          connection.on('connected', log('connected'));
          connection.on('open', log('open'));
          connection.on('disconnected', warn('disconnected'));
          connection.on('reconnected', warn('reconnected'));
          connection.on('disconnecting', warn('disconnecting'));
          return connection;
        }
      })
    })
  ]
})
export class MongodbModule {}
