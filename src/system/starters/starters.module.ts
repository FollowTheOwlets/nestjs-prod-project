import { Module } from '@nestjs/common';
import { MongoStarterModule } from './mongo/mongo-starter.module';

@Module({
  imports: [MongoStarterModule]
})
export class StartersModule {}
