# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Planned

- MongoDB adapter implementation
- AWS S3 storage provider
- Zip compression provider
- Slack notification adapter
- Incremental backup support
- Backup rotation and retention policies
- Complete send email notification

---

## [1.0.0] - 2026-06-21

### Added

#### Core Architecture

- Defined contracts (interfaces) for all major subsystems: `IDatabaseAdapter`, `ICompressionProvider`, `IStorageProvider`, `INotificationProvider`, `ISchedulerProvider`, `ILogger`, `ICommand`.
- `AppConfig` utility class for typed, validated access to environment variables with optional defaults.
- `WinstonLogger` implementation with console and rotating file transports (`logs/backup.log`, `logs/error.log`).
- `NotImplementedException` custom exception for stubbed adapter methods.

#### Database Layer

- `BaseDatabaseAdapter` abstract class implementing the Template Method pattern, providing default `NotImplementedException` behavior for all operations.
- `MysqlAdapter`: full backup, restore, and connection testing using `mysqldump` and `mysql` CLI tools, with Docker container support.
- `PostgresAdapter`: full backup, restore, and connection testing using `pg_dump` and `psql` CLI tools, with Docker container support.

#### Factories

- `DatabaseFactory`: creates the correct database adapter from a `DatabaseType` enum value.
- `CompressionFactory`: creates the correct compression provider from a `CompressionType` enum value.
- `StorageFactory`: creates the correct storage provider from a `StorageType` enum value.
- `NotificationFactory`: creates the correct notification provider from a `NotificationType` enum value.
- `SchedulerFactory`: creates the correct scheduler from a `SchedulerType` enum value.

#### Compression

- `GzipCompressionProvider`: compresses and decompresses files using Node.js native `zlib` streams.

#### Storage

- `LocalStorageProvider`: saves backup files to the local `backups/<database-type>/` directory structure, with upload, download, and delete operations.

#### Notifications

- `EmailNotifier`: stub implementation (full implementation will add).

#### Scheduling

- `CronScheduler`: wraps `node-cron` to schedule recurring tasks using standard cron expressions, with expression validation on registration.

#### Services

- `BackupService`: orchestrates the full backup pipeline — dump, compress, delete raw file, upload to storage.
- `RestoreService`: orchestrates the full restore pipeline — download from storage, decompress, restore to database.
- `TestConnectionService`: delegates connection testing to the database adapter.
- `SchedulerService`: wraps a backup execution inside a recurring scheduler.

#### CLI Commands

- `test-connection` command: tests database reachability and credentials.
- `backup` command: performs a full database backup with configurable compression, storage, and optional notification.
- `restore` command: restores a database from a specified backup file.
- `schedule` command: registers a recurring backup job using a cron expression.

#### Infrastructure

- `docker-compose.yml` with pre-configured MySQL 8 and PostgreSQL 16 containers for local development and testing.
- `tsconfig.json` configured for CommonJS output targeting Node.js.
