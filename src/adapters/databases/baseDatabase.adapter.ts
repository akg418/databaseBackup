import { IDatabaseAdapter } from "../../core/contracts/databaseAdapter.contract";
import { DatabaseConfig } from "../../core/models/databaseConfig.model";
import { NotImplementedException } from "../../core/exceptions/notImplemented.exception";

export abstract class BaseDatabaseAdapter implements IDatabaseAdapter {
  protected config: DatabaseConfig;

  constructor(config: DatabaseConfig) {
    this.config = config;
  }

  async testConnection(): Promise<void> {
    throw new NotImplementedException(
      "testConnection"
    );
  }

  async backup(): Promise<string> {
    throw new NotImplementedException(
      "backup"
    );
  }

  async restore(backupFile: string): Promise<void> {
    throw new NotImplementedException(
      "restore"
    );
  }

  async restoreTable(backupFile: string, tableName: string): Promise<void> {
    throw new NotImplementedException(
      "restoreTable"
    );
  }
}