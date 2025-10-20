export type ConnectorType = 'LAMBDA' | 'OPENAPI' | 'MCP';

export interface ConnectorMetadata {
  lambdaArn?: string;
  packageUri?: string;
  openapiUrl?: string;
  schemaKey?: string;
  mcpServerUrl?: string;
  secretRef?: string;
}

export interface ConnectorRecord {
  id: string;
  name: string;
  description: string;
  type: ConnectorType;
  resourceArn?: string;
  artifactKey?: string;
  secretRef?: string;
  metadata?: ConnectorMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConnectorInput {
  name: string;
  description: string;
  type: ConnectorType;
  lambdaCode?: string;
  openApiSchema?: string;
  openApiUrl?: string;
  mcpServerUrl?: string;
  mcpToken?: string;
}

export interface StoredConnector extends ConnectorRecord {}
