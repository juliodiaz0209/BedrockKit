import {
  BedrockAgentRuntimeClient,
  InvokeAgentCommand,
  InvokeAgentCommandOutput,
} from '@aws-sdk/client-bedrock-agent-runtime';

export interface InvokeAgentParams {
  agentId: string;
  agentAliasId: string;
  sessionId: string;
  inputText: string;
}

export interface AgentResponse {
  text?: string;
  trace?: any;
  type: 'chunk' | 'trace' | 'complete';
}

export class AgentRuntime {
  private client: BedrockAgentRuntimeClient;

  constructor(region: string) {
    // Explicit credentials for Next.js environment
    this.client = new BedrockAgentRuntimeClient({ 
      region,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      }
    });
  }

  async *invokeAgentStream(params: InvokeAgentParams): AsyncGenerator<AgentResponse> {
    const command = new InvokeAgentCommand({
      agentId: params.agentId,
      agentAliasId: params.agentAliasId,
      sessionId: params.sessionId,
      inputText: params.inputText,
      enableTrace: true,
    });

    try {
      const response = await this.client.send(command);

      if (!response.completion) {
        throw new Error('No completion stream received');
      }

      for await (const event of response.completion) {
        if (event.chunk) {
          const text = new TextDecoder().decode(event.chunk.bytes);
          yield {
            type: 'chunk',
            text,
          };
        }

        if (event.trace) {
          yield {
            type: 'trace',
            trace: event.trace,
          };
        }
      }

      yield {
        type: 'complete',
      };
    } catch (error) {
      console.error('Error invoking agent:', error);
      throw error;
    }
  }

  async invokeAgent(params: InvokeAgentParams): Promise<string> {
    let fullResponse = '';

    for await (const response of this.invokeAgentStream(params)) {
      if (response.type === 'chunk' && response.text) {
        fullResponse += response.text;
      }
    }

    return fullResponse;
  }

}

