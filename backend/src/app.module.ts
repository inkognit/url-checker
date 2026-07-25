import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module';
import { JobsModule } from './modules/jobs/jobs.module';

@Module({
  imports: [CoreModule, JobsModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
