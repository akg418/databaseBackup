import { ICompressionProvider } from "../../core/contracts/compression.contract";
import { gzip, gunzip } from "zlib";
import { promisify } from "util";
import { readFile, writeFile } from "fs/promises";

const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

export class GzipCompressionProvider
implements ICompressionProvider {

    async compress(filePath: string): Promise<string> {
        const fileBuffer = await readFile(filePath);

        const compressed = await gzipAsync(fileBuffer);

        const outputPath = `${filePath}.gz`;

        await writeFile(outputPath, compressed);

        return outputPath;
    }

    async extract(filePath: string): Promise<string> {
        const compressedBuffer = await readFile(filePath);

        const extracted = await gunzipAsync(compressedBuffer);

        const outputPath = filePath.replace(/\.gz$/, "");

        await writeFile(outputPath, extracted);

        return outputPath;
    }
}