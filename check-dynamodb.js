/**
 * Check what's actually in DynamoDB
 */

const { DynamoDBClient, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { unmarshall } = require('@aws-sdk/util-dynamodb');

async function checkDB() {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.AGENTS_TABLE_NAME || 'bedrockkit-agents';
  
  const client = new DynamoDBClient({ region });

  console.log('\n=== Checking DynamoDB Table ===\n');
  console.log('Table:', tableName);

  try {
    const response = await client.send(
      new ScanCommand({
        TableName: tableName,
      })
    );

    console.log(`\nFound ${response.Items?.length || 0} items:\n`);

    if (response.Items && response.Items.length > 0) {
      for (const item of response.Items) {
        const unmarshalled = unmarshall(item);
        console.log('---');
        console.log('Agent ID:', unmarshalled.agent_id);
        console.log('Tenant ID:', unmarshalled.tenant_id);
        console.log('Name:', unmarshalled.name);
        console.log('Status:', unmarshalled.status);
        console.log('Has instructions:', !!unmarshalled.instructions);
        console.log('Instruction length:', unmarshalled.instructions?.length || 0);
      }
    } else {
      console.log('NO ITEMS IN TABLE');
    }
  } catch (error) {
    console.error('\nERROR:', error.message);
  }

  console.log('\n');
}

checkDB();
