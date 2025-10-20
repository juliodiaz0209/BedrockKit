'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChatInterface } from '@/components/chat/chat-interface';
import { v4 as uuidv4 } from 'uuid';

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [agent, setAgent] = useState<any>(null);
  const [sessionId, setSessionId] = useState(uuidv4());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAgent = async () => {
      try {
        const response = await fetch(`/api/agents/${id}`);
        const data = await response.json();
        setAgent(data.agent);
      } catch (error) {
        console.error('Error fetching agent:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAgent();
  }, [id]);

  const handleGuardrailsToggle = async (enabled: boolean) => {
    try {
      const payload: any = { enabled };
      if (enabled) {
        payload.guardrailId = agent.guardrailId;
      }
      await fetch(`/api/agents/${id}/guardrails`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setAgent((prev: any) => ({
        ...prev,
        guardrailsEnabled: enabled,
      }));
    } catch (error) {
      console.error('Error updating guardrails:', error);
    }
  };

  const handleMemoryToggle = async (config: { shortTerm: boolean; longTerm: boolean }) => {
    try {
      await fetch(`/api/agents/${id}/memory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      setAgent((prev: any) => ({
        ...prev,
        memoryConfig: config,
      }));
    } catch (error) {
      console.error('Error updating memory:', error);
    }
  };

  const handleClearMemory = async () => {
    try {
      await fetch(`/api/agents/${id}/memory`, {
        method: 'DELETE',
      });
      setSessionId(uuidv4());
    } catch (error) {
      console.error('Error clearing memory:', error);
    }
  };

  if (loading || !agent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50 flex items-center justify-center">
        <p className="text-gray-500">Loading chat...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
            BedrockKit
          </Link>
          <Link href="/dashboard/agents">
            <Button variant="outline">Back to Agents</Button>
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <Card className="p-6 bg-white/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{agent.name}</h1>
              <p className="text-sm text-gray-500">Alias: {agent.aliasId}</p>
            </div>
            <div className="text-sm text-gray-500">
              Session: <span className="font-mono">{sessionId.slice(0, 8)}...</span>
            </div>
          </div>

          <div className="h-[70vh]">
            <ChatInterface
              agentId={id}
              agentAliasId={agent.aliasId}
              sessionId={sessionId}
              onSessionIdChange={(newSessionId) => setSessionId(newSessionId)}
              guardrailsEnabled={agent.guardrailsEnabled}
              onGuardrailsToggle={handleGuardrailsToggle}
              memoryConfig={agent.memoryConfig}
              onMemoryToggle={handleMemoryToggle}
              onClearMemory={handleClearMemory}
            />
          </div>
        </Card>
      </main>
    </div>
  );
}
