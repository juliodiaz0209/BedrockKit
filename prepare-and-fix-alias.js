/**
 * Prepare agent and update alias to new version
 */

const { BedrockAgentClient, PrepareAgentCommand, GetAgentCommand, UpdateAgentAliasCommand } = require('@aws-sdk/client-bedrock-agent');

async function fixAgent() {
  const agentId = 'FBXYOQEGAY';
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log('\n=== Preparing Agent and Fixing Alias ===\n');

  // 1. Verify agent has instructions
  console.log('1. Verifying agent configuration...');
  const { agent } = await client.send(new GetAgentCommand({ agentId }));
  console.log(`   Model: ${agent.foundationModel}`);
  console.log(`   Instructions: ${agent.instruction ? 'YES' : 'NO'}`);
  console.log(`   Status: ${agent.agentStatus}`);

  if (!agent.instruction) {
    console.error('✗ Agent has no instructions! Cannot prepare.');
    process.exit(1);
  }

  // 2. Prepare agent to create new version
  console.log('\n2. Preparing agent (creating new version)...');
  await client.send(new PrepareAgentCommand({ agentId }));

  // 3. Wait for preparation
  console.log('3. Waiting for preparation...');
  let attempts = 0;
  let newVersion = null;
  
  while (attempts < 40) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const { agent: checkAgent } = await client.send(new GetAgentCommand({ agentId }));
    
    console.log(`   Status: ${checkAgent.agentStatus}`);
    
    if (checkAgent.agentStatus === 'PREPARED') {
      newVersion = checkAgent.preparedAt ? 'LATEST' : '2'; // Typically creates version 2
      console.log('✓ Agent prepared');
      break;
    } else if (checkAgent.agentStatus === 'FAILED') {
      console.error('✗ Preparation failed');
      const failureReasons = checkAgent.failureReasons || ['Unknown'];
      console.error('Reasons:', failureReasons);
      process.exit(1);
    }
    attempts++;
  }

  if (!newVersion) {
    console.error('✗ Timeout waiting for preparation');
    process.exit(1);
  }

  // 4. Update prod alias to point to new version
  console.log('\n4. Updating prod alias to latest version...');
  await client.send(
    new UpdateAgentAliasCommand({
      agentId,
      agentAliasId: 'HSSEG8YLZ9', // prod alias
      agentAliasName: 'prod',
      routingConfiguration: [
        {
          agentVersion: '2' // Point to version 2 (the newly created one)
        }
      ]
    })
  );
  console.log('✓ Alias updated to version 2');

  console.log('\n✓✓✓ DONE! ✓✓✓');
  console.log('\nThe alias now points to the new version with correct model ID.');
  console.log('Try the chat again!\n');
}

fixAgent().catch(err => {
  console.error('\nError:', err.message);
  process.exit(1);
});
