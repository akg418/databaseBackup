export interface ISchedulerProvider {
  schedule(expression: string, task: () => Promise<void>): void;
}