/**
 * Complete agent fix: add action group with Lambda tool
 */

const { BedrockAgentClient, CreateAgentActionGroupCommand } = require('@aws-sdk/client-bedrock-agent');
const fs = require('fs');

async function fixAgent() {
  const agentId = process.argv[2] || 'AVJEWLMQDY';
  const region = process.env.AWS_REGION || 'us-east-1';

  const client = new BedrockAgentClient({ region });

  console.log(`\n=== Adding Action Group to Agent ${agentId} ===\n`);

  // Read function schema from file.txt
  let functionSchema;
  try {
    const schemaContent = fs.readFileSync('file.txt', 'utf8');
    functionSchema = JSON.parse(schemaContent);
    console.log('✓ Loaded function schema with', functionSchema.functions.length, 'functions');
  } catch (error) {
    console.error('Failed to load function schema from file.txt:', error.message);
    process.exit(1);
  }

  // Create action group
  try {
    await client.send(
      new CreateAgentActionGroupCommand({
        agentId,
        agentVersion: 'DRAFT',
        actionGroupName: 'Notion-Task-Manager',
        description: 'Manage Notion tasks: list, create, update status, get high priority and overdue tasks',
        actionGroupExecutor: {
          lambda: 'arn:aws:lambda:us-east-1:211022366520:function:bedrockkit-notion-task-manager',
        },
        functionSchema: functionSchema,
        actionGroupState: 'ENABLED',
      })
    );
    console.log('✓ Action group created successfully');
  } catch (error) {
    if (error.name === 'ConflictException') {
      console.log('✓ Action group already exists');
    } else {
      console.error('Failed to create action group:', error.message);
      process.exit(1);
    }
  }

  console.log('\n✓ Agent is ready! Now you need to:');
  console.log('  1. Restart your dev server (Ctrl+C and run npm run dev again)');
  console.log('  2. Try saving the agent from the UI\n');
}

fixAgent().catch(console.error);
