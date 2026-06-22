import { BaseDatabaseAdapter } from "./baseDatabase.adapter";
import { DatabaseConfig } from "../../core/models/databaseConfig.model";
import { createConnection } from "mysql2/promise";
import ora from "ora";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { DatabaseType } from "../../core/enums/databaseType.enum";

const execAsync = promisify(exec);

export class MysqlAdapter extends BaseDatabaseAdapter {
  constructor(config: DatabaseConfig) {
    super(config);
  }

  async backup(): Promise<string> {

      const backupDir = path.resolve(`backups/${DatabaseType.MYSQL}`);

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
          mkdir -p /backups/${DatabaseType.MYSQL} &&
          mysqldump \
          -u${this.config.username} \
          -p${this.config.password} \
          ${this.config.database} \
          > /backups/${DatabaseType.MYSQL}/${fileName}
          " &&
          docker cp ${container}:/backups/${DatabaseType.MYSQL}/${fileName} ${outputPath}
        `;

      } else {

        command = `
          mysqldump \
          -h ${this.config.host} \
          -P ${this.config.port} \
          -u${this.config.username} \
          -p${this.config.password} \
          ${this.config.database} \
          > ${outputPath}
        `;
      }

      await execAsync(command);

      return outputPath;
    }

  async testConnection(): Promise<void> {
    const spinner = ora('Testing MySQL connection...').start();

    try {
      const connection = await createConnection({
        host: this.config.host,
      port: this.config.port,
      user: this.config.username,
      password: this.config.password,
      database: this.config.database,
    });

    await connection.end();

    spinner.succeed('MySQL connection successful');
  } catch (error: any) {
    spinner.fail('MySQL connection failed');

    throw new Error(`MySQL Connection Failed: ${error.message}`);
  }
  }

  async restore(fileName: string): Promise<void> {
    const backupPath = fileName;

    console.log("Restoring file:", backupPath);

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
          mysql \
          -u${this.config.username} \
          -p${this.config.password} \
          ${this.config.database} \
          < /tmp/${fileBaseName}
        "
      `;
    } else {
      command = `
        mysql \
        -h ${this.config.host} \
        -P ${this.config.port} \
        -u${this.config.username} \
        -p${this.config.password} \
        ${this.config.database} \
        < "${backupPath}"
      `;
    }

    try {
      await execAsync(command);
    } catch (error) {
      throw new Error(
        `Restore command failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }
}