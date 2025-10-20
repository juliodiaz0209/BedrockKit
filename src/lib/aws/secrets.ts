import { S3Manager } from '@/lib/aws/s3';

interface SecretsManagerOptions {
  s3Manager: S3Manager;
  prefix?: string;
}

export class SecretsManager {
  private s3: S3Manager;
  private prefix: string;

  constructor(options: SecretsManagerOptions) {
    this.s3 = options.s3Manager;
    this.prefix = options.prefix ?? 'secrets';
  }

  private buildKey(name: string): string {
    return `${this.prefix}/${name}.json`;
  }

  async storeSecret(name: string, value: string): Promise<string> {
    const key = this.buildKey(name);
    await this.s3.uploadFile(key, JSON.stringify({ value }), 'application/json');
    return key;
  }

  async getSecret(name: string): Promise<string | null> {
    const key = this.buildKey(name);
    try {
      const content = await this.s3.downloadFile(key);
      const parsed = JSON.parse(content);
      return parsed.value ?? null;
    } catch (error) {
      return null;
    }
  }

  async deleteSecret(name: string): Promise<void> {
    const key = this.buildKey(name);
    await this.s3.deleteFile(key).catch(() => undefined);
  }
}
