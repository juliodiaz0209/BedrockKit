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

    console.log('INVOKE DEBUG:', {
      agentId: id,
      agentAliasId,
      sessionId,
      inputText: inputText.substring(0, 50),
    });

    // WORKAROUND: Streaming has permissions issues, use non-streaming response
    try {
      const fullResponse = await agentRuntime.invokeAgent({
        agentId: id,
        agentAliasId,
        sessionId,
        inputText,
      });

      // Return as event stream format for compatibility with frontend
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
          // Send the complete response as a single chunk
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'chunk', text: fullResponse })}\n\n`));
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'complete' })}\n\n`));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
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
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: error.message })}\n\n`)
          );
          controller.close();
        },
      });
      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }
  } catch (error: any) {
    console.error('Error invoking agent:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to invoke agent' }),
      { status: 500 }
    );
  }
}
