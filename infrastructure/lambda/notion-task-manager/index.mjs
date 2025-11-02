import { Client } from '@notionhq/client';

export const handler = async (event) => {
  console.log('Notion Task Manager Event:', JSON.stringify(event, null, 2));
  
  const { apiPath, parameters } = event;
  
  // Tu token de Notion (reemplaza con tu Internal Integration Secret)
  const notion = new Client({
    auth: process.env.NOTION_TOKEN || 'tu_internal_integration_secret_aqui'
  });
  
  // Database ID (reemplaza con el tuyo)
  const DATABASE_ID = process.env.NOTION_DATABASE_ID || '1e597b5a3a42801c871affa5272b17fe';
  
  try {
    // 1. LISTAR TAREAS
    if (apiPath === '/listTasks') {
      const response = await notion.databases.query({
        database_id: DATABASE_ID,
        filter: parameters?.status ? {
          property: 'Status',
          select: { equals: parameters.status }
        } : undefined,
        sorts: [
          {
            property: 'Due Date',
            direction: 'ascending'
          }
        ]
      });
      
      const tasks = response.results.map(page => ({
        id: page.id,
        name: page.properties.Name?.title?.[0]?.plain_text || 'Untitled',
        status: page.properties.Status?.select?.name || 'No Status',
        priority: page.properties.Priority?.select?.name || 'Medium',
        dueDate: page.properties['Due Date']?.date?.start || null,
        description: page.properties.Description?.rich_text?.[0]?.plain_text || '',
        url: page.url
      }));
      
      return {
        statusCode: 200,
        body: {
          message: `Found ${tasks.length} tasks`,
          tasks: tasks
        }
      };
    }
    
    // 2. CREAR TAREA
    if (apiPath === '/createTask') {
      const response = await notion.pages.create({
        parent: { database_id: DATABASE_ID },
        properties: {
          Name: {
            title: [{ text: { content: parameters.name || 'New Task' } }]
          },
          Status: {
            select: { name: parameters.status || 'Todo' }
          },
          Priority: {
            select: { name: parameters.priority || 'Medium' }
          },
          'Due Date': parameters.dueDate ? {
            date: { start: parameters.dueDate }
          } : undefined,
          Description: parameters.description ? {
            rich_text: [{ text: { content: parameters.description } }]
          } : undefined
        }
      });
      
      return {
        statusCode: 200,
        body: {
          message: 'Task created successfully',
          taskId: response.id,
          url: response.url,
          name: parameters.name
        }
      };
    }
    
    // 3. ACTUALIZAR ESTADO DE TAREA
    if (apiPath === '/updateTaskStatus') {
      const response = await notion.pages.update({
        page_id: parameters.taskId,
        properties: {
          Status: {
            select: { name: parameters.status }
          }
        }
      });
      
      return {
        statusCode: 200,
        body: {
          message: 'Task status updated',
          taskId: response.id,
          newStatus: parameters.status
        }
      };
    }
    
    // 4. BUSCAR TAREAS POR PRIORIDAD
    if (apiPath === '/getHighPriorityTasks') {
      const response = await notion.databases.query({
        database_id: DATABASE_ID,
        filter: {
          and: [
            {
              property: 'Priority',
              select: { equals: 'High' }
            },
            {
              property: 'Status',
              select: { does_not_equal: 'Done' }
            }
          ]
        },
        sorts: [{ property: 'Due Date', direction: 'ascending' }]
      });
      
      const tasks = response.results.map(page => ({
        name: page.properties.Name?.title?.[0]?.plain_text,
        status: page.properties.Status?.select?.name,
        dueDate: page.properties['Due Date']?.date?.start,
        url: page.url
      }));
      
      return {
        statusCode: 200,
        body: {
          message: `Found ${tasks.length} high priority tasks`,
          tasks: tasks
        }
      };
    }
    
    // 5. OBTENER TAREAS VENCIDAS
    if (apiPath === '/getOverdueTasks') {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await notion.databases.query({
        database_id: DATABASE_ID,
        filter: {
          and: [
            {
              property: 'Due Date',
              date: { before: today }
            },
            {
              property: 'Status',
              select: { does_not_equal: 'Done' }
            }
          ]
        }
      });
      
      const tasks = response.results.map(page => ({
        name: page.properties.Name?.title?.[0]?.plain_text,
        dueDate: page.properties['Due Date']?.date?.start,
        url: page.url
      }));
      
      return {
        statusCode: 200,
        body: {
          message: `Found ${tasks.length} overdue tasks`,
          tasks: tasks,
          alert: tasks.length > 0 ? '⚠️ You have overdue tasks!' : null
        }
      };
    }
    
    return {
      statusCode: 404,
      body: {
        error: 'Unknown action',
        availableActions: [
          '/listTasks',
          '/createTask',
          '/updateTaskStatus',
          '/getHighPriorityTasks',
          '/getOverdueTasks'
        ]
      }
    };
    
  } catch (error) {
    console.error('Notion Error:', error);
    return {
      statusCode: 500,
      body: {
        error: error.message,
        details: error.code
      }
    };
  }
};
