import { IDatabaseAdapter } from "../contracts/databaseAdapter.contract";
import { ICompressionProvider } from "../contracts/compression.contract";
import { IStorageProvider } from "../contracts/storage.contract";
import { ILogger } from "../contracts/logger.contract";
import { Result } from "../models/backupResult.model";
import { DatabaseType } from "../enums/databaseType.enum";

export class RestoreService {
  constructor(
    private readonly databaseAdapter: IDatabaseAdapter,
    private readonly compressionProvider: ICompressionProvider,
    private readonly storageProvider: IStorageProvider,
    private readonly logger: ILogger,
    private readonly databaseType: DatabaseType
  ) {}

  async execute(
    backupFileName: string
  ): Promise<Result> {
    const startTime = Date.now();
    this.logger.info(`Starting restore from: ${backupFileName}...`);

    try {
      this.logger.info("Downloading backup from storage...");
      const downloadedPath = await this.storageProvider.download(backupFileName, this.databaseType);
      this.logger.info(`Backup downloaded to: ${downloadedPath}`);

      this.logger.info("Extracting backup file...");
      const extractedPath = await this.compressionProvider.extract(downloadedPath);
      this.logger.info(`Backup extracted to: ${extractedPath}`);


      this.logger.info("Restoring full database from backup...");
      await this.databaseAdapter.restore(extractedPath);

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      this.logger.info(`Restore completed successfully in ${elapsed}s`);

      return { success: true, path: extractedPath };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Restore failed: ${message}`);
      return { success: false, error: message };
    }
  }
}