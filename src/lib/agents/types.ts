export interface AgentMemoryConfig {
  shortTerm?: boolean;
  longTerm?: boolean;
}

export interface AgentCanvasState {
  nodes: any[];
  edges: any[];
}

export interface StoredAgentConfig {
  agentId: string;
  aliasId: string;
  name: string;
  description?: string;
  instructions: string;
  modelId: string;
  guardrailId?: string;
  guardrailsEnabled?: boolean;
  memoryConfig?: AgentMemoryConfig;
  canvas: AgentCanvasState;
  canvasS3Key?: string;
  tools?: any[];
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentListItem {
  agentId: string;
  aliasId: string;
  name: string;
  description?: string;
  modelId: string;
  instructions?: string;
  status?: string;
  updatedAt?: string;
  guardrailId?: string;
  guardrailsEnabled?: boolean;
  memoryConfig?: AgentMemoryConfig;
  toolsCount?: number;
}
