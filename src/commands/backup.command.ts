import { ICommand } from "../core/contracts/command.contract";
import { ILogger } from "../core/contracts/logger.contract";
import { DatabaseFactory } from "../core/factories/database.factory";
import { StorageFactory } from "../core/factories/storage.factory";
import { CompressionFactory } from "../core/factories/compression.factory";
import { NotificationFactory } from "../core/factories/notification.factory";
import { BackupService } from "../core/services/backup.service";
import { DatabaseType } from "../core/enums/databaseType.enum";
import { BackupType } from "../core/enums/backupType.enum";
import { StorageType } from "../core/enums/storageType.enum";
import { NotificationType } from "../core/enums/notificationType.enum";
import { DatabaseConfig } from "../core/models/databaseConfig.model";
import { CompressionType } from "../core/enums/compressionType.enum";

export interface BackupCommandOptions {
  type: string;
  host: string;
  port: string;
  username: string;
  password: string;
  database: string;
  backupType: string;
  compress: string;
  storage: string;
  notify?: string;
  docker?: boolean;
  containerName?: string;
}

export class BackupCommand implements ICommand {
  constructor(
    private readonly options: BackupCommandOptions,
    private readonly logger: ILogger
  ) {}

  async execute(): Promise<void> {
    const startTime = Date.now();
    this.logger.info("Starting backup operation");

    const dbType = this.options.type as DatabaseType;
    if (!Object.values(DatabaseType).includes(dbType)) {
      throw new Error(
        `Unsupported database type: ${this.options.type}. Supported: ${Object.values(DatabaseType).join(", ")}`
      );
    }

    const backupType = this.options.backupType as BackupType;
    if (!Object.values(BackupType).includes(backupType)) {
      throw new Error(
        `Unsupported backup type: ${this.options.backupType}. Supported: ${Object.values(BackupType).join(", ")}`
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

    const backupService = new BackupService(
      databaseAdapter,
      compressionProvider,
      storageProvider,
      this.logger,
      dbType
    );

    const result = await backupService.execute(backupType);

    if (this.options.notify) {
      const notifyType = this.options.notify as NotificationType;
      if (!Object.values(NotificationType).includes(notifyType)) {
        throw new Error(
          `Unsupported notification type: ${this.options.notify}. Supported: ${Object.values(NotificationType).join(", ")}`
        );
      }

      const notifier = NotificationFactory.create(notifyType);
      const message = result.success
        ? `Backup completed successfully! Path: ${result.path}`
        : `Backup failed: ${result.error}`;
      await notifier.send(message);
      this.logger.info("Notification sent.");
    }

    if (!result.success) {
      throw new Error(result.error);
    }
    
    this.logger.info(`Backup completed in: ${Date.now() - startTime}ms`);
  }
}