import { Command } from "commander";
import { WinstonLogger } from "./infrastructure/logger/winston.logger";
import { TestConnectionCommand } from "./commands/testConnection.command";
import { BackupCommand } from "./commands/backup.command";
import { RestoreCommand } from "./commands/restore.command";
import { ScheduleCommand } from "./commands/schedule.command";

const program = new Command();
const logger = new WinstonLogger();

program
  .name("db-backup")
  .description("A CLI utility for backing up and restoring databases")
  .version("1.0.0");

// ─── Test Connection ────────────────────────────────────────────────
program
  .command("test-connection")
  .description("Test database connection with the provided credentials")
  .requiredOption("-t, --type <type>", "Database type (mysql, postgres)")
  .requiredOption("-H, --host <host>", "Database host")
  .requiredOption("-p, --port <port>", "Database port")
  .requiredOption("-u, --username <username>", "Database username")
  .requiredOption("-P, --password <password>", "Database password")
  .requiredOption("-d, --database <database>", "Database name")
  .action(async (options) => {
    try {
      const command = new TestConnectionCommand(options, logger);
      await command.execute();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(message);
      process.exit(1);
    }
  });

// ─── Backup ─────────────────────────────────────────────────────────
program
  .command("backup")
  .description("Create a database backup")
  .requiredOption("-t, --type <type>", "Database type (mysql, postgres)")
  .requiredOption("-H, --host <host>", "Database host")
  .requiredOption("-p, --port <port>", "Database port")
  .requiredOption("-u, --username <username>", "Database username")
  .requiredOption("-P, --password <password>", "Database password")
  .requiredOption("-d, --database <database>", "Database name")
  .option("-b, --backup-type <backupType>", "Backup type (full)", "full")
  .option("-c, --compress <compress>", "Compression type (gzip)", "gzip")
  .option("-s, --storage <storage>", "Storage type (local)", "local")
  .option("-n, --notify <notify>", "Notification type (email)")
  .option("--docker","Database is running inside docker")
  .option("--container-name <containerName>","Container name")
  .action(async (options) => {
    try {
      const command = new BackupCommand(options, logger);
      await command.execute();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(message);
      process.exit(1);
    }
  });

// ─── Restore ────────────────────────────────────────────────────────
program
  .command("restore")
  .description("Restore a database from a backup file")
  .requiredOption("-t, --type <type>", "Database type (mysql, postgres)")
  .requiredOption("-H, --host <host>", "Database host")
  .requiredOption("-p, --port <port>", "Database port")
  .requiredOption("-u, --username <username>", "Database username")
  .requiredOption("-P, --password <password>", "Database password")
  .requiredOption("-d, --database <database>", "Database name")
  .requiredOption("-f, --file <file>", "Backup file name to restore from")
  .option("-c, --compress <compress>", "Compression type (gzip)", "gzip")
  .option("-s, --storage <storage>", "Storage type (local)", "local")
  .option("-n, --notify <notify>", "Notification type (email)")
  .option("--docker","Database is running inside docker")
  .option("--container-name <containerName>","Container name")
  .action(async (options) => {
    try {
      const command = new RestoreCommand(options, logger);
      await command.execute();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(message);
      process.exit(1);
    }
  });

// ─── Schedule ───────────────────────────────────────────────────────
program
  .command("schedule")
  .description("Schedule automatic database backups using a cron expression")
  .requiredOption("-t, --type <type>", "Database type (mysql, postgres)")
  .requiredOption("-H, --host <host>", "Database host")
  .requiredOption("-p, --port <port>", "Database port")
  .requiredOption("-u, --username <username>", "Database username")
  .requiredOption("-P, --password <password>", "Database password")
  .requiredOption("-d, --database <database>", "Database name")
  .requiredOption("--cron <cron>", 'Cron expression (e.g., "0 2 * * *" for daily at 2am)')
  .option("-b, --backup-type <backupType>", "Backup type (full)", "full")
  .option("-c, --compress <compress>", "Compression type (gzip)", "gzip")
  .option("-s, --storage <storage>", "Storage type (local)", "local")
  .option("--docker","Database is running inside docker")
  .option("--container-name <containerName>","Container name")
  .action(async (options) => {
    try {
      const command = new ScheduleCommand(options, logger);
      await command.execute();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(message);
      process.exit(1);
    }
  });

program.parse(process.argv);
