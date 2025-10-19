import { NextResponse } from 'next/server';
import { listAvailableModels } from '@/lib/aws/models';

export async function GET() {
  try {
    const region = process.env.AWS_REGION || 'us-east-1';
    const models = await listAvailableModels(region);
    
    return NextResponse.json({ models });
  } catch (error: any) {
    console.error('Error fetching models:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch models' },
      { status: 500 }
    );
  }
}
