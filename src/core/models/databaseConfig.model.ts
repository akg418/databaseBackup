export interface DatabaseConfig {
  host: string;
  port: number;

  username: string;
  password: string;

  database: string;

  docker?: boolean;
  containerName?: string;
}