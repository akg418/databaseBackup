import { ICommand } from "../core/contracts/command.contract";
import { ILogger } from "../core/contracts/logger.contract";
import { DatabaseFactory } from "../core/factories/database.factory";
import { DatabaseType } from "../core/enums/databaseType.enum";
import { DatabaseConfig } from "../core/models/databaseConfig.model";
import { TestConnectionService } from "../core/services/testConnection.service";

export interface TestConnectionOptions {
  type: string;
  host: string;
  port: string;
  username: string;
  password: string;
  database: string;
}

export class TestConnectionCommand implements ICommand {
  constructor(
    private readonly options: TestConnectionOptions,
    private readonly logger: ILogger
  ) {}

  async execute(): Promise<void> {
    this.logger.info(
      `Testing connection to ${this.options.type} database at ${this.options.host}:${this.options.port}`
    );

    const dbType = this.options.type as DatabaseType;
    if (!Object.values(DatabaseType).includes(dbType)) {
      throw new Error(
        `Unsupported database type: ${this.options.type}. Supported: ${Object.values(DatabaseType).join(", ")}`
      );
    }

    const config: DatabaseConfig = {
      host: this.options.host,
      port: parseInt(this.options.port, 10),
      username: this.options.username,
      password: this.options.password,
      database: this.options.database,
    };

    const adapter = DatabaseFactory.create(dbType, config);
    const service = new TestConnectionService(adapter, this.logger);
    const result = await service.execute();
    if(!result.success){
      throw new Error(result.error);
    }
    this.logger.info("Connection successful");
  }
}