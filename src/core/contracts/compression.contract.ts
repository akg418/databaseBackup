export interface ICompressionProvider {
  compress(
    filePath: string
  ): Promise<string>;

  extract(
    archivePath: string
  ): Promise<string>;
}