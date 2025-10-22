/**
 * Check if environment variables are loaded in Next.js
 */

// Simulate how Next.js loads env
require('dotenv').config({ path: '.env.local' });

console.log('\n=== Environment Check ===\n');
console.log('AWS_REGION:', process.env.AWS_REGION || 'NOT SET');
console.log('AWS_ACCESS_KEY_ID:', process.env.AWS_ACCESS_KEY_ID ? `${process.env.AWS_ACCESS_KEY_ID.substring(0, 10)}...` : 'NOT SET');
console.log('AWS_SECRET_ACCESS_KEY:', process.env.AWS_SECRET_ACCESS_KEY ? 'SET (hidden)' : 'NOT SET');
console.log('BEDROCK_AGENT_ROLE_ARN:', process.env.BEDROCK_AGENT_ROLE_ARN || 'NOT SET');
console.log('\n');
