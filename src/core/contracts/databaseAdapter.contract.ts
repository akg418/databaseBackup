export interface IDatabaseAdapter {
    testConnection(): Promise<void>;

    backup(): Promise<string>;

    restore(
        backupFile: string
    ): Promise<void>;
}