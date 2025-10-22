import {
  DynamoDBClient,
  PutItemCommand,
  GetItemCommand,
  QueryCommand,
  DeleteItemCommand,
  ScanCommand,
  UpdateItemCommand,
} from '@aws-sdk/client-dynamodb';
import { AttributeValue, marshall, unmarshall } from '@aws-sdk/util-dynamodb';

export class DynamoDBManager {
  private client: DynamoDBClient;
  private tableName: string;

  constructor(region: string, tableName: string) {
    this.client = new DynamoDBClient({ region });
    this.tableName = tableName;
  }

  async putItem(item: Record<string, any>): Promise<void> {
    const command = new PutItemCommand({
      TableName: this.tableName,
      Item: marshall(item, { removeUndefinedValues: true }),
    });

    await this.client.send(command);
  }

  async getItem(key: Record<string, any>): Promise<Record<string, any> | null> {
    const command = new GetItemCommand({
      TableName: this.tableName,
      Key: marshall(key, { removeUndefinedValues: true }),
    });

    const response = await this.client.send(command);
    return response.Item ? unmarshall(response.Item) : null;
  }

  async query(
    keyConditionExpression: string,
    expressionAttributeValues: Record<string, any>,
    indexName?: string
  ): Promise<Record<string, any>[]> {
    const command = new QueryCommand({
      TableName: this.tableName,
      KeyConditionExpression: keyConditionExpression,
      ExpressionAttributeValues: marshall(expressionAttributeValues, { removeUndefinedValues: true }) as Record<string, AttributeValue>,
      IndexName: indexName,
    });

    const response = await this.client.send(command);
    return response.Items?.map(item => unmarshall(item)) ?? [];
  }

  async scan(filterExpression?: string, expressionAttributeValues?: Record<string, any>): Promise<Record<string, any>[]> {
    const command = new ScanCommand({
      TableName: this.tableName,
      FilterExpression: filterExpression,
      ExpressionAttributeValues: expressionAttributeValues ? marshall(expressionAttributeValues, { removeUndefinedValues: true }) : undefined,
    });

    const response = await this.client.send(command);
    return response.Items?.map(item => unmarshall(item)) ?? [];
  }

  async deleteItem(key: Record<string, any>): Promise<void> {
    const command = new DeleteItemCommand({
      TableName: this.tableName,
      Key: marshall(key, { removeUndefinedValues: true }),
    });

    await this.client.send(command);
  }

  async updateItem(
    key: Record<string, any>,
    updateExpression: string,
    expressionAttributeValues: Record<string, any>
  ): Promise<void> {
    const command = new UpdateItemCommand({
      TableName: this.tableName,
      Key: marshall(key, { removeUndefinedValues: true }),
      UpdateExpression: updateExpression,
      ExpressionAttributeValues: marshall(expressionAttributeValues, { removeUndefinedValues: true }),
    });

    await this.client.send(command);
  }
}
