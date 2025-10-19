import { DynamoDBClient, QueryCommand } from '@aws-sdk/client-dynamodb';
import { unmarshall } from '@aws-sdk/util-dynamodb';

const dynamodb = new DynamoDBClient({});

export const handler = async (event: any) => {
  console.log('Tool Executor Event:', JSON.stringify(event, null, 2));

  const { apiPath, parameters } = event;

  try {
    // Example: Search Database
    if (apiPath === '/searchDatabase') {
      const { query, tenant_id } = parameters;

      const command = new QueryCommand({
        TableName: process.env.AGENTS_TABLE_NAME,
        KeyConditionExpression: 'tenant_id = :tid',
        ExpressionAttributeValues: {
          ':tid': { S: tenant_id },
        },
        Limit: 10,
      });

      const response = await dynamodb.send(command);
      const items = response.Items?.map(item => unmarshall(item)) || [];

      return {
        statusCode: 200,
        body: JSON.stringify({
          message: 'Search completed',
          query,
          results: items,
          count: items.length,
        }),
      };
    }

    // Example: Call External API
    if (apiPath === '/callAPI') {
      const { url, method = 'GET' } = parameters;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      return {
        statusCode: 200,
        body: JSON.stringify({
          message: 'API call successful',
          data,
        }),
      };
    }

    // Example: Get Weather
    if (apiPath === '/getWeather') {
      const { location } = parameters;

      return {
        statusCode: 200,
        body: JSON.stringify({
          location,
          temperature: '72°F',
          condition: 'Sunny',
          forecast: 'Clear skies throughout the day',
        }),
      };
    }

    // Default response
    return {
      statusCode: 404,
      body: JSON.stringify({
        error: 'Tool not found',
        apiPath,
      }),
    };
  } catch (error: any) {
    console.error('Tool execution error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message || 'Internal server error',
      }),
    };
  }
};
