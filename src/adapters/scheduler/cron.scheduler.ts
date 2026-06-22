import cron from "node-cron";
import { ISchedulerProvider } from "../../core/contracts/scheduler.contract";

export class CronScheduler implements ISchedulerProvider {
  schedule(expression: string, task: () => Promise<void>): void {
    if (!cron.validate(expression)) {
      throw new Error(`Invalid cron expression: ${expression}`);
    }

    cron.schedule(expression, async () => {
      await task();
    });
  }
}
