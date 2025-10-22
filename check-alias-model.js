/**
 * Check agent alias configuration
 */

const { BedrockAgentClient, GetAgentCommand, GetAgentAliasCommand, ListAgentAliasesCommand } = require('@aws-sdk/client-bedrock-agent');

async function checkAlias() {
  const agentId = 'TK7U2XEBFB';
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log('\n=== Checking Agent and Alias ===\n');

  // Get agent
  const { agent } = await client.send(new GetAgentCommand({ agentId }));
  console.log('Agent:');
  console.log('  Name:', agent.agentName);
  console.log('  Status:', agent.agentStatus);
  console.log('  Model ID:', agent.foundationModel);

  // List aliases
  const { agentAliasSummaries } = await client.send(
    new ListAgentAliasesCommand({ agentId })
  );

  console.log('\nAliases:');
  for (const alias of agentAliasSummaries || []) {
    console.log(`\n  - ${alias.agentAliasName} (${alias.agentAliasId})`);
    
    // Get detailed alias info
    const { agentAlias } = await client.send(
      new GetAgentAliasCommand({
        agentId,
        agentAliasId: alias.agentAliasId
      })
    );

    console.log('    Status:', agentAlias.agentAliasStatus);
    console.log('    Routing:', JSON.stringify(agentAlias.routingConfiguration));
  }

  console.log('\n');
}

checkAlias().catch(console.error);
