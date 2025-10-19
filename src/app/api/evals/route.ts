import { NextRequest, NextResponse } from 'next/server';
import { DynamoDBManager } from '@/lib/aws/dynamodb';
import { AgentRuntime } from '@/lib/aws/runtime';
import { v4 as uuidv4 } from 'uuid';

const getManagers = () => {
  const region = process.env.AWS_REGION || 'us-east-1';
  const tableName = process.env.EVALS_TABLE_NAME || 'bedrockkit-evals';
  
  return {
    db: new DynamoDBManager(region, tableName),
    runtime: new AgentRuntime(region),
  };
};

export async function GET() {
  try {
    const { db } = getManagers();
    const evals = await db.scan();
    
    return NextResponse.json({ evals });
  } catch (error: any) {
    console.error('Error listing evals:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list evals' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentId, agentAliasId, testCases } = body;

    if (!agentId || !agentAliasId || !testCases || !Array.isArray(testCases)) {
      return NextResponse.json(
        { error: 'Missing required fields: agentId, agentAliasId, testCases' },
        { status: 400 }
      );
    }

    const { db, runtime } = getManagers();
    const evalId = uuidv4();
    const results = [];

    for (const testCase of testCases) {
      const startTime = Date.now();
      const sessionId = uuidv4();

      try {
        const response = await runtime.invokeAgent({
          agentId,
          agentAliasId,
          sessionId,
          inputText: testCase.input,
        });

        const latency = Date.now() - startTime;
        const passed = response.toLowerCase().includes(testCase.expectedKeyword?.toLowerCase() || '');

        results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: response,
          passed,
          latency,
        });
      } catch (error: any) {
        results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: '',
          passed: false,
          latency: Date.now() - startTime,
          error: error.message,
        });
      }
    }

    const accuracy = (results.filter(r => r.passed).length / results.length) * 100;
    const avgLatency = results.reduce((sum, r) => sum + r.latency, 0) / results.length;

    const evalResult = {
      id: evalId,
      agentId,
      agentAliasId,
      results,
      metrics: {
        accuracy,
        avgLatency,
        totalTests: testCases.length,
        passedTests: results.filter(r => r.passed).length,
      },
      createdAt: new Date().toISOString(),
    };

    await db.putItem(evalResult);

    return NextResponse.json({ 
      eval: evalResult,
      message: 'Evaluation completed successfully' 
    });
  } catch (error: any) {
    console.error('Error running eval:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to run evaluation' },
      { status: 500 }
    );
  }
}
