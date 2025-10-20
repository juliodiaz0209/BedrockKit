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

      if (body.enabled) {
        if (!body.guardrailId) {
          return NextResponse.json({ error: 'guardrailId is required when enabling guardrails' }, { status: 400 });
        }
        await manager.attachGuardrails(id, body.guardrailId);
      } else {
        await manager.detachGuardrails(id);
      }

      const existing = await repo.getAgent(id);
      if (existing) {
        await repo.saveAgent({
          ...existing,
          guardrailId: body.enabled ? body.guardrailId : undefined,
          guardrailsEnabled: body.enabled,
          updatedAt: new Date().toISOString(),
        });
      }

      return NextResponse.json({ message: 'Guardrails updated' });
  } catch (error: any) {
    console.error('Error updating guardrails:', error);
    return NextResponse.json({ error: error.message || 'Failed to update guardrails' }, { status: 500 });
  }
}
