/**
 * Update prod alias to point to DRAFT
 */

const { BedrockAgentClient, UpdateAgentAliasCommand, GetAgentAliasCommand } = require('@aws-sdk/client-bedrock-agent');

async function updateAlias() {
  const agentId = 'TK7U2XEBFB';
  const aliasId = '6BYMX1DMBF';
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log('\n=== Updating Alias ===\n');

  console.log('Updating prod alias to point to DRAFT...');
  
  await client.send(
    new UpdateAgentAliasCommand({
      agentId,
      agentAliasId: aliasId,
      agentAliasName: 'prod',
      routingConfiguration: [
        {
          agentVersion: 'DRAFT'
        }
      ]
    })
  );

  // Verify
  const { agentAlias } = await client.send(
    new GetAgentAliasCommand({ agentId, agentAliasId: aliasId })
  );

  console.log('\n✓ Alias updated');
  console.log('  Routing:', JSON.stringify(agentAlias.routingConfiguration));
  console.log('\nNow the chat should use the correct model ID (us. prefix).\n');
}

updateAlias().catch(console.error);
