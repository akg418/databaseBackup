import { ILogger } from "../contracts/logger.contract";
import { ISchedulerProvider } from "../contracts/scheduler.contract";

export class SchedulerService {
  constructor(
    private readonly scheduler: ISchedulerProvider,
    private readonly logger: ILogger
  ) {}
  schedule(cron: string, task: () => Promise<void>) {
    this.logger.info(`Scheduling task to be run with cron: ${cron}`);
    this.scheduler.schedule(cron, task);
    this.logger.info(`Task scheduled successfully with cron: ${cron}`);
  }
}