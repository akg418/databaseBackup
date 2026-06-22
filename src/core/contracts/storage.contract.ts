import { DatabaseType } from "../enums/databaseType.enum";

export interface IStorageProvider {
  upload(
    fileName: string,
    databaseType: DatabaseType
  ): Promise<string>;

  download(
    fileName: string,
    databaseType: DatabaseType
  ): Promise<string>;

  delete(
    fileName: string,
    databaseType: DatabaseType
  ): Promise<void>;
}