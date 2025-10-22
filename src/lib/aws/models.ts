import { BedrockClient, ListFoundationModelsCommand } from '@aws-sdk/client-bedrock';

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  inputModalities: string[];
  outputModalities: string[];
}

export async function listAvailableModels(region: string): Promise<ModelInfo[]> {
  const client = new BedrockClient({ region });
  
  try {
    const command = new ListFoundationModelsCommand({});
    const response = await client.send(command);
    
    const models = (response.modelSummaries ?? [])
      .filter(m => 
        (m.outputModalities ?? []).includes('TEXT') &&
        m.modelId?.includes('anthropic.claude')
      )
      .map(m => {
        let modelId = m.modelId!;
        
        // Convert to inference profile for on-demand throughput support
        // Models with v2:0 need the us. prefix for cross-region inference
        if (modelId.includes('-v2:0')) {
          modelId = `us.${modelId}`;
        }
        
        return {
          id: modelId,
          name: m.modelName ?? m.modelId!,
          provider: m.providerName ?? 'Unknown',
          inputModalities: m.inputModalities ?? [],
          outputModalities: m.outputModalities ?? [],
        };
      });
    
    return models;
  } catch (error) {
    console.error('Error listing models:', error);
    throw new Error('Failed to list available models');
  }
}
