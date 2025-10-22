/**
 * Fix agent by updating with proper instructions
 */

const { BedrockAgentClient, UpdateAgentCommand, GetAgentCommand } = require('@aws-sdk/client-bedrock-agent');

async function fixAgent() {
  const agentId = process.argv[2] || 'AVJEWLMQDY';
  const region = process.env.AWS_REGION || 'us-east-1';
  const roleArn = process.env.BEDROCK_AGENT_ROLE_ARN;

  if (!roleArn) {
    console.error('Please set BEDROCK_AGENT_ROLE_ARN environment variable');
    process.exit(1);
  }

  const client = new BedrockAgentClient({ region });

  console.log(`\n=== Fixing Agent ${agentId} ===\n`);

  // Get current agent
  const agent = await client.send(new GetAgentCommand({ agentId }));
  console.log('Current state:');
  console.log('  Name:', agent.agent.agentName);
  console.log('  Instruction length:', agent.agent.instruction?.length || 0);
  console.log('  Foundation Model:', agent.agent.foundationModel);

  // Default instruction if you want to provide one
  const defaultInstruction = `You are a helpful assistant that manages Notion tasks. You can:
- List tasks with optional status filtering
- Create new tasks with title, status, priority, due date, and description
- Update task status
- Get high priority tasks that are not done
- Get overdue tasks

Always provide clear and helpful responses to task management requests.`;

  const instruction = process.argv[3] || defaultInstruction;

  console.log('\nUpdating with instruction length:', instruction.length);

  // Update agent with all required fields
  const updateCommand = new UpdateAgentCommand({
    agentId,
    agentName: agent.agent.agentName,
    instruction: instruction,
    foundationModel: agent.agent.foundationModel,
    agentResourceRoleArn: roleArn,
    description: agent.agent.description || 'Bedrock agent for Notion task management',
  });

  await client.send(updateCommand);
  console.log('✓ Agent updated successfully');

  // Verify
  const updated = await client.send(new GetAgentCommand({ agentId }));
  console.log('\nVerification:');
  console.log('  Instruction length:', updated.agent.instruction?.length || 0);
  console.log('  Has instruction:', !!updated.agent.instruction);
  
  console.log('\n✓ Done! Now restart your dev server to pick up the code changes.\n');
}

fixAgent().catch(console.error);
