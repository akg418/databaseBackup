import { IDatabaseAdapter } from "../contracts/databaseAdapter.contract";
import { ILogger } from "../contracts/logger.contract";
import { Result } from "../models/backupResult.model";

export class TestConnectionService {
  constructor(
    private readonly databaseAdapter: IDatabaseAdapter,
    private readonly logger: ILogger
) {}

  async execute(): Promise<Result> {
    try {
      this.logger.info("Testing database connection...");
      await this.databaseAdapter.testConnection();
      this.logger.info("Database connection successful");
      return {success : true}
    } catch (error) {
      this.logger.error("Database connection failed");
      const message = error instanceof Error ? error.message : String(error);
      return {success : false,error : message};
    }
  }
}