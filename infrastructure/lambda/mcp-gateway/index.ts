import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const s3Client = new S3Client({});
const secretsClient = new SecretsManagerClient({});

interface MCPConfig {
  serverUrl: string;
  secretRef?: string;
  authType?: 'bearer' | 'header' | 'none';
  authHeaderName?: string;
}

interface BedrockEvent {
  agent: {
    name: string;
    id: string;
    alias: string;
    version: string;
  };
  actionGroup: string;
  apiPath: string;
  httpMethod: string;
  parameters: Array<{
    name: string;
    type: string;
    value: string;
  }>;
  requestBody?: {
    content: Record<string, any>;
  };
  sessionId: string;
  sessionAttributes: Record<string, string>;
  promptSessionAttributes: Record<string, string>;
}

/**
 * MCP Gateway Lambda
 * 
 * This Lambda acts as a bridge between Bedrock Agents and MCP (Model Context Protocol) servers.
 * 
 * Flow:
 * 1. Bedrock Agent invokes this Lambda with tool parameters
 * 2. Lambda retrieves MCP server config from S3
 * 3. Lambda forwards request to MCP server
 * 4. Lambda returns MCP response to Bedrock Agent
 */
export const handler = async (event: BedrockEvent): Promise<any> => {
  console.log('MCP Gateway Event:', JSON.stringify(event, null, 2));

  try {
    const { agent, actionGroup, apiPath, parameters, httpMethod } = event;

    // Get MCP configuration from S3
    const mcpConfig = await getMCPConfig(agent.id, actionGroup);
    
    if (!mcpConfig) {
      throw new Error(`MCP configuration not found for agent ${agent.id}, action group ${actionGroup}`);
    }

    // Get authentication token if configured
    let authToken: string | undefined;
    if (mcpConfig.secretRef) {
      authToken = await getSecret(mcpConfig.secretRef);
    }

    // Convert Bedrock parameters to object
    const params: Record<string, any> = {};
    for (const param of parameters || []) {
      params[param.name] = param.value;
    }

    // Prepare MCP request
    const mcpRequest = {
      method: httpMethod || 'POST',
      tool: apiPath.replace(/^\//, ''), // Remove leading slash
      parameters: params,
      sessionId: event.sessionId,
    };

    console.log('Calling MCP Server:', {
      url: mcpConfig.serverUrl,
      request: mcpRequest,
    });

    // Call MCP Server
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Handle authentication based on config
    if (authToken) {
      const authType = mcpConfig.authType || 'bearer'; // Default to bearer
      
      switch (authType) {
        case 'header':
          // Custom header (e.g., CONTEXT7_API_KEY, X-API-Key, etc.)
          const headerName = mcpConfig.authHeaderName || 'X-API-Key';
          headers[headerName] = authToken;
          break;
        
        case 'bearer':
          // Standard OAuth/Bearer token
          headers['Authorization'] = `Bearer ${authToken}`;
          break;
        
        case 'none':
          // No authentication needed
          break;
      }
    }

    const response = await fetch(mcpConfig.serverUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(mcpRequest),
    });

    if (!response.ok) {
      throw new Error(`MCP Server error: ${response.status} ${response.statusText}`);
    }

    const mcpResponse = await response.json();
    console.log('MCP Server Response:', mcpResponse);

    // Return response in Bedrock Agent format
    return {
      messageVersion: '1.0',
      response: {
        actionGroup: actionGroup,
        apiPath: apiPath,
        httpMethod: httpMethod,
        httpStatusCode: 200,
        responseBody: {
          'application/json': {
            body: JSON.stringify(mcpResponse),
          },
        },
      },
    };
  } catch (error: any) {
    console.error('MCP Gateway Error:', error);

    // Return error in Bedrock Agent format
    return {
      messageVersion: '1.0',
      response: {
        actionGroup: event.actionGroup,
        apiPath: event.apiPath,
        httpMethod: event.httpMethod,
        httpStatusCode: 500,
        responseBody: {
          'application/json': {
            body: JSON.stringify({
              error: error.message || 'Internal MCP Gateway error',
              details: error.stack,
            }),
          },
        },
      },
    };
  }
};

/**
 * Retrieve MCP configuration from S3
 */
async function getMCPConfig(agentId: string, actionGroupName: string): Promise<MCPConfig | null> {
  try {
    const bucket = process.env.S3_BUCKET_NAME;
    if (!bucket) {
      throw new Error('S3_BUCKET_NAME environment variable not set');
    }

    // Try to get config with exact action group name
    const key = `gateway/mcp/${agentId}/${actionGroupName}/config.json`;

    console.log('Fetching MCP config from S3:', { bucket, key });

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    const response = await s3Client.send(command);
    const configData = await response.Body?.transformToString();

    if (!configData) {
      throw new Error('Empty config file');
    }

    return JSON.parse(configData);
  } catch (error: any) {
    console.error('Error fetching MCP config:', error);
    
    // If config not found, return null
    if (error.name === 'NoSuchKey' || error.Code === 'NoSuchKey') {
      return null;
    }
    
    throw error;
  }
}

/**
 * Retrieve secret from AWS Secrets Manager
 */
async function getSecret(secretArn: string): Promise<string> {
  try {
    console.log('Fetching secret:', secretArn);

    const command = new GetSecretValueCommand({
      SecretId: secretArn,
    });

    const response = await secretsClient.send(command);
    
    if (response.SecretString) {
      // Try to parse as JSON first
      try {
        const secretObj = JSON.parse(response.SecretString);
        return secretObj.token || secretObj.apiKey || secretObj.password || response.SecretString;
      } catch {
        // If not JSON, return as-is
        return response.SecretString;
      }
    }

    throw new Error('Secret not found or empty');
  } catch (error: any) {
    console.error('Error fetching secret:', error);
    throw new Error(`Failed to retrieve secret: ${error.message}`);
  }
}

