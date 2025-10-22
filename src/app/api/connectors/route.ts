import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBManager } from '@/lib/aws/dynamodb';
import { LambdaManager } from '@/lib/aws/lambda';
import { S3Manager } from '@/lib/aws/s3';
import { ConnectorRepository } from '@/lib/connectors/repository';
import { ConnectorRecord } from '@/lib/connectors/types';
import { SecretStore } from '@/lib/aws/secret-store';
import { GatewayManager } from '@/lib/aws/gateway';

const getManagers = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.CONNECTORS_TABLE_NAME || 'bedrockkit-connectors';
  const bucketName = process.env.S3_BUCKET_NAME || 'bedrockkit-artifacts';
  const secretsPrefix = process.env.SECRETS_PREFIX || 'bedrockkit/connectors';

  return {
    region,
    db: new DynamoDBManager(region, tableName),
    lambda: new LambdaManager(region),
    s3: new S3Manager(region, bucketName),
    gateway: new GatewayManager({ bucket: bucketName, s3: new S3Manager(region, bucketName) }),
    secretStore: new SecretStore({ s3Manager: new S3Manager(region, bucketName), prefix: secretsPrefix }),
    repo: new ConnectorRepository({ db: new DynamoDBManager(region, tableName) }),
  };
};

export async function GET() {
  try {
    const { repo } = getManagers();
    const connectors = await repo.list();

    return NextResponse.json({ connectors });
  } catch (error: any) {
    console.error('Error listing connectors:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list connectors' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, type, lambdaCode, openApiSchema, mcpServerUrl, mcpToken } = body;

    if (!name || !description || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, type' },
        { status: 400 }
      );
    }

    const { repo, lambda, s3, secretStore, gateway } = getManagers();
    const connectorId = uuidv4();
    let resourceArn = '';
    let artifactKey: string | undefined;
    let secretRef: string | undefined;
    const metadata: ConnectorRecord['metadata'] = {};

    if (type === 'LAMBDA') {
      if (!lambdaCode) {
        return NextResponse.json(
          { error: 'Lambda code is required for LAMBDA type' },
          { status: 400 }
        );
      }

      const zipBuffer = await gateway.buildLambdaZip({
        handler: 'index.handler',
        runtime: 'nodejs20.x',
        code: lambdaCode,
      });

      const packageUri = await gateway.uploadLambdaPackage('shared', connectorId, zipBuffer);

      const functionName = `bedrockkit-${name.toLowerCase().replace(/\s+/g, '-')}`;
      const roleArn = process.env.LAMBDA_ROLE_ARN || '';

      try {
        resourceArn = await lambda.createFunction({
          functionName,
          description,
          handler: 'index.handler',
          runtime: 'nodejs20.x',
          roleArn,
          s3Bucket: packageUri.bucket,
          s3Key: packageUri.key,
        });
      } catch (error: any) {
        if (error.name === 'ResourceConflictException') {
          // Function already exists, try to get its ARN
          try {
            const existingFunction = await lambda.getFunction(functionName);
            resourceArn = existingFunction.Configuration?.FunctionArn!;
          } catch (getError) {
            throw new Error(`Function ${functionName} already exists but cannot be accessed: ${getError}`);
          }
        } else {
          throw error;
        }
      }

      metadata.lambdaArn = resourceArn;
      metadata.packageUri = packageUri.uri;
    } else if (type === 'OPENAPI') {
      if (!openApiSchema) {
        return NextResponse.json(
          { error: 'OpenAPI schema is required for OPENAPI type' },
          { status: 400 }
        );
      }

      const key = `openapi-schemas/${connectorId}.json`;
      resourceArn = await s3.uploadFile(key, openApiSchema, 'application/json');
      artifactKey = key;
      metadata.openapiUrl = body.openApiUrl;
      metadata.schemaKey = key;
    } else if (type === 'MCP') {
      if (!mcpServerUrl) {
        return NextResponse.json(
          { error: 'MCP server URL is required for MCP type' },
          { status: 400 }
        );
      }
      resourceArn = mcpServerUrl;
      metadata.mcpServerUrl = mcpServerUrl;
      if (mcpToken) {
        secretRef = await secretStore.save(`mcp/${connectorId}`, mcpToken);
        metadata.secretRef = secretRef;
      }
    }

    const connector: ConnectorRecord = {
      id: connectorId,
      name,
      description,
      type,
      resourceArn,
      artifactKey,
      secretRef,
      metadata,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await repo.save(connector);

    return NextResponse.json({ 
      connector,
      message: 'Connector created successfully' 
    });
  } catch (error: any) {
    console.error('Error creating connector:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create connector' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const connectorId = searchParams.get('id');

    if (!connectorId) {
      return NextResponse.json(
        { error: 'Missing id parameter' },
        { status: 400 }
      );
    }

    const { db } = getManagers();
    await db.deleteItem({ id: connectorId });

    return NextResponse.json({ message: 'Connector deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting connector:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete connector' },
      { status: 500 }
    );
  }
}
