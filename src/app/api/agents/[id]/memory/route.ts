import { NextRequest, NextResponse } from 'next/server';
import { AgentCoreManager } from '@/lib/aws/agentcore';
import { AgentRepository } from '@/lib/agents/repository';

const getAgentManager = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN || '';
  const bucket = process.env.S3_BUCKET_NAME || '';
  return new AgentCoreManager(region, roleArn, bucket);
};

const getRepository = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.AGENTS_TABLE_NAME || 'bedrockkit-agents';
  const bucketName = process.env.S3_BUCKET_NAME || 'bedrockkit-artifacts';
  return new AgentRepository({
    region,
    tableName,
    bucketName,
  });
};

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const manager = getAgentManager();
    const repo = getRepository();

    await manager.configureMemory(id, body);

    const existing = await repo.getAgent(id);
    if (existing) {
      await repo.saveAgent({
        ...existing,
        memoryConfig: body,
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ message: 'Memory configuration updated' });
  } catch (error: any) {
    console.error('Error updating memory:', error);
    return NextResponse.json({ error: error.message || 'Failed to update memory' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const manager = getAgentManager();

    await manager.clearSessionMemory?.(id);

    return NextResponse.json({ message: 'Session memory cleared' });
  } catch (error: any) {
    console.error('Error clearing memory:', error);
    return NextResponse.json({ error: error.message || 'Failed to clear memory' }, { status: 500 });
  }
}
