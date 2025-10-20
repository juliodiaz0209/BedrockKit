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
  UpdateAgentActionGroupCommand,
  GetAgentActionGroupCommand,
  ListAgentActionGroupsCommand,
  DeleteAgentActionGroupCommand,
  Agent,
  AgentStatus,
  AgentSummary,
  MemoryConfiguration,
} from '@aws-sdk/client-bedrock-agent';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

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
  s3SchemaUri?: string;
  mcpServerUrl?: string;
  mcpToken?: string;
  mcpAuthType?: 'bearer' | 'header' | 'none';
  mcpAuthHeaderName?: string;
}

export interface GatewayToolConfig {
  name: string;
  description: string;
  tools: ToolConfig[];
}

export class AgentCoreManager {
  private client: BedrockAgentClient;
  private s3Client: S3Client;
  private agentRoleArn: string;
  private region: string;
  private artifactsBucket?: string;

  constructor(region: string, agentRoleArn: string, artifactsBucket?: string) {
    this.client = new BedrockAgentClient({ region });
    this.s3Client = new S3Client({ region });
    this.agentRoleArn = agentRoleArn;
    this.region = region;
    this.artifactsBucket = artifactsBucket;
  }

  private async waitForAgentStatus(
    agentId: string,
    desired: AgentStatus[],
    timeoutMs = 300_000,
    pollIntervalMs = 5_000,
  ): Promise<void> {
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
      const agent = await this.getAgent(agentId);
      if (agent.agentStatus && desired.includes(agent.agentStatus)) {
        return;
      }

      if (agent.agentStatus === AgentStatus.FAILED) {
        throw new Error(`Agent ${agentId} preparation failed.`);
      }

      await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(`Timed out waiting for agent ${agentId} to reach status: ${desired.join(', ')}`);
  }

  async createAgent(config: AgentConfig): Promise<Agent> {
    // Sanitize agent name: only alphanumeric, hyphens, and underscores
    const sanitizedName = config.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
    
    // Ensure description is not empty
    const description = config.description?.trim() || 'Bedrock agent created with BedrockKit';
    
    // Build memory configuration if provided
    const memoryConfiguration = this.buildMemoryConfiguration(config.memoryConfig);
    
    const command = new CreateAgentCommand({
      agentName: sanitizedName,
      instruction: config.instructions,
      foundationModel: config.modelId,
      agentResourceRoleArn: this.agentRoleArn,
      description: description,
      idleSessionTTLInSeconds: config.idleSessionTTLInSeconds || 600,
      guardrailConfiguration: config.guardrailId ? {
        guardrailIdentifier: config.guardrailId,
        guardrailVersion: 'DRAFT',
      } : undefined,
      memoryConfiguration,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  private buildMemoryConfiguration(memoryConfig?: { shortTerm?: boolean; longTerm?: boolean }): MemoryConfiguration | undefined {
    if (!memoryConfig) return undefined;

    const enabledMemoryTypes: string[] = [];
    
    if (memoryConfig.shortTerm) {
      enabledMemoryTypes.push('SESSION_SUMMARY');
    }
    
    if (memoryConfig.longTerm) {
      // Long-term memory not directly supported in MemoryConfiguration
      // This would typically require Knowledge Base integration
      console.warn('Long-term memory requires Knowledge Base setup');
    }

    if (enabledMemoryTypes.length === 0) return undefined;

    return {
      enabledMemoryTypes: enabledMemoryTypes as any,
      storageDays: 30,
    };
  }

  async updateAgent(agentId: string, config: Partial<AgentConfig>): Promise<Agent> {
    // Sanitize agent name if provided
    const sanitizedName = config.name ? config.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '') : undefined;
    
    // Ensure description is not empty if provided
    const description = config.description?.trim() || undefined;
    
    const command = new UpdateAgentCommand({
      agentId,
      agentName: sanitizedName,
      instruction: config.instructions,
      foundationModel: config.modelId,
      agentResourceRoleArn: this.agentRoleArn,
      description: description,
      guardrailConfiguration: config.guardrailId ? {
        guardrailIdentifier: config.guardrailId,
        guardrailVersion: 'DRAFT',
      } : undefined,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  async bindTools(agentId: string, tools: ToolConfig[], preserveExisting = false): Promise<void> {
    await this.prepareAgent(agentId);

    const existingGroups = await this.listActionGroups(agentId);
    if (!preserveExisting) {
      for (const group of existingGroups) {
        if (group.actionGroupId) {
          await this.deleteActionGroup(agentId, group.actionGroupId);
        }
      }
    }

    for (const tool of tools) {
      await this.bindSingleTool(agentId, tool);
    }
  }

  private async bindSingleTool(agentId: string, tool: ToolConfig): Promise<void> {
    const sanitizedName = tool.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
    
    if (tool.type === 'LAMBDA') {
      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: sanitizedName,
        description: tool.description,
        actionGroupExecutor: {
          lambda: tool.lambdaArn!,
        },
        actionGroupState: 'ENABLED',
      });
      await this.client.send(command);
    } else if (tool.type === 'OPENAPI') {
      // Upload OpenAPI schema to S3 if provided as string
      let schemaUri = tool.s3SchemaUri;
      if (tool.openApiSchema && this.artifactsBucket) {
        schemaUri = await this.uploadOpenAPISchema(agentId, sanitizedName, tool.openApiSchema);
      }

      if (!schemaUri) {
        throw new Error('OpenAPI schema URI or schema content is required');
      }

      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: sanitizedName,
        description: tool.description,
        apiSchema: {
          s3: {
            s3BucketName: this.artifactsBucket!,
            s3ObjectKey: schemaUri.split('/').pop()!,
          },
        },
        actionGroupState: 'ENABLED',
      });
      await this.client.send(command);
    } else if (tool.type === 'MCP') {
      // MCP server integration via Gateway
      // Store MCP configuration in S3 for Gateway to use
      if (this.artifactsBucket) {
        await this.uploadMCPConfig(agentId, sanitizedName, {
          serverUrl: tool.mcpServerUrl!,
          token: tool.mcpToken,
          authType: tool.mcpAuthType || 'bearer',
          authHeaderName: tool.mcpAuthHeaderName,
        });
      }

      // Create action group that points to MCP Gateway Lambda
      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: sanitizedName,
        description: tool.description,
        actionGroupExecutor: {
          // This should point to a Gateway Lambda that handles MCP routing
          lambda: `arn:aws:lambda:${this.region}:${await this.getAccountId()}:function:bedrockkit-mcp-gateway`,
        },
        actionGroupState: 'ENABLED',
      });
      await this.client.send(command);
    }
  }

  async bindGatewayTools(agentId: string, gatewayConfig: GatewayToolConfig): Promise<void> {
    // Gateway integration - bind multiple tools through a single action group
    const sanitizedName = gatewayConfig.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
    
    // Store gateway configuration in S3
    if (this.artifactsBucket) {
      await this.uploadGatewayConfig(agentId, sanitizedName, gatewayConfig.tools);
    }

    // Create action group that points to Gateway Lambda
    const command = new CreateAgentActionGroupCommand({
      agentId,
      agentVersion: 'DRAFT',
      actionGroupName: sanitizedName,
      description: gatewayConfig.description,
      actionGroupExecutor: {
        lambda: `arn:aws:lambda:${this.region}:${await this.getAccountId()}:function:bedrockkit-gateway`,
      },
      actionGroupState: 'ENABLED',
    });

    await this.client.send(command);
  }

  private async uploadOpenAPISchema(agentId: string, toolName: string, schema: string): Promise<string> {
    if (!this.artifactsBucket) {
      throw new Error('Artifacts bucket not configured');
    }

    const key = `agents/${agentId}/tools/${toolName}/openapi.json`;
    
    const command = new PutObjectCommand({
      Bucket: this.artifactsBucket,
      Key: key,
      Body: schema,
      ContentType: 'application/json',
    });

    await this.s3Client.send(command);
    return `s3://${this.artifactsBucket}/${key}`;
  }

  private async uploadMCPConfig(
    agentId: string, 
    toolName: string, 
    config: { 
      serverUrl: string; 
      token?: string;
      authType?: 'bearer' | 'header' | 'none';
      authHeaderName?: string;
    }
  ): Promise<string> {
    if (!this.artifactsBucket) {
      throw new Error('Artifacts bucket not configured');
    }

    const key = `agents/${agentId}/mcp/${toolName}/config.json`;
    
    const command = new PutObjectCommand({
      Bucket: this.artifactsBucket,
      Key: key,
      Body: JSON.stringify(config),
      ContentType: 'application/json',
    });

    await this.s3Client.send(command);
    return `s3://${this.artifactsBucket}/${key}`;
  }

  private async uploadGatewayConfig(agentId: string, gatewayName: string, tools: ToolConfig[]): Promise<string> {
    if (!this.artifactsBucket) {
      throw new Error('Artifacts bucket not configured');
    }

    const key = `agents/${agentId}/gateway/${gatewayName}/config.json`;
    
    const command = new PutObjectCommand({
      Bucket: this.artifactsBucket,
      Key: key,
      Body: JSON.stringify({ tools }),
      ContentType: 'application/json',
    });

    await this.s3Client.send(command);
    return `s3://${this.artifactsBucket}/${key}`;
  }

  private async getAccountId(): Promise<string> {
    // Extract from agentRoleArn: arn:aws:iam::123456789012:role/...
    const match = this.agentRoleArn.match(/arn:aws:iam::(\d+):/);
    if (!match) {
      throw new Error('Could not extract account ID from role ARN');
    }
    return match[1];
  }

  async listActionGroups(agentId: string): Promise<any[]> {
    const command = new ListAgentActionGroupsCommand({
      agentId,
      agentVersion: 'DRAFT',
      maxResults: 100,
    });

    const response = await this.client.send(command);
    return response.actionGroupSummaries || [];
  }

  async deleteActionGroup(agentId: string, actionGroupId: string): Promise<void> {
    const command = new DeleteAgentActionGroupCommand({
      agentId,
      agentVersion: 'DRAFT',
      actionGroupId,
    });

    await this.client.send(command);
  }

  async attachGuardrails(agentId: string, guardrailId: string, guardrailVersion: string = 'DRAFT'): Promise<void> {
    await this.updateAgent(agentId, {
      guardrailId,
    });
  }

  async detachGuardrails(agentId: string): Promise<void> {
    const agent = await this.getAgent(agentId);
    
    const command = new UpdateAgentCommand({
      agentId,
      agentName: agent.agentName,
      foundationModel: agent.foundationModel,
      agentResourceRoleArn: this.agentRoleArn,
      guardrailConfiguration: undefined,
    });

    await this.client.send(command);
  }

  async configureMemory(agentId: string, memoryConfig: { shortTerm?: boolean; longTerm?: boolean }): Promise<void> {
    const agent = await this.getAgent(agentId);
    const memoryConfiguration = this.buildMemoryConfiguration(memoryConfig);
    
    const command = new UpdateAgentCommand({
      agentId,
      agentName: agent.agentName,
      foundationModel: agent.foundationModel,
      agentResourceRoleArn: this.agentRoleArn,
      memoryConfiguration,
    });

    await this.client.send(command);
  }

  async prepareAgent(agentId: string): Promise<void> {
    // Wait for agent to be ready for preparation (NOT_PREPARED state)
    await this.waitForAgentStatus(agentId, [AgentStatus.NOT_PREPARED, AgentStatus.PREPARED]);

    const command = new PrepareAgentCommand({
      agentId,
    });

    await this.client.send(command);
    await this.waitForAgentStatus(agentId, [AgentStatus.PREPARED]);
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
    return response.agentSummaries?.map((s: AgentSummary) => ({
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
