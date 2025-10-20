import { DynamoDBManager } from '@/lib/aws/dynamodb';
import { ConnectorRecord } from './types';

interface ConnectorRepositoryOptions {
  db: DynamoDBManager;
}

export class ConnectorRepository {
  private db: DynamoDBManager;

  constructor(options: ConnectorRepositoryOptions) {
    this.db = options.db;
  }

  async save(connector: ConnectorRecord): Promise<void> {
    await this.db.putItem(connector);
  }

  async list(): Promise<ConnectorRecord[]> {
    return this.db.scan();
  }

  async get(id: string): Promise<ConnectorRecord | null> {
    return this.db.getItem({ id });
  }

  async delete(id: string): Promise<void> {
    await this.db.deleteItem({ id });
  }
}
