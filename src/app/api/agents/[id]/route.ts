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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const repo = getRepository();
    const agent = await repo.getAgent(id);
    
    return NextResponse.json({ agent });
  } catch (error: any) {
    console.error('Error fetching agent:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch agent' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const manager = getAgentManager();
    const repo = getRepository();

    const { name, instructions, modelId, guardrailId, guardrailsEnabled, memoryConfig, tools = [], canvas } = body;

    console.log('PUT /api/agents payload summary', {
      name,
      hasInstructions: typeof instructions === 'string' && instructions.trim().length > 0,
      instructionLength: instructions?.length ?? 0,
      modelId,
      toolsCount: tools.length,
    });

    const existing = await repo.getAgent(id);

    const updated = await manager.updateAgent(id, {
      name,
      instructions,
      modelId,
      guardrailId,
      memoryConfig,
    });

    let agentStatusAfterUpdate: string | undefined;
    try {
      const liveAgent = await manager.getAgent(id);
      agentStatusAfterUpdate = liveAgent.agentStatus;
      console.log('Agent after update', {
        status: liveAgent.agentStatus,
        hasInstruction: typeof liveAgent.instruction === 'string' && liveAgent.instruction.length > 0,
        instructionLength: liveAgent.instruction?.length ?? 0,
      });
    } catch (err) {
      console.error('Failed to fetch agent after update', err);
    }

    if (!instructions || !instructions.trim()) {
      throw new Error('Agent instructions are required');
    }

    if (guardrailsEnabled && guardrailId) {
      await manager.attachGuardrails(id, guardrailId);
    } else if (!guardrailsEnabled && existing?.guardrailId) {
      await manager.detachGuardrails(id);
    }

    if (memoryConfig) {
      await manager.configureMemory(id, memoryConfig);
    }

    if (tools.length > 0) {
      await manager.bindTools(id, tools);
    }

    const now = new Date().toISOString();
    const storedAlias = existing?.aliasId || (await manager.createAlias(id, 'prod'));

    if (agentStatusAfterUpdate !== 'PREPARED') {
      await manager.prepareAgent(id);
    }
    await repo.saveAgent({
      agentId: id,
      aliasId: storedAlias,
      name: name || existing?.name || updated.agentName || 'Agent',
      description: body.description ?? existing?.description,
      instructions: instructions ?? existing?.instructions ?? '',
      modelId: modelId ?? existing?.modelId ?? updated.foundationModel!,
      guardrailId: guardrailsEnabled ? guardrailId : undefined,
      guardrailsEnabled,
      memoryConfig: memoryConfig ?? existing?.memoryConfig,
      canvas: canvas || existing?.canvas || { nodes: [], edges: [] },
      canvasS3Key: existing?.canvasS3Key,
      tools,
      status: updated.agentStatus,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });

    return NextResponse.json({
      agent: updated,
      aliasId: storedAlias,
      message: 'Agent updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating agent:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update agent' },
      { status: 500 }
    );
  }
}
