/**
 * Utility script to add Lambda invoke permission for existing Bedrock agents
 * Run with: node fix-lambda-permission.js <agent-id> <lambda-function-name>
 */

const { LambdaClient, AddPermissionCommand } = require('@aws-sdk/client-lambda');

async function addPermission() {
  const agentId = process.argv[2];
  const functionName = process.argv[3];
  
  if (!agentId || !functionName) {
    console.error('Usage: node fix-lambda-permission.js <agent-id> <lambda-function-name>');
    console.error('Example: node fix-lambda-permission.js AVJEWLMQDY bedrockkit-notion-task-manager');
    process.exit(1);
  }

  const region = process.env.AWS_REGION || 'us-east-1';
  const accountId = process.env.AWS_ACCOUNT_ID;

  if (!accountId) {
    console.error('Please set AWS_ACCOUNT_ID environment variable');
    process.exit(1);
  }

  const lambdaClient = new LambdaClient({ region });
  
  try {
    const statementId = `bedrock-agent-${agentId}-manual`;
    
    await lambdaClient.send(
      new AddPermissionCommand({
        FunctionName: functionName,
        StatementId: statementId,
        Action: 'lambda:InvokeFunction',
        Principal: 'bedrock.amazonaws.com',
        SourceArn: `arn:aws:bedrock:${region}:${accountId}:agent/${agentId}`,
      })
    );
    
    console.log(`✓ Successfully granted Lambda invoke permission`);
    console.log(`  Agent: ${agentId}`);
    console.log(`  Function: ${functionName}`);
    console.log(`\nYou can now try updating your agent again.`);
  } catch (error) {
    if (error.name === 'ResourceConflictException') {
      console.log('✓ Lambda permission already exists');
    } else {
      console.error('✗ Failed to add permission:', error.message);
      process.exit(1);
    }
  }
}

addPermission();
