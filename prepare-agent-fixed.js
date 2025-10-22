/**
 * Prepare agent to create new version with correct model ID
 */

const { BedrockAgentClient, PrepareAgentCommand, GetAgentCommand, UpdateAgentAliasCommand } = require('@aws-sdk/client-bedrock-agent');

async function prepareAgent() {
  const agentId = 'TK7U2XEBFB';
  const aliasId = '6BYMX1DMBF'; // prod alias
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log('\n=== Preparing Agent ===\n');

  // Prepare agent (creates new version from DRAFT)
  console.log('1. Preparing agent to create new version...');
  await client.send(new PrepareAgentCommand({ agentId }));

  // Wait for preparation
  console.log('2. Waiting for preparation...');
  let attempts = 0;
  while (attempts < 30) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const { agent } = await client.send(new GetAgentCommand({ agentId }));
    
    console.log(`   Status: ${agent.agentStatus}`);
    
    if (agent.agentStatus === 'PREPARED') {
      console.log('✓ Agent prepared');
      break;
    } else if (agent.agentStatus === 'FAILED') {
      console.error('✗ Preparation failed');
      process.exit(1);
    }
    attempts++;
  }

  // Update alias to point to latest version
  console.log('\n3. Updating prod alias to latest version...');
  await client.send(
    new UpdateAgentAliasCommand({
      agentId,
      agentAliasId: aliasId,
      agentAliasName: 'prod',
      routingConfiguration: [
        {
          agentVersion: 'DRAFT' // Point to DRAFT which always has latest changes
        }
      ]
    })
  );
  console.log('✓ Alias updated');

  console.log('\n✓✓✓ DONE! ✓✓✓');
  console.log('\nNow the chat should work with the correct model ID.\n');
}

prepareAgent().catch(console.error);
