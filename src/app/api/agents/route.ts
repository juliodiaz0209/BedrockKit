import { NextRequest, NextResponse } from 'next/server';
import { AgentCoreManager } from '@/lib/aws/agentcore';

const getAgentManager = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN || '';
  return new AgentCoreManager(region, roleArn);
};

export async function GET() {
  try {
    const manager = getAgentManager();
    const agents = await manager.listAgents();
    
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
    const { name, instructions, modelId, description, guardrailId, tools } = body;

    if (!name || !instructions || !modelId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, instructions, modelId' },
        { status: 400 }
      );
    }

    const manager = getAgentManager();
    
    const agent = await manager.createAgent({
      name,
      instructions,
      modelId,
      description,
      guardrailId,
    });

    if (tools && tools.length > 0) {
      await manager.bindTools(agent.agentId!, tools);
    }

    await manager.prepareAgent(agent.agentId!);
    const aliasId = await manager.createAlias(agent.agentId!, 'prod');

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
    await manager.deleteAgent(agentId);

    return NextResponse.json({ message: 'Agent deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting agent:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete agent' },
      { status: 500 }
    );
  }
}
