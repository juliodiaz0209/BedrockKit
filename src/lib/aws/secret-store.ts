import { S3Manager } from '@/lib/aws/s3';

export interface SecretStoreOptions {
  s3Manager: S3Manager;
  prefix?: string;
}

export class SecretStore {
  private s3: S3Manager;
  private prefix: string;

  constructor(options: SecretStoreOptions) {
    this.s3 = options.s3Manager;
    this.prefix = options.prefix ?? 'secrets';
  }

  private buildKey(name: string): string {
    return `${this.prefix}/${name}.json`;
  }

  async save(name: string, value: string): Promise<string> {
    const key = this.buildKey(name);
    await this.s3.uploadFile(key, JSON.stringify({ value }), 'application/json');
    return key;
  }

  async get(nameOrKey: string): Promise<string | null> {
    const key = nameOrKey.includes('/') ? nameOrKey : this.buildKey(nameOrKey);
    try {
      const content = await this.s3.downloadFile(key);
      const parsed = JSON.parse(content);
      return parsed.value ?? null;
    } catch (error) {
      return null;
    }
  }

  async delete(nameOrKey: string): Promise<void> {
    const key = nameOrKey.includes('/') ? nameOrKey : this.buildKey(nameOrKey);
    await this.s3.deleteFile(key).catch(() => undefined);
  }
}
