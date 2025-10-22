/**
 * Fix FBXYOQEGAY agent completely
 */

const { BedrockAgentClient, UpdateAgentCommand, GetAgentCommand, ListAgentAliasesCommand, UpdateAgentAliasCommand } = require('@aws-sdk/client-bedrock-agent');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');
const { marshall } = require('@aws-sdk/util-dynamodb');

async function fixAgent() {
  const agentId = 'FBXYOQEGAY';
  const region = process.env.AWS_REGION || 'us-east-1';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN;

  const bedrockClient = new BedrockAgentClient({ region });
  const dynamoClient = new DynamoDBClient({ region });

  console.log('\n=== Fixing FBXYOQEGAY ===\n');

  const instructions = `You are a helpful assistant that manages Notion tasks. You can:
- List tasks with optional status filtering
- Create new tasks with title, status, priority, due date, and description
- Update task status
- Get high priority tasks that are not done
- Get overdue tasks

Always provide clear and helpful responses to task management requests.`;

  // 1. Update agent with instructions
  console.log('1. Adding instructions to agent...');
  const { agent } = await bedrockClient.send(new GetAgentCommand({ agentId }));
  
  await bedrockClient.send(
    new UpdateAgentCommand({
      agentId,
      agentName: agent.agentName,
      instruction: instructions,
      foundationModel: 'us.anthropic.claude-3-5-sonnet-20241022-v2:0',
      agentResourceRoleArn: roleArn,
      description: agent.description,
    })
  );
  console.log('✓ Instructions added');

  // 2. Get aliases
  console.log('\n2. Checking aliases...');
  const { agentAliasSummaries } = await bedrockClient.send(
    new ListAgentAliasesCommand({ agentId })
  );

  // Find the TestAlias that points to DRAFT
  const testAlias = agentAliasSummaries?.find(a => a.agentAliasName === 'AgentTestAlias');
  const testAliasId = testAlias?.agentAliasId || 'TSTALIASID';
  
  console.log(`   Using alias: ${testAliasId} (points to DRAFT)`);

  // 3. Update DynamoDB with correct aliasId and instructions
  console.log('\n3. Updating DynamoDB...');
  await dynamoClient.send(
    new UpdateItemCommand({
      TableName: 'bedrockkit-agents',
      Key: marshall({
        tenant_id: 'default',
        agent_id: agentId
      }),
      UpdateExpression: 'SET aliasId = :alias, instructions = :instr',
      ExpressionAttributeValues: marshall({
        ':alias': testAliasId,
        ':instr': instructions
      })
    })
  );
  console.log('✓ DynamoDB updated');

  console.log('\n✓✓✓ AGENT FIXED! ✓✓✓');
  console.log('\nNow go to: http://localhost:3000/dashboard/agents/FBXYOQEGAY/chat');
  console.log('And ask: "Lista todas las tareas"\n');
}

fixAgent().catch(console.error);
