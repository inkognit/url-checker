import { Module } from '@nestjs/common';
import { JobsController } from './controllers/jobs.controller';
import { JobRunnerService } from './services/job-runner.service';
import { JobsService } from './services/jobs.service';
import { JobsStorage } from './services/jobs.storage';
import { UrlCheckService } from './services/url-check.service';

@Module({
  imports: [],
  controllers: [JobsController],
  providers: [JobRunnerService, JobsService, JobsStorage, UrlCheckService],
  exports: [],
})
export class JobsModule {}
