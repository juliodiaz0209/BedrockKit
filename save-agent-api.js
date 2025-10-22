/**
 * Save agent using the app's API
 */

const instructions = `You are a helpful assistant that manages Notion tasks. You can:
- List tasks with optional status filtering
- Create new tasks with title, status, priority, due date, and description
- Update task status
- Get high priority tasks that are not done
- Get overdue tasks

Always provide clear and helpful responses to task management requests.`;

const agentData = {
  agentId: 'FBXYOQEGAY',
  aliasId: 'HSSEG8YLZ9',
  name: 'Notion Agent Fresh',
  description: 'Fresh Notion task manager agent',
  instructions: instructions,
  modelId: 'anthropic.claude-3-5-sonnet-20241022-v2:0',
  status: 'PREPARED',
  tools: [
    {
      name: 'Notion Task Manager',
      description: 'Manage Notion tasks: list, create, update status, get high priority and overdue tasks',
      type: 'LAMBDA',
      lambdaArn: 'arn:aws:lambda:us-east-1:211022366520:function:bedrockkit-notion-task-manager',
      functionSchema: JSON.stringify({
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
      })
    }
  ],
  canvas: { nodes: [], edges: [] },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

console.log('\nGuarda este JSON en DynamoDB manualmente o espera a que el servidor esté corriendo.\n');
console.log(JSON.stringify(agentData, null, 2));
console.log('\n\nO MEJOR: Usa la API del repositorio directamente desde el código...\n');
