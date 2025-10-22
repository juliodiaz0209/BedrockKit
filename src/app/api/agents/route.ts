import { NextRequest, NextResponse } from 'next/server';
import { AgentCoreManager } from '@/lib/aws/agentcore';
import { AgentRepository } from '@/lib/agents/repository';
import { StoredAgentConfig } from '@/lib/agents/types';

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

export async function GET() {
  try {
    const repo = getRepository();
    const agents = await repo.listAgents();
    
    return NextResponse.json({ agents });
  } catch (error: any) {
    console.error('Error listing agents:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list agents' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      instructions,
      modelId,
      description,
      guardrailId,
      tools = [],
      memoryConfig,
      canvas,
      guardrailsEnabled,
    } = body;

    if (!name || !instructions || !modelId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, instructions, modelId' },
        { status: 400 }
      );
    }

    const manager = getAgentManager();
    const repo = getRepository();
    
    const agent = await manager.createAgent({
      name,
      instructions,
      modelId,
      description,
      guardrailId,
      memoryConfig,
    });

    if (tools.length > 0) {
      await manager.bindTools(agent.agentId!, tools);
    }

    await manager.prepareAgent(agent.agentId!);
    const aliasId = await manager.createAlias(agent.agentId!, 'prod');

    const now = new Date().toISOString();
    const stored: StoredAgentConfig = {
      agentId: agent.agentId!,
      aliasId,
      name,
      description,
      instructions,
      modelId,
      guardrailId,
      guardrailsEnabled,
      memoryConfig,
      canvas: canvas || { nodes: [], edges: [] },
      tools,
      createdAt: now,
      updatedAt: now,
    };

    await repo.saveAgent(stored);

    return NextResponse.json({ 
      agent,
      aliasId,
      message: 'Agent created successfully' 
    });
  } catch (error: any) {
    console.error('Error creating agent:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create agent' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json(
        { error: 'Missing agentId parameter' },
        { status: 400 }
      );
    }

    const manager = getAgentManager();
    const repo = getRepository();
    await manager.deleteAgent(agentId);
    await repo.deleteAgent(agentId);

    return NextResponse.json({ message: 'Agent deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting agent:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete agent' },
      { status: 500 }
    );
  }
}
