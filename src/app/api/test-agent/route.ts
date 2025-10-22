import { NextResponse } from 'next/server';
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';

export async function GET() {
  const agentId = 'FBXYOQEGAY';
  const agentAliasId = 'TSTALIASID';
  
  const client = new BedrockAgentRuntimeClient({ 
    region: process.env.AWS_REGION || 'us-east-1',
  });
  
  try {
    const response = await client.send(
      new InvokeAgentCommand({
        agentId,
        agentAliasId,
        sessionId: 'test-' + Date.now(),
        inputText: 'Hola',
        enableTrace: false,
      })
    );
    
    return NextResponse.json({
      success: true,
      message: '✓ Agent invoked successfully!',
      metadata: response.$metadata,
    });
    
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.name,
      message: error.message,
      stack: error.stack,
    }, { status: 500 });
  }
}
