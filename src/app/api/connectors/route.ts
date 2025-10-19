import { NextRequest, NextResponse } from 'next/server';
import { DynamoDBManager } from '@/lib/aws/dynamodb';
import { LambdaManager } from '@/lib/aws/lambda';
import { S3Manager } from '@/lib/aws/s3';
import { v4 as uuidv4 } from 'uuid';

const getManagers = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.CONNECTORS_TABLE_NAME || 'bedrockkit-connectors';
  const bucketName = process.env.S3_BUCKET_NAME || 'bedrockkit-artifacts';
  
  return {
    db: new DynamoDBManager(region, tableName),
    lambda: new LambdaManager(region),
    s3: new S3Manager(region, bucketName),
  };
};

export async function GET() {
  try {
    const { db } = getManagers();
    const connectors = await db.scan();
    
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
    const { name, description, type, lambdaCode, openApiSchema, mcpServerUrl } = body;

    if (!name || !description || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, type' },
        { status: 400 }
      );
    }

    const { db, lambda, s3 } = getManagers();
    const connectorId = uuidv4();
    let resourceArn = '';

    if (type === 'LAMBDA') {
      if (!lambdaCode) {
        return NextResponse.json(
          { error: 'Lambda code is required for LAMBDA type' },
          { status: 400 }
        );
      }

      const functionName = `bedrockkit-${name.toLowerCase().replace(/\s+/g, '-')}`;
      const roleArn = process.env.LAMBDA_ROLE_ARN || '';

      resourceArn = await lambda.createFunction({
        functionName,
        description,
        handler: 'index.handler',
        runtime: 'nodejs20.x',
        roleArn,
        code: lambdaCode,
      });
    } else if (type === 'OPENAPI') {
      if (!openApiSchema) {
        return NextResponse.json(
          { error: 'OpenAPI schema is required for OPENAPI type' },
          { status: 400 }
        );
      }

      const key = `openapi-schemas/${connectorId}.json`;
      resourceArn = await s3.uploadFile(key, openApiSchema, 'application/json');
    } else if (type === 'MCP') {
      if (!mcpServerUrl) {
        return NextResponse.json(
          { error: 'MCP server URL is required for MCP type' },
          { status: 400 }
        );
      }
      resourceArn = mcpServerUrl;
    }

    const connector = {
      id: connectorId,
      name,
      description,
      type,
      resourceArn,
      createdAt: new Date().toISOString(),
    };

    await db.putItem(connector);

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
