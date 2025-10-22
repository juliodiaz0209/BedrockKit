/**
 * Create a fresh agent with all configurations
 */

const { BedrockAgentClient, CreateAgentCommand, CreateAgentActionGroupCommand, PrepareAgentCommand, CreateAgentAliasCommand } = require('@aws-sdk/client-bedrock-agent');
const { LambdaClient, AddPermissionCommand } = require('@aws-sdk/client-lambda');
const fs = require('fs');

async function createAgent() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN;
  const accountId = process.env.AWS_ACCOUNT_ID || '211022366520';

  if (!roleArn) {
    console.error('Please set BEDROCK_AGENT_ROLE_ARN environment variable');
    process.exit(1);
  }

  const bedrockClient = new BedrockAgentClient({ region });
  const lambdaClient = new LambdaClient({ region });

  console.log('\n=== Creating New Notion Agent ===\n');

  const instructions = `You are a helpful assistant that manages Notion tasks. You can:
- List tasks with optional status filtering
- Create new tasks with title, status, priority, due date, and description
- Update task status
- Get high priority tasks that are not done
- Get overdue tasks

Always provide clear and helpful responses to task management requests.`;

  // Step 1: Create agent
  console.log('1. Creating agent...');
  const createResponse = await bedrockClient.send(
    new CreateAgentCommand({
      agentName: 'Notion-Agent-Fresh',
      instruction: instructions,
      foundationModel: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
      agentResourceRoleArn: roleArn,
      description: 'Fresh Notion task manager agent',
      idleSessionTTLInSeconds: 600,
    })
  );

  const agentId = createResponse.agent.agentId;
  console.log(`✓ Agent created: ${agentId}`);

  // Wait for agent to be ready
  console.log('2. Waiting for agent to be ready...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Step 2: Grant Lambda permission
  console.log('3. Granting Lambda invoke permission...');
  const functionName = 'bedrockkit-notion-task-manager';
  const statementId = `bedrock-agent-${agentId}`;

  try {
    await lambdaClient.send(
      new AddPermissionCommand({
        FunctionName: functionName,
        StatementId: statementId,
        Action: 'lambda:InvokeFunction',
        Principal: 'bedrock.amazonaws.com',
        SourceArn: `arn:aws:bedrock:${region}:${accountId}:agent/${agentId}`,
      })
    );
    console.log('✓ Lambda permission granted');
  } catch (error) {
    if (error.name === 'ResourceConflictException') {
      console.log('✓ Lambda permission already exists');
    } else {
      throw error;
    }
  }

  // Step 3: Load function schema
  console.log('4. Loading function schema...');
  let functionSchema;
  try {
    const schemaContent = fs.readFileSync('file.txt', 'utf8');
    functionSchema = JSON.parse(schemaContent);
    console.log(`✓ Loaded schema with ${functionSchema.functions.length} functions`);
  } catch (error) {
    console.error('Failed to load function schema:', error.message);
    process.exit(1);
  }

  // Step 4: Create action group
  console.log('5. Creating action group...');
  await bedrockClient.send(
    new CreateAgentActionGroupCommand({
      agentId,
      agentVersion: 'DRAFT',
      actionGroupName: 'Notion-Task-Manager',
      description: 'Manage Notion tasks: list, create, update status, get high priority and overdue tasks',
      actionGroupExecutor: {
        lambda: `arn:aws:lambda:${region}:${accountId}:function:${functionName}`,
      },
      functionSchema: functionSchema,
      actionGroupState: 'ENABLED',
    })
  );
  console.log('✓ Action group created');

  // Step 5: Prepare agent
  console.log('6. Preparing agent...');
  await bedrockClient.send(
    new PrepareAgentCommand({
      agentId,
    })
  );
  console.log('✓ Prepare command sent');

  // Wait for preparation
  console.log('7. Waiting for preparation to complete...');
  let attempts = 0;
  while (attempts < 30) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const { agent } = await bedrockClient.send(
      new GetAgentCommand({ agentId })
    );
    
    console.log(`   Status: ${agent.agentStatus}`);
    
    if (agent.agentStatus === 'PREPARED') {
      console.log('✓ Agent prepared successfully');
      break;
    } else if (agent.agentStatus === 'FAILED') {
      console.error('✗ Agent preparation failed');
      process.exit(1);
    }
    attempts++;
  }

  // Step 6: Create alias
  console.log('8. Creating alias...');
  const aliasResponse = await bedrockClient.send(
    new CreateAgentAliasCommand({
      agentId,
      agentAliasName: 'prod',
    })
  );
  console.log(`✓ Alias created: ${aliasResponse.agentAlias.agentAliasId}`);

  console.log('\n✓✓✓ SUCCESS! ✓✓✓');
  console.log(`\nAgent ID: ${agentId}`);
  console.log(`Alias ID: ${aliasResponse.agentAlias.agentAliasId}`);
  console.log('\nNow restart your dev server and this agent should be visible in the UI.\n');
}

const { GetAgentCommand } = require('@aws-sdk/client-bedrock-agent');
createAgent().catch(console.error);
