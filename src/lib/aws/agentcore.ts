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
import { LambdaClient, AddPermissionCommand } from '@aws-sdk/client-lambda';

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
  functionSchema?: any;
}

export interface GatewayToolConfig {
  name: string;
  description: string;
  tools: ToolConfig[];
}

export class AgentCoreManager {
  private client: BedrockAgentClient;
  private s3Client: S3Client;
  private lambdaClient: LambdaClient;
  private agentRoleArn: string;
  private region: string;
  private artifactsBucket?: string;

  constructor(region: string, agentRoleArn: string, artifactsBucket?: string) {
    this.client = new BedrockAgentClient({ region });
    this.s3Client = new S3Client({ region });
    this.lambdaClient = new LambdaClient({ region });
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
        console.error('Agent preparation failure details', {
          agentId,
          status: agent.agentStatus,
          failureReasons: (agent as any).failureReasons,
          failureReason: (agent as any).failureReason,
          agentName: agent.agentName,
        });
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

    try {
      const response = await this.client.send(command);
      if (!response.agent?.agentId) {
        throw new Error('Agent creation response missing agentId');
      }

      await this.waitForAgentStatus(response.agent.agentId!, [AgentStatus.NOT_PREPARED, AgentStatus.PREPARED], 180_000, 5_000);
      return response.agent!;
    } catch (error: any) {
      if (error.name === 'ConflictException') {
        // Agent already exists, try to get it
        try {
          const existingAgent = await this.getAgent(config.name);
          return existingAgent;
        } catch (getError) {
          throw new Error(`Agent ${config.name} already exists but cannot be accessed: ${getError}`);
        }
      } else {
        throw error;
      }
    }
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
    // Fetch current agent to preserve existing values
    const currentAgent = await this.getAgent(agentId);
    
    // Sanitize agent name - use provided or current
    const agentName = config.name 
      ? config.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '')
      : currentAgent.agentName!;
    
    // Use provided values or fall back to current values
    const instruction = config.instructions ?? currentAgent.instruction;
    const foundationModel = config.modelId ?? currentAgent.foundationModel;
    const description = config.description?.trim() || currentAgent.description;
    
    // Validate required fields
    if (!instruction || instruction.trim().length === 0) {
      throw new Error('Agent instruction cannot be empty');
    }
    
    if (!foundationModel) {
      throw new Error('Foundation model is required');
    }
    
    const command = new UpdateAgentCommand({
      agentId,
      agentName,
      instruction,
      foundationModel,
      agentResourceRoleArn: this.agentRoleArn,
      description,
      guardrailConfiguration: config.guardrailId ? {
        guardrailIdentifier: config.guardrailId,
        guardrailVersion: 'DRAFT',
      } : currentAgent.guardrailConfiguration,
    });

    const response = await this.client.send(command);
    return response.agent!;
  }

  async bindTools(agentId: string, tools: ToolConfig[], preserveExisting = false): Promise<void> {
    await this.waitForAgentStatus(agentId, [AgentStatus.NOT_PREPARED, AgentStatus.PREPARED], 180_000, 5_000);
    if (tools.length === 0) {
      return;
    }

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

  private async grantLambdaInvokePermission(lambdaArn: string, agentId: string): Promise<void> {
    try {
      const functionName = lambdaArn.split(':').pop()!;
      const statementId = `bedrock-agent-${agentId}-${Date.now()}`;
      
      await this.lambdaClient.send(
        new AddPermissionCommand({
          FunctionName: functionName,
          StatementId: statementId,
          Action: 'lambda:InvokeFunction',
          Principal: 'bedrock.amazonaws.com',
          SourceArn: `arn:aws:bedrock:${this.region}:${await this.getAccountId()}:agent/${agentId}`,
        })
      );
      console.log(`Granted Lambda invoke permission to agent ${agentId} for function ${functionName}`);
    } catch (error: any) {
      if (error.name === 'ResourceConflictException') {
        console.log('Lambda permission already exists, continuing...');
      } else {
        console.warn('Failed to grant Lambda permission:', error.message);
      }
    }
  }

  private async bindSingleTool(agentId: string, tool: ToolConfig): Promise<void> {
    const sanitizedName = tool.name.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '');
    
    if (tool.type === 'LAMBDA') {
      const { lambdaArn } = tool;
      if (!lambdaArn) {
        throw new Error(`Lambda ARN is required for tool: ${tool.name}`);
      }

      let functionSchema: any = undefined;
      if (tool.functionSchema) {
        if (typeof tool.functionSchema === 'string') {
          try {
            functionSchema = JSON.parse(tool.functionSchema);
          } catch {
            throw new Error(`Invalid JSON function schema provided for tool: ${tool.name}`);
          }
        } else {
          functionSchema = tool.functionSchema;
        }
      }

      if (!functionSchema) {
        throw new Error(`Lambda tool "${tool.name}" must include a function schema definition`);
      }

      // Grant Lambda invoke permission before creating action group
      await this.grantLambdaInvokePermission(lambdaArn, agentId);

      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: sanitizedName,
        description: tool.description,
        actionGroupExecutor: {
          lambda: lambdaArn,
        },
        functionSchema: functionSchema as any,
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

      const { bucket, key } = this.parseS3Uri(schemaUri);

      const command = new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: sanitizedName,
        description: tool.description,
        apiSchema: {
          s3: {
            s3BucketName: bucket,
            s3ObjectKey: key,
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

  private parseS3Uri(uri: string): { bucket: string; key: string } {
    const match = uri.match(/^s3:\/\/([^\/]+)\/(.+)$/);
    if (!match) {
      throw new Error(`Invalid S3 URI: ${uri}`);
    }

    const [, bucket, key] = match;
    return { bucket, key };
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
    let existingGroup: any;
    try {
      const current = await this.client.send(new GetAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupId,
      }));
      existingGroup = current.agentActionGroup;
      console.log('Fetched action group before delete', JSON.stringify(existingGroup));
    } catch {
      existingGroup = undefined;
    }

    // When updating action groups, AWS requires the group to be disabled before deletion.
    if (existingGroup) {
      try {
        const updatePayload: any = {
          agentId,
          agentVersion: 'DRAFT',
          actionGroupId,
          actionGroupState: 'DISABLED',
          actionGroupName: existingGroup.actionGroupName,
          description: existingGroup.description,
        };

        if (existingGroup.actionGroupExecutor) {
          updatePayload.actionGroupExecutor = existingGroup.actionGroupExecutor;
        }
        if (existingGroup.functionSchema) {
          updatePayload.functionSchema = existingGroup.functionSchema;
        }
        if (existingGroup.apiSchema) {
          updatePayload.apiSchema = existingGroup.apiSchema;
        }

        await this.client.send(new UpdateAgentActionGroupCommand(updatePayload));
      } catch (error: any) {
        if (error?.name !== 'ConflictException') {
          throw error;
        }
      }
    }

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
