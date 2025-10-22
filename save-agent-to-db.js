/**
 * Save agent to DynamoDB so it appears in UI
 */

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { BedrockAgentClient, GetAgentCommand, ListAgentActionGroupsCommand } = require('@aws-sdk/client-bedrock-agent');

async function saveAgent() {
  const agentId = 'FBXYOQEGAY';
  const aliasId = 'HSSEG8YLZ9';
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.AGENTS_TABLE_NAME || 'bedrockkit-agents';

  const bedrockClient = new BedrockAgentClient({ region });
  const dynamoClient = new DynamoDBClient({ region });
  const docClient = DynamoDBDocumentClient.from(dynamoClient);

  console.log('\n=== Saving Agent to Database ===\n');

  // Get agent from AWS
  console.log('1. Fetching agent from AWS...');
  const { agent } = await bedrockClient.send(new GetAgentCommand({ agentId }));
  console.log(`✓ Agent found: ${agent.agentName} (${agent.agentStatus})`);

  // Get action groups
  console.log('2. Fetching action groups...');
  const { actionGroupSummaries } = await bedrockClient.send(
    new ListAgentActionGroupsCommand({ agentId, agentVersion: 'DRAFT' })
  );
  
  const tools = actionGroupSummaries?.map(ag => ({
    name: ag.actionGroupName,
    description: ag.description || '',
    type: 'LAMBDA',
    lambdaArn: 'arn:aws:lambda:us-east-1:211022366520:function:bedrockkit-notion-task-manager',
    functionSchema: {
      "functions": [
        {
          "name": "listTasks",
          "description": "List Notion tasks, optionally filtering by status.",
          "parameters": {
            "status": {
              "description": "Filter by status (Todo, In Progress, Done).",
              "type": "string"
            }
          }
        },
        {
          "name": "createTask",
          "description": "Create a task in the Project Tasks database.",
          "parameters": {
            "name": { "description": "Task title (Name column).", "type": "string", "required": true },
            "status": { "description": "Todo, In Progress or Done.", "type": "string" },
            "priority": { "description": "High, Medium or Low.", "type": "string" },
            "dueDate": { "description": "ISO date for Due Date column (YYYY-MM-DD).", "type": "string" },
            "description": { "description": "Description text.", "type": "string" }
          }
        },
        {
          "name": "updateTaskStatus",
          "description": "Update the Status select of an existing task.",
          "parameters": {
            "taskId": { "description": "Notion page ID.", "type": "string", "required": true },
            "status": { "description": "Todo, In Progress or Done.", "type": "string", "required": true }
          }
        },
        {
          "name": "getHighPriorityTasks",
          "description": "Return tasks with Priority High and not Done.",
          "parameters": {}
        },
        {
          "name": "getOverdueTasks",
          "description": "Return tasks where Due Date is before today and Status is not Done.",
          "parameters": {}
        }
      ]
    }
  })) || [];

  console.log(`✓ Found ${tools.length} action groups`);

  // Save to DynamoDB
  console.log('3. Saving to DynamoDB...');
  const now = new Date().toISOString();
  
  await docClient.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        tenant_id: 'default',
        agent_id: agentId,
        agentId: agentId,
        aliasId: aliasId,
        name: agent.agentName,
        description: agent.description || 'Notion task manager agent',
        instructions: agent.instruction,
        modelId: agent.foundationModel,
        status: agent.agentStatus,
        tools: tools,
        canvas: { nodes: [], edges: [] },
        createdAt: now,
        updatedAt: now,
      },
    })
  );

  console.log('✓ Agent saved to database');
  console.log(`\n✓✓✓ DONE! ✓✓✓`);
  console.log(`\nAgent "${agent.agentName}" should now appear in your UI.`);
  console.log('Refresh the page to see it.\n');
}

saveAgent().catch(console.error);
