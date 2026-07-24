import { Injectable } from '@nestjs/common';
import { Job } from '../jobs.types';

@Injectable()
export class JobsStorage {
  private readonly jobs = new Map<string, Job>();

  save(job: Job): void {
    this.jobs.set(job.id, job);
  }

  findById(id: string): Job | null {
    return this.jobs.get(id) ?? null;
  }

  findAll(): Job[] {
    return [...this.jobs.values()];
  }
}
