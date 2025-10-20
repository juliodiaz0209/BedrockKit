import { S3Manager } from '@/lib/aws/s3';
import { DynamoDBManager } from '@/lib/aws/dynamodb';
import { AgentCanvasState, StoredAgentConfig, AgentListItem } from './types';

const MAX_INLINE_BYTES = 400_000;

export interface AgentRepositoryOptions {
  region: string;
  tableName: string;
  bucketName: string;
  tenantId?: string;
}

export class AgentRepository {
  private db: DynamoDBManager;
  private s3: S3Manager;
  private bucketName: string;
  private tenantId: string;

  constructor(options: AgentRepositoryOptions) {
    this.db = new DynamoDBManager(options.region, options.tableName);
    this.s3 = new S3Manager(options.region, options.bucketName);
    this.bucketName = options.bucketName;
    this.tenantId = options.tenantId || 'default';
  }

  private buildPk(agentId: string) {
    return { tenant_id: this.tenantId, agent_id: agentId };
  }

  private buildCanvasKey(agentId: string) {
    return `agents/${this.tenantId}/${agentId}/canvas.json`;
  }

  async saveAgent(agent: StoredAgentConfig): Promise<void> {
    const canvasPayload = JSON.stringify(agent.canvas);
    let canvasS3Key: string | undefined;
    let inlineCanvas: AgentCanvasState | undefined;

    if (canvasPayload.length > MAX_INLINE_BYTES) {
      canvasS3Key = this.buildCanvasKey(agent.agentId);
      await this.s3.uploadFile(canvasS3Key, canvasPayload, 'application/json');
    } else {
      inlineCanvas = agent.canvas;
    }

    const putPayload = {
      ...this.buildPk(agent.agentId),
      aliasId: agent.aliasId,
      name: agent.name,
      description: agent.description,
      instructions: agent.instructions,
      modelId: agent.modelId,
      guardrailId: agent.guardrailId,
      guardrailsEnabled: agent.guardrailsEnabled ?? false,
      memoryConfig: agent.memoryConfig ? JSON.stringify(agent.memoryConfig) : undefined,
      canvas: inlineCanvas ? JSON.stringify(inlineCanvas) : undefined,
      canvasS3Key,
      tools: agent.tools ? JSON.stringify(agent.tools) : undefined,
      status: agent.status,
      createdAt: agent.createdAt,
      updatedAt: agent.updatedAt,
    };

    const cleaned = Object.fromEntries(
      Object.entries(putPayload).filter(([_, value]) => value !== undefined && value !== null)
    );

    await this.db.putItem(cleaned);
  }

  async getAgent(agentId: string): Promise<StoredAgentConfig | null> {
    const item = await this.db.getItem(this.buildPk(agentId));
    if (!item) return null;

    const canvas: AgentCanvasState | undefined = item.canvas
      ? JSON.parse(item.canvas)
      : undefined;

    let finalCanvas = canvas;
    if (!finalCanvas && item.canvasS3Key) {
      const content = await this.s3.downloadFile(item.canvasS3Key);
      finalCanvas = JSON.parse(content);
    }

    return {
      agentId,
      aliasId: item.aliasId,
      name: item.name,
      description: item.description,
      instructions: item.instructions,
      modelId: item.modelId,
      guardrailId: item.guardrailId,
      guardrailsEnabled: item.guardrailsEnabled,
      memoryConfig: item.memoryConfig ? JSON.parse(item.memoryConfig) : undefined,
      canvas: finalCanvas || { nodes: [], edges: [] },
      canvasS3Key: item.canvasS3Key,
      tools: item.tools ? JSON.parse(item.tools) : undefined,
      status: item.status,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }

  async listAgents(): Promise<AgentListItem[]> {
    const items = await this.db.query(
      'tenant_id = :tid',
      { ':tid': this.tenantId }
    );

    return items.map((item) => ({
      agentId: item.agent_id,
      aliasId: item.aliasId,
      name: item.name,
      description: item.description,
      instructions: item.instructions,
      modelId: item.modelId,
      guardrailId: item.guardrailId,
      status: item.status,
      updatedAt: item.updatedAt,
      guardrailsEnabled: item.guardrailsEnabled,
      memoryConfig: item.memoryConfig ? JSON.parse(item.memoryConfig) : undefined,
      toolsCount: item.tools ? JSON.parse(item.tools).length : 0,
    }));
  }

  async deleteAgent(agentId: string): Promise<void> {
    const existing = await this.db.getItem(this.buildPk(agentId));
    await this.db.deleteItem(this.buildPk(agentId));

    const key = existing?.canvasS3Key || this.buildCanvasKey(agentId);
    if (key) {
      await this.s3.deleteFile(key).catch(() => undefined);
    }
  }
}
