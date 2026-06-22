import dotenv from "dotenv";

dotenv.config();

export class AppConfig {
  static get(key: string, defaultValue?: string): string {
    const value = process.env[key];
    if (!value && defaultValue === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value ?? defaultValue ?? "";
  }

  static getNumber(key: string, defaultValue?: number): number {
    const value = process.env[key];
    if (!value && defaultValue === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value ? parseInt(value, 10) : defaultValue ?? 0;
  }

  static getBoolean(key: string, defaultValue?: boolean): boolean {
    const value = process.env[key];
    if (!value && defaultValue === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return value ? value === "true" : defaultValue ?? false;
  }
}
