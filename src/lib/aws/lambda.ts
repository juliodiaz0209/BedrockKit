import {
  LambdaClient,
  CreateFunctionCommand,
  InvokeCommand,
  UpdateFunctionCodeCommand,
  DeleteFunctionCommand,
  GetFunctionCommand,
} from '@aws-sdk/client-lambda';

export interface LambdaToolConfig {
  functionName: string;
  description: string;
  handler: string;
  runtime: string;
  roleArn: string;
  code?: string;
  s3Bucket?: string;
  s3Key?: string;
}

export class LambdaManager {
  private client: LambdaClient;

  constructor(region: string) {
    this.client = new LambdaClient({ region });
  }

  async createFunction(config: LambdaToolConfig): Promise<string> {
    const command = new CreateFunctionCommand({
      FunctionName: config.functionName,
      Description: config.description,
      Runtime: config.runtime as any,
      Role: config.roleArn,
      Handler: config.handler,
      Code: config.s3Bucket && config.s3Key
        ? {
            S3Bucket: config.s3Bucket,
            S3Key: config.s3Key,
          }
        : {
            ZipFile: Buffer.from(config.code || ''),
          },
      Timeout: 30,
      MemorySize: 256,
    });

    const response = await this.client.send(command);
    return response.FunctionArn!;
  }

  async updateFunction(functionName: string, code: string): Promise<void> {
    const command = new UpdateFunctionCodeCommand({
      FunctionName: functionName,
      ZipFile: Buffer.from(code),
    });

    await this.client.send(command);
  }

  async invokeFunction(functionName: string, payload: any): Promise<any> {
    const command = new InvokeCommand({
      FunctionName: functionName,
      Payload: JSON.stringify(payload),
    });

    const response = await this.client.send(command);
    const result = JSON.parse(new TextDecoder().decode(response.Payload));
    return result;
  }

  async deleteFunction(functionName: string): Promise<void> {
    const command = new DeleteFunctionCommand({
      FunctionName: functionName,
    });

    await this.client.send(command);
  }

  async getFunction(functionName: string): Promise<any> {
    const command = new GetFunctionCommand({
      FunctionName: functionName,
    });
    
    const response = await this.client.send(command);
    return response;
  }

  async functionExists(functionName: string): Promise<boolean> {
    try {
      const command = new GetFunctionCommand({
        FunctionName: functionName,
      });
      await this.client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'ResourceNotFoundException') {
        return false;
      }
      throw error;
    }
  }

  generateStubCode(toolName: string, description: string): string {
    return `exports.handler = async (event) => {
  console.log('Tool: ${toolName}');
  console.log('Event:', JSON.stringify(event, null, 2));
  
  // TODO: Implement ${description}
  const { apiPath, parameters } = event;
  
  try {
    // Add your implementation here
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Success from ${toolName}',
        result: {}
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message
      })
    };
  }
};`;
  }
}
