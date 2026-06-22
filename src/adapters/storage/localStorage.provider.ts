import { IStorageProvider } from "../../core/contracts/storage.contract";
import { unlink } from "fs/promises";
import { DatabaseType } from "../../core/enums/databaseType.enum";
export class LocalStorageProvider
implements IStorageProvider {

  async upload(fileName: string, databaseType: DatabaseType): Promise<string> {
    return `backups/${databaseType}/${fileName}`;
  }

  async download(fileName: string, databaseType: DatabaseType): Promise<string> {
    return `backups/${databaseType}/${fileName}`;
  }

  async delete(filePath: string, databaseType: DatabaseType): Promise<void> {
      try {
          await unlink(filePath);
      } catch (error: any) {
          if (error.code !== "ENOENT") {
              throw error;
          }
      }
  }
}