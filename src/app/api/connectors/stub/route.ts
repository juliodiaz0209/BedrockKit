import { NextRequest, NextResponse } from 'next/server';
import { LambdaManager } from '@/lib/aws/lambda';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { toolName, description } = body;

    if (!toolName || !description) {
      return NextResponse.json(
        { error: 'Missing required fields: toolName, description' },
        { status: 400 }
      );
    }

    const region = process.env.AWS_REGION || 'us-east-1';
    const lambda = new LambdaManager(region);
    
    const code = lambda.generateStubCode(toolName, description);

    return NextResponse.json({ 
      code,
      message: 'Stub code generated successfully' 
    });
  } catch (error: any) {
    console.error('Error generating stub:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate stub' },
      { status: 500 }
    );
  }
}
