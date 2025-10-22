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
    let mounted = true;
    
    const fetchAgents = async () => {
      try {
        const response = await fetch('/api/agents', { 
          next: { revalidate: 60 },
          cache: 'force-cache'
        });
        const data = await response.json();
        if (mounted) {
          setAgents(data.agents || []);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching agents:', error);
        if (mounted) setLoading(false);
      }
    };
    
    fetchAgents();
    
    return () => {
      mounted = false;
    };
  }, []);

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
    <div className="min-h-screen bg-black">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary mb-1">AI Agents</h1>
              <p className="text-sm text-text-secondary">Manage your Bedrock agents and their configurations</p>
            </div>
            <Link href="/dashboard/agents/new" className="focus-visible-ring keyboard-nav">
              <Button className="btn-primary hover-lift-glow">
                <Plus className="w-4 h-4 mr-2" />
                Create Agent
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <main className="px-6 py-6">

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="loading-skeleton">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-surface-elevated" />
                  </div>
                  <div className="h-6 bg-surface-elevated rounded w-3/4" />
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-surface-elevated rounded w-full mb-2" />
                  <div className="h-4 bg-surface-elevated rounded w-2/3 mb-4" />
                  <div className="flex gap-2">
                    <div className="h-8 bg-surface-elevated rounded flex-1" />
                    <div className="h-8 bg-surface-elevated rounded flex-1" />
                    <div className="h-8 bg-surface-elevated rounded w-8" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : agents.length === 0 ? (
          <Card className="card-elevated hover-lift-glow">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
                <Bot className="w-10 h-10 text-primary-500" />
              </div>
              <h3 className="text-2xl font-semibold text-text-primary mb-3">No agents yet</h3>
              <p className="text-text-secondary mb-8 text-lg">Create your first agent to get started</p>
              <Link href="/dashboard/agents/new" className="focus-visible-ring keyboard-nav">
                <Button className="btn-primary hover-lift-glow">
                  <Plus className="w-5 h-5 mr-3" />
                  Create Agent
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Card key={agent.agentId} className="hover:shadow-md transition-shadow border-2 hover:border-orange-200 min-h-[160px]">
                <CardHeader className="pb-1 px-4 pt-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
                      <Bot className="w-3 h-3 text-white" />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {agent.guardrailsEnabled && (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 text-xs">
                          Protected
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-sm">{agent.name}</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2 min-h-[2rem]">
                    {agent.description || 'No description provided'}
                  </p>
                  <div className="text-xs text-gray-500 mb-3 space-y-1 pb-3 border-b">
                    <div className="flex items-center justify-between">
                      <span>Model:</span>
                      <span className="font-mono text-gray-700 text-xs truncate ml-2">
                        {agent.modelId.split('/').pop()}
                      </span>
                    </div>
                    {agent.updatedAt && (
                      <div className="flex items-center justify-between">
                        <span>Updated:</span>
                        <span className="text-gray-700">
                          {new Date(agent.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link href={`/dashboard/agents/${agent.agentId}/chat`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 text-xs">
                        Test
                      </Button>
                    </Link>
                    <Link href={`/dashboard/agents/${agent.agentId}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 text-xs">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteAgent(agent.agentId)}
                      className="hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                    >
                      <Trash2 className="w-3 h-3" />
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
