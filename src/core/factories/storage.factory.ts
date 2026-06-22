import { IStorageProvider } from "../contracts/storage.contract";
import { StorageType } from "../enums/storageType.enum";
import { LocalStorageProvider } from "../../adapters/storage/localStorage.provider";

export class StorageFactory {
  static create(type: StorageType): IStorageProvider {
    switch (type) {
      case StorageType.LOCAL:
        return new LocalStorageProvider();
      default:
        throw new Error(`Unsupported storage type: ${type}`);
    }
  }
}