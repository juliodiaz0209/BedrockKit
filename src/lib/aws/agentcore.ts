import {
  BedrockAgentClient,
  CreateAgentCommand,
  CreateAgentActionGroupCommand,
  PrepareAgentCommand,
  CreateAgentAliasCommand,
  UpdateAgentCommand,
  DeleteAgentCommand,
  GetAgentCommand,
  ListAgentsCommand,
  Agent,
  AgentStatus,
} from '@aws-sdk/client-bedrock-agent';

export interface AgentConfig {
  name: string;
  instructions: string;
  modelId: string;
  description?: string;
  idleSessionTTLInSeconds?: number;
  guardrailId?: string;
  memoryConfig?: {
    shortTerm?: boolean;
    longTerm?: boolean;
  };
}

export interface ToolConfig {
  name: string;
  description: string;
  type: 'LAMBDA' | 'OPENAPI' | 'MCP';
  lambdaArn?: string;
  openApiSchema?: string;
  mcpServerUrl?: string;
}

export class AgentCoreManager {
  private client: BedrockAgentClient;
  private agentRoleArn: string;

  constructor(region: string, agentRoleArn: string) {
    this.client = new BedrockAgentClient({ region });
    this.agentRoleArn = agentRoleArn;
  }

  async createAgent(config: AgentConfig): Promise<Agent> {
    const command = new CreateAgentCommand({
      agentName: config.name,
      instruction: config.instructions,
      foundationModel: config.modelId,
      agentResourceRoleArn: this.agentRoleArn,
      description: config.description,
      idleSessionTTLInSeconds: config.idleSessionTTLInSeconds || 600,
      guardrailConfiguration: config.guardrailId ? {
        guardrailIdentifier: config.guardrailId,
        guardrailVersion: 'DRAFT',
      } : undefined,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  async updateAgent(agentId: string, config: Partial<AgentConfig>): Promise<Agent> {
    const command = new UpdateAgentCommand({
      agentId,
      agentName: config.name,
      instruction: config.instructions,
      foundationModel: config.modelId,
      agentResourceRoleArn: this.agentRoleArn,
      description: config.description,
      guardrailConfiguration: config.guardrailId ? {
        guardrailIdentifier: config.guardrailId,
        guardrailVersion: 'DRAFT',
      } : undefined,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  async bindTools(agentId: string, tools: ToolConfig[]): Promise<void> {
    for (const tool of tools) {
      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: tool.name,
        description: tool.description,
        actionGroupExecutor: tool.lambdaArn ? {
          lambda: tool.lambdaArn,
        } : undefined,
        apiSchema: tool.openApiSchema ? {
          payload: tool.openApiSchema,
        } : undefined,
      });

      await this.client.send(command);
    }
  }

  async prepareAgent(agentId: string): Promise<void> {
    const command = new PrepareAgentCommand({
      agentId,
    });

    await this.client.send(command);
  }

  async createAlias(agentId: string, aliasName: string): Promise<string> {
    const command = new CreateAgentAliasCommand({
      agentId,
      agentAliasName: aliasName,
    });

    const response = await this.client.send(command);
    return response.agentAlias!.agentAliasId!;
  }

  async getAgent(agentId: string): Promise<Agent> {
    const command = new GetAgentCommand({
      agentId,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  async listAgents(): Promise<Agent[]> {
    const command = new ListAgentsCommand({
      maxResults: 100,
    });

    const response = await this.client.send(command);
    return response.agentSummaries?.map(s => ({
      agentId: s.agentId,
      agentName: s.agentName,
      agentStatus: s.agentStatus,
      description: s.description,
      updatedAt: s.updatedAt,
    } as Agent)) ?? [];
  }

  async deleteAgent(agentId: string): Promise<void> {
    const command = new DeleteAgentCommand({
      agentId,
      skipResourceInUseCheck: true,
    });

    await this.client.send(command);
  }
}
