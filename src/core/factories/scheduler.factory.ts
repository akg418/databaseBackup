import { CronScheduler } from "../../adapters/scheduler/cron.scheduler";
import { SchedulerType } from "../enums/schedulerType.enum";

export class ScheduleFactory {
  static create(type:SchedulerType){
    switch(type){
        case SchedulerType.CRON:
            return new CronScheduler();
        default:
            throw new Error(`Unsupported scheduler type: ${type}`);
    }
  }
}