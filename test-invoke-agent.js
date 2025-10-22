/**
 * Test agent invocation directly
 */

const { BedrockAgentRuntimeClient, InvokeAgentCommand } = require('@aws-sdk/client-bedrock-agent-runtime');

async function testInvoke() {
  const agentId = 'FBXYOQEGAY';
  const agentAliasId = 'TSTALIASID';
  
  const client = new BedrockAgentRuntimeClient({ region: 'us-east-1' });
  
  console.log('\n=== Testing Agent Invocation ===\n');
  console.log('Agent ID:', agentId);
  console.log('Alias ID:', agentAliasId);
  console.log('Region: us-east-1');
  
  try {
    const response = await client.send(
      new InvokeAgentCommand({
        agentId,
        agentAliasId,
        sessionId: 'test-session-' + Date.now(),
        inputText: 'Hola',
        enableTrace: false,
      })
    );
    
    console.log('\n✓ SUCCESS! Agent invoked successfully');
    console.log('Response:', response);
    
  } catch (error) {
    console.log('\n✗ FAILED');
    console.log('Error name:', error.name);
    console.log('Error message:', error.message);
    console.log('\nFull error:', JSON.stringify(error, null, 2));
  }
}

testInvoke();
