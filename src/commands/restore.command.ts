import { ICommand } from "../core/contracts/command.contract";
import { ILogger } from "../core/contracts/logger.contract";
import { DatabaseFactory } from "../core/factories/database.factory";
import { StorageFactory } from "../core/factories/storage.factory";
import { CompressionFactory } from "../core/factories/compression.factory";
import { NotificationFactory } from "../core/factories/notification.factory";
import { RestoreService } from "../core/services/restore.service";
import { DatabaseType } from "../core/enums/databaseType.enum";
import { StorageType } from "../core/enums/storageType.enum";
import { NotificationType } from "../core/enums/notificationType.enum";
import { DatabaseConfig } from "../core/models/databaseConfig.model";
import { CompressionType } from "../core/enums/compressionType.enum";

export interface RestoreCommandOptions {
  type: string;
  host: string;
  port: string;
  username: string;
  password: string;
  database: string;
  file: string;
  compress: string;
  storage: string;
  notify?: string;
  docker?: boolean;
  containerName?: string;
}

export class RestoreCommand implements ICommand {
  constructor(
    private readonly options: RestoreCommandOptions,
    private readonly logger: ILogger
  ) {}

  async execute(): Promise<void> {
    const startTime = Date.now();
    this.logger.info("Starting restore operation...");

    const dbType = this.options.type as DatabaseType;
    if (!Object.values(DatabaseType).includes(dbType)) {
      throw new Error(
        `Unsupported database type: ${this.options.type}. Supported: ${Object.values(DatabaseType).join(", ")}`
      );
    }

    const storageType = this.options.storage as StorageType;
    if (!Object.values(StorageType).includes(storageType)) {
      throw new Error(
        `Unsupported storage type: ${this.options.storage}. Supported: ${Object.values(StorageType).join(", ")}`
      );
    }

    const compressType = this.options.compress as CompressionType;
    if (!Object.values(CompressionType).includes(compressType)) {
      throw new Error(
        `Unsupported compression type: ${this.options.compress}. Supported: ${Object.values(CompressionType).join(", ")}`
      );
    }

    const dbConfig: DatabaseConfig = {
      host: this.options.host,
      port: parseInt(this.options.port, 10),
      username: this.options.username,
      password: this.options.password,
      database: this.options.database,
      docker: this.options.docker ?? false,
      containerName: this.options.containerName,
    };

    const databaseAdapter = DatabaseFactory.create(dbType, dbConfig);
    const compressionProvider = CompressionFactory.create(compressType);
    const storageProvider = StorageFactory.create(storageType);

    const restoreService = new RestoreService(
      databaseAdapter,
      compressionProvider,
      storageProvider,
      this.logger,
      dbType
    );

    const result = await restoreService.execute(
      this.options.file,
    );

    if (this.options.notify) {
      const notifyType = this.options.notify as NotificationType;
      if (!Object.values(NotificationType).includes(notifyType)) {
        throw new Error(
          `Unsupported notification type: ${this.options.notify}. Supported: ${Object.values(NotificationType).join(", ")}`
        );
      }

      const notifier = NotificationFactory.create(notifyType);
      const message = result.success
        ? `Restore completed successfully!`
        : `Restore failed: ${result.error}`;
      await notifier.send(message);
      this.logger.info("Notification sent.");
    }

    if (!result.success) {
      throw new Error(result.error);
    }

    this.logger.info(`Restore completed in: ${Date.now() - startTime}ms`);
  }
}