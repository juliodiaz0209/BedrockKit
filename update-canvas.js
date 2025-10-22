/**
 * Update agent with proper canvas nodes
 */

const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');
const { marshall } = require('@aws-sdk/util-dynamodb');

async function updateCanvas() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.AGENTS_TABLE_NAME || 'bedrockkit-agents';
  
  const client = new DynamoDBClient({ region });

  const canvas = {
    nodes: [
      {
        id: 'agent-1',
        type: 'agent',
        position: { x: 400, y: 200 },
        data: {
          name: 'Notion Agent Fresh',
          instructions: `You are a helpful assistant that manages Notion tasks. You can:
- List tasks with optional status filtering
- Create new tasks with title, status, priority, due date, and description
- Update task status
- Get high priority tasks that are not done
- Get overdue tasks

Always provide clear and helpful responses to task management requests.`,
          modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
        }
      },
      {
        id: 'tool-1',
        type: 'tool',
        position: { x: 100, y: 200 },
        data: {
          name: 'Notion Task Manager',
          description: 'Manage Notion tasks: list, create, update status, get high priority and overdue tasks',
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
        }
      }
    ],
    edges: [
      {
        id: 'edge-1',
        source: 'tool-1',
        target: 'agent-1',
        type: 'default'
      }
    ]
  };

  console.log('\n=== Updating Canvas ===\n');

  try {
    await client.send(
      new UpdateItemCommand({
        TableName: tableName,
        Key: marshall({
          tenant_id: 'default',
          agent_id: 'FBXYOQEGAY'
        }),
        UpdateExpression: 'SET canvas = :canvas, updatedAt = :updated',
        ExpressionAttributeValues: marshall({
          ':canvas': JSON.stringify(canvas),
          ':updated': new Date().toISOString()
        })
      })
    );

    console.log('✓ Canvas updated successfully');
    console.log('\nRefresh the page to see the nodes:\n');
    console.log('- Agent node: "Notion Agent Fresh"');
    console.log('- Lambda Tool node: "Notion Task Manager" (connected)');
    console.log('\nNow you can save changes without errors.\n');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

updateCanvas();
