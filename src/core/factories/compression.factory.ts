import { ICompressionProvider } from "../contracts/compression.contract";
import { GzipCompressionProvider } from "../../adapters/compression/gzipCompression.provider";
import { CompressionType } from "../enums/compressionType.enum";


export class CompressionFactory {
  static create(type: CompressionType): ICompressionProvider {
    switch (type) {
      case CompressionType.GZIP:
        return new GzipCompressionProvider();
      default:
        throw new Error(`Unsupported compression type: ${type}`);
    }
  }
}
