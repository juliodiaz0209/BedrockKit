/**
 * List all agent versions
 */

const { BedrockAgentClient, ListAgentVersionsCommand, GetAgentVersionCommand } = require('@aws-sdk/client-bedrock-agent');

async function listVersions() {
  const agentId = 'FBXYOQEGAY';
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log('\n=== Agent Versions ===\n');

  const { agentVersionSummaries } = await client.send(
    new ListAgentVersionsCommand({ agentId })
  );

  if (!agentVersionSummaries || agentVersionSummaries.length === 0) {
    console.log('No versions found (only DRAFT exists)');
  } else {
    for (const v of agentVersionSummaries) {
      console.log(`Version ${v.agentVersion}:`);
      console.log(`  Status: ${v.agentStatus}`);
      console.log(`  Created: ${v.createdAt}`);
      
      // Get detailed version info
      try {
        const { agentVersion } = await client.send(
          new GetAgentVersionCommand({
            agentId,
            agentVersion: v.agentVersion
          })
        );
        console.log(`  Model: ${agentVersion.foundationModel}`);
        console.log(`  Has Instructions: ${!!agentVersion.instruction}`);
      } catch (err) {
        console.log(`  Error getting details: ${err.message}`);
      }
      console.log('');
    }
  }
}

listVersions().catch(console.error);
