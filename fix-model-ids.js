/**
 * Update agents to use correct model IDs with us. prefix
 */

const { DynamoDBClient, ScanCommand, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');
const { unmarshall, marshall } = require('@aws-sdk/util-dynamodb');
const { BedrockAgentClient, UpdateAgentCommand, GetAgentCommand } = require('@aws-sdk/client-bedrock-agent');

async function fixModelIds() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.AGENTS_TABLE_NAME || 'bedrockkit-agents';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN;

  const dynamoClient = new DynamoDBClient({ region });
  const bedrockClient = new BedrockAgentClient({ region });

  console.log('\n=== Fixing Model IDs ===\n');

  // Scan DynamoDB for agents
  const { Items } = await dynamoClient.send(new ScanCommand({ TableName: tableName }));

  if (!Items || Items.length === 0) {
    console.log('No agents found');
    return;
  }

  for (const item of Items) {
    const agent = unmarshall(item);
    const agentId = agent.agent_id;
    const oldModelId = agent.modelId;

    if (!oldModelId) continue;

    // Check if needs fixing (v2:0 without us. prefix)
    if (oldModelId.includes('-v2:0') && !oldModelId.startsWith('us.')) {
      const newModelId = `us.${oldModelId}`;
      
      console.log(`\nAgent: ${agent.name} (${agentId})`);
      console.log(`  Old: ${oldModelId}`);
      console.log(`  New: ${newModelId}`);

      // Update in AWS Bedrock
      try {
        const awsAgent = await bedrockClient.send(new GetAgentCommand({ agentId }));
        
        await bedrockClient.send(
          new UpdateAgentCommand({
            agentId,
            agentName: awsAgent.agent.agentName,
            instruction: awsAgent.agent.instruction,
            foundationModel: newModelId,
            agentResourceRoleArn: roleArn,
            description: awsAgent.agent.description,
          })
        );
        console.log('  ✓ Updated in AWS Bedrock');
      } catch (error) {
        console.log(`  ✗ AWS Bedrock update failed: ${error.message}`);
      }

      // Update in DynamoDB
      try {
        await dynamoClient.send(
          new UpdateItemCommand({
            TableName: tableName,
            Key: marshall({
              tenant_id: agent.tenant_id,
              agent_id: agentId
            }),
            UpdateExpression: 'SET modelId = :mid',
            ExpressionAttributeValues: marshall({
              ':mid': newModelId
            })
          })
        );
        console.log('  ✓ Updated in DynamoDB');
      } catch (error) {
        console.log(`  ✗ DynamoDB update failed: ${error.message}`);
      }
    }
  }

  console.log('\n✓ Done! Restart your dev server.\n');
}

fixModelIds().catch(console.error);
