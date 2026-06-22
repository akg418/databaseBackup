import { IDatabaseAdapter } from "../contracts/databaseAdapter.contract";
import { ICompressionProvider } from "../contracts/compression.contract";
import { IStorageProvider } from "../contracts/storage.contract";
import { ILogger } from "../contracts/logger.contract";
import { BackupType } from "../enums/backupType.enum";
import { Result } from "../models/backupResult.model";
import { DatabaseType } from "../enums/databaseType.enum";

export class BackupService {
  constructor(
    private readonly databaseAdapter: IDatabaseAdapter,
    private readonly compressionProvider: ICompressionProvider,
    private readonly storageProvider: IStorageProvider,
    private readonly logger: ILogger,
    private readonly databaseType: DatabaseType
  ) {}

  async execute(backupType: BackupType): Promise<Result> {
    const startTime = Date.now();
    this.logger.info(`Starting ${backupType} backup...`);

    try {
      this.logger.info("Creating database dump...");
      const dumpPath = await this.databaseAdapter.backup();
      this.logger.info(`Database dump created at: ${dumpPath}`);

      this.logger.info("Compressing backup file...");
      const compressedPath = await this.compressionProvider.compress(dumpPath);
      this.logger.info(`Backup compressed: ${compressedPath}`);

      console.log(dumpPath)
      this.logger.info("Deleteing uncompresed file...");
      await this.storageProvider.delete(dumpPath, this.databaseType);


      this.logger.info("Uploading backup to storage...");
      const storagePath = await this.storageProvider.upload(compressedPath, this.databaseType);
      this.logger.info(`Backup uploaded to: ${storagePath}`);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      this.logger.info(`Backup completed successfully in ${elapsed}s`);

      return { success: true, path: storagePath };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Backup failed: ${message}`);
      return { success: false, error: message };
    }
  }
}