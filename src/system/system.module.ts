import { Module } from '@nestjs/common';
import { StartersModule } from './starters/starters.module';

@Module({
  imports: [StartersModule]
})
export class SystemModule {}
