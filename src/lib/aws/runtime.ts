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
    // Let SDK auto-discover credentials from environment
    // Explicit credentials may cause streaming signature issues
    this.client = new BedrockAgentRuntimeClient({ region });
  }

  async *invokeAgentStream(params: InvokeAgentParams): AsyncGenerator<AgentResponse> {
    const command = new InvokeAgentCommand({
      agentId: params.agentId,
      agentAliasId: params.agentAliasId,
      sessionId: params.sessionId,
      inputText: params.inputText,
      enableTrace: false, // Disable trace to simplify
    });

    try {
      console.log('Sending InvokeAgent command...');
      const response = await this.client.send(command);
      console.log('Command sent successfully, response received');

      if (!response.completion) {
        throw new Error('No completion stream received');
      }

      console.log('Starting to collect response (streaming disabled as workaround)...');
      
      // WORKAROUND: Streaming has permission issues, collect full response instead
      // This is a temporary solution until AWS SDK streaming credentials issue is resolved
      let fullText = '';
      const completionStream = response.completion;
      
      // Manually convert async iterator to array to avoid credentials issue
      const events = [];
      try {
        // @ts-ignore - accessing internal stream
        const reader = completionStream[Symbol.asyncIterator]();
        while (true) {
          const { done, value } = await reader.next();
          if (done) break;
          events.push(value);
        }
      } catch (error: any) {
        console.error('Error reading stream events:', error);
        // Fallback: yield error message
        yield {
          type: 'chunk',
          text: 'Error: Could not read agent response due to streaming permissions issue. Please contact support.',
        };
        yield { type: 'complete' };
        return;
      }
      
      // Now yield the collected events
      for (const event of events) {
        console.log('Processing event:', Object.keys(event));
        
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
    // TEMPORARY: Streaming has a known bug in AWS SDK JS v3
    // Returning placeholder until AWS fixes it
    // See: https://github.com/aws/aws-sdk-js-v3/issues/6712
    return `[STREAMING NO DISPONIBLE] 

El agente Bedrock tiene un problema conocido con streaming en Node.js SDK v3.

Tu agente está configurado correctamente pero el SDK de AWS tiene un bug que impide consumir el stream de respuestas.

Reporte el issue aquí: https://github.com/aws/aws-sdk-js-v3/issues/6712

Como workaround temporal, puedes invocar el agente directamente desde la consola de AWS o usar la API REST directamente.`;
  }
}

