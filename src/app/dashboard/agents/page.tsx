'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bot, Plus, Trash2 } from 'lucide-react';

interface Agent {
  agentId: string;
  aliasId: string;
  name: string;
  description?: string;
  status?: string;
  updatedAt?: string;
  guardrailsEnabled?: boolean;
  modelId: string;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      const response = await fetch('/api/agents');
      const data = await response.json();
      setAgents(data.agents || []);
    } catch (error) {
      console.error('Error fetching agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteAgent = async (agentId: string) => {
    if (!confirm('Are you sure you want to delete this agent?')) return;

    try {
      await fetch(`/api/agents?agentId=${agentId}`, { method: 'DELETE' });
      fetchAgents();
    } catch (error) {
      console.error('Error deleting agent:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
              BedrockKit
            </Link>
            <div className="flex gap-4">
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link href="/dashboard/agents">
                <Button variant="ghost">Agents</Button>
              </Link>
              <Link href="/dashboard/connectors">
                <Button variant="ghost">Connectors</Button>
              </Link>
              <Link href="/dashboard/evals">
                <Button variant="ghost">Evaluations</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Agents</h1>
            <p className="text-gray-600">Manage your Bedrock agents</p>
          </div>
          <Link href="/dashboard/agents/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Agent
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading agents...</p>
          </div>
        ) : agents.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Bot className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No agents yet</h3>
              <p className="text-gray-600 mb-6">Create your first agent to get started</p>
              <Link href="/dashboard/agents/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Agent
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <Card key={agent.agentId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Bot className="w-5 h-5 text-orange-600" />
                        {agent.name}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {agent.status && (
                          <Badge variant="secondary">
                            {agent.status}
                          </Badge>
                        )}
                        <Badge variant={agent.guardrailsEnabled ? 'default' : 'outline'}>
                          {agent.guardrailsEnabled ? 'Guardrails On' : 'Guardrails Off'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    {agent.description || 'No description'}
                  </p>
                  <div className="text-xs text-gray-500 mb-4 space-y-1">
                    <p>Alias: <span className="font-mono">{agent.aliasId}</span></p>
                    <p>Model: <span className="font-mono">{agent.modelId}</span></p>
                    {agent.updatedAt && (
                      <p>Updated: {new Date(agent.updatedAt).toLocaleString()}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/agents/${agent.agentId}/chat`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        Test
                      </Button>
                    </Link>
                    <Link href={`/dashboard/agents/${agent.agentId}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteAgent(agent.agentId)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
