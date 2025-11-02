import { NextRequest } from 'next/server';
import { AgentRuntime } from '@/lib/aws/runtime';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { agentAliasId, sessionId, inputText } = body;

    if (!agentAliasId || !sessionId || !inputText) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400 }
      );
    }

    const region = process.env.AWS_REGION || 'us-east-1';
    const agentRuntime = new AgentRuntime(region);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const response of agentRuntime.invokeAgentStream({
            agentId: id,
            agentAliasId,
            sessionId,
            inputText,
          })) {
            const data = JSON.stringify(response);
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error: any) {
          console.error('Stream error:', error);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: error.message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Error invoking agent:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to invoke agent' }),
      { status: 500 }
    );
  }
}
