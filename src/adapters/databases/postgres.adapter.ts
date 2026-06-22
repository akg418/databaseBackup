import { BaseDatabaseAdapter } from "./baseDatabase.adapter";
import { DatabaseConfig } from "../../core/models/databaseConfig.model";
import { Client } from "pg";
import ora from "ora";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { DatabaseType } from "../../core/enums/databaseType.enum";

const execAsync = promisify(exec);

export class PostgresAdapter extends BaseDatabaseAdapter {
  constructor(config: DatabaseConfig) {
    super(config);
  }

  async backup(): Promise<string> {
    const backupDir = path.resolve(`backups/${DatabaseType.POSTGRES}`);
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const fileName = `${this.config.database}-${Date.now()}.sql`;

    const outputPath = path.join(
      backupDir,
      fileName
    );

    const container = this.config.containerName;
    let command: string;

  if (this.config.docker) {

    command = `
        docker exec ${container} sh -c "
        export PGPASSWORD=${this.config.password} &&
        mkdir -p /backups/${DatabaseType.POSTGRES} &&
        pg_dump \
        -U ${this.config.username} \
        -d ${this.config.database} \
        -F p \
        -f /backups/${DatabaseType.POSTGRES}/${fileName}
        " &&
        docker cp ${container}:/backups/${DatabaseType.POSTGRES}/${fileName} ${outputPath}
        `;
      } else {

        command = `
        PGPASSWORD=${this.config.password} pg_dump \
        -h ${this.config.host} \
        -p ${this.config.port} \
        -U ${this.config.username} \
        -d ${this.config.database} \
        -F p \
        -f ${outputPath}
        `;

    }
    await execAsync(command);

    return outputPath;
  }
  
  async testConnection(): Promise<void> {
    const spinner = ora('Testing Postgres connection...').start();

    const client = new Client({
      host: this.config.host,
      port: this.config.port,
      user: this.config.username,
      password: this.config.password,
      database: this.config.database,
    });

    try {
      await client.connect();
      await client.query('SELECT 1');
      await client.end();

      spinner.succeed('Postgres connection successful');
    } catch (error: any) {
      spinner.fail('Postgres connection failed');

      throw new Error(`Postgres Connection Failed: ${error.message}`);
    }
  }


  async restore(fileName: string): Promise<void> {
    const backupPath = fileName;

    console.log("Restoring PostgreSQL file:", backupPath);

    if (!fs.existsSync(backupPath)) {
      throw new Error(`Backup file not found: ${backupPath}`);
    }

    const container = this.config.containerName;
    const fileBaseName = path.basename(backupPath);

    let command: string;

    if (this.config.docker) {
      command = `
        docker cp "${backupPath}" ${container}:/tmp/${fileBaseName} &&
        docker exec ${container} sh -c "
          export PGPASSWORD=${this.config.password} &&
          psql \
          -U ${this.config.username} \
          -d ${this.config.database} \
          -f /tmp/${fileBaseName}
        "
      `;
    } else {
      command = `
        PGPASSWORD=${this.config.password} psql \
        -h ${this.config.host} \
        -p ${this.config.port} \
        -U ${this.config.username} \
        -d ${this.config.database} \
        -f "${backupPath}"
      `;
    }

    try {
      await execAsync(command);
    } catch (error) {
      throw new Error(
        `Postgres restore failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}