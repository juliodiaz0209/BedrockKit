import JSZip from 'jszip';
import { S3Manager } from '@/lib/aws/s3';

export interface GatewayPackageOptions {
  bucket: string;
  s3: S3Manager;
}

export interface LambdaSourcePackage {
  handler: string;
  runtime: string;
  code: string;
}

export class GatewayManager {
  private bucket: string;
  private s3: S3Manager;

  constructor(options: GatewayPackageOptions) {
    this.bucket = options.bucket;
    this.s3 = options.s3;
  }

  async buildLambdaZip(source: LambdaSourcePackage): Promise<Buffer> {
    const zip = new JSZip();
    zip.file('index.mjs', source.code);
    return await zip.generateAsync({ type: 'nodebuffer' });
  }

  async uploadLambdaPackage(agentId: string, connectorId: string, zipBuffer: Buffer): Promise<{ bucket: string; key: string; uri: string }> {
    const key = `gateway/packages/${agentId}/${connectorId}/lambda.zip`;
    await this.s3.uploadFile(key, zipBuffer, 'application/zip');
    return {
      bucket: this.bucket,
      key,
      uri: `s3://${this.bucket}/${key}`,
    };
  }

  async uploadOpenAPISchema(agentId: string, connectorId: string, schema: string): Promise<string> {
    const key = `gateway/schemas/${agentId}/${connectorId}/openapi.json`;
    await this.s3.uploadFile(key, schema, 'application/json');
    return `s3://${this.bucket}/${key}`;
  }

  async uploadMCPConfig(agentId: string, connectorId: string, config: { serverUrl: string; secretRef?: string }): Promise<string> {
    const key = `gateway/mcp/${agentId}/${connectorId}/config.json`;
    await this.s3.uploadFile(key, JSON.stringify(config), 'application/json');
    return `s3://${this.bucket}/${key}`;
  }
}
