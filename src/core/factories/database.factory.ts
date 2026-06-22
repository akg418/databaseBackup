import { IDatabaseAdapter } from "../contracts/databaseAdapter.contract";
import { DatabaseType } from "../enums/databaseType.enum";
import { DatabaseConfig } from "../models/databaseConfig.model";
import { MysqlAdapter } from "../../adapters/databases/mysql.adapter";
import { PostgresAdapter } from "../../adapters/databases/postgres.adapter";

export class DatabaseFactory {
  static create(
    type: DatabaseType,
    config: DatabaseConfig
  ): IDatabaseAdapter {
    switch (type) {
      case DatabaseType.MYSQL:
        return new MysqlAdapter(config);
      case DatabaseType.POSTGRES:
        return new PostgresAdapter(config);
      default:
        throw new Error(`Unsupported database type: ${type}`);
    }
  }
}