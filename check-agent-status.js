/**
 * Check agent status and action groups
 */

const { BedrockAgentClient, GetAgentCommand, ListAgentActionGroupsCommand, GetAgentActionGroupCommand } = require('@aws-sdk/client-bedrock-agent');
const { LambdaClient, GetPolicyCommand } = require('@aws-sdk/client-lambda');

async function checkAgent() {
  const agentId = process.argv[2] || 'AVJEWLMQDY';
  const region = process.env.AWS_REGION || 'us-east-1';

  const bedrockClient = new BedrockAgentClient({ region });
  const lambdaClient = new LambdaClient({ region });

  console.log(`\n=== Checking Agent ${agentId} ===\n`);

  // Get agent details
  try {
    const agent = await bedrockClient.send(new GetAgentCommand({ agentId }));
    console.log('Agent Status:', agent.agent.agentStatus);
    console.log('Agent Name:', agent.agent.agentName);
    console.log('Instruction length:', agent.agent.instruction?.length || 0);
    console.log('Has instruction:', !!agent.agent.instruction);
    console.log('Foundation Model:', agent.agent.foundationModel);
  } catch (error) {
    console.error('Failed to get agent:', error.message);
  }

  // List action groups
  try {
    const actionGroups = await bedrockClient.send(
      new ListAgentActionGroupsCommand({ agentId, agentVersion: 'DRAFT' })
    );
    
    console.log('\n=== Action Groups ===');
    if (actionGroups.actionGroupSummaries?.length) {
      for (const group of actionGroups.actionGroupSummaries) {
        console.log(`\n- ${group.actionGroupName} (${group.actionGroupId})`);
        console.log(`  State: ${group.actionGroupState}`);
        
        // Get detailed info
        try {
          const detail = await bedrockClient.send(
            new GetAgentActionGroupCommand({ 
              agentId, 
              agentVersion: 'DRAFT',
              actionGroupId: group.actionGroupId 
            })
          );
          const ag = detail.agentActionGroup;
          console.log(`  Lambda ARN: ${ag.actionGroupExecutor?.lambda || 'N/A'}`);
          console.log(`  Has Function Schema: ${!!ag.functionSchema}`);
        } catch (err) {
          console.log(`  Error getting details: ${err.message}`);
        }
      }
    } else {
      console.log('No action groups found');
    }
  } catch (error) {
    console.error('Failed to list action groups:', error.message);
  }

  // Check Lambda permissions
  console.log('\n=== Lambda Permissions ===');
  try {
    const policy = await lambdaClient.send(
      new GetPolicyCommand({ FunctionName: 'bedrockkit-notion-task-manager' })
    );
    const policyDoc = JSON.parse(policy.Policy);
    console.log('Policy Statements:');
    for (const statement of policyDoc.Statement) {
      console.log(`  - ${statement.Sid || 'unnamed'}`);
      console.log(`    Principal: ${JSON.stringify(statement.Principal)}`);
      console.log(`    Action: ${statement.Action}`);
      if (statement.Condition) {
        console.log(`    Condition: ${JSON.stringify(statement.Condition)}`);
      }
    }
  } catch (error) {
    console.error('Failed to get Lambda policy:', error.message);
  }

  console.log('\n');
}

checkAgent();
