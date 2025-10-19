'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3, Play } from 'lucide-react';

interface Eval {
  id: string;
  agentId: string;
  agentAliasId: string;
  metrics: {
    accuracy: number;
    avgLatency: number;
    totalTests: number;
    passedTests: number;
  };
  createdAt: string;
}

export default function EvalsPage() {
  const [evals, setEvals] = useState<Eval[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvals();
  }, []);

  const fetchEvals = async () => {
    try {
      const response = await fetch('/api/evals');
      const data = await response.json();
      setEvals(data.evals || []);
    } catch (error) {
      console.error('Error fetching evals:', error);
    } finally {
      setLoading(false);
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
            <h1 className="text-4xl font-bold mb-2">Evaluations</h1>
            <p className="text-gray-600">Test agent performance and quality</p>
          </div>
          <Button>
            <Play className="w-4 h-4 mr-2" />
            Run New Eval
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading evaluations...</p>
          </div>
        ) : evals.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <BarChart3 className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No evaluations yet</h3>
              <p className="text-gray-600 mb-6">Run your first evaluation to measure agent performance</p>
              <Button>
                <Play className="w-4 h-4 mr-2" />
                Run Evaluation
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {evals.map((eval_) => (
              <Card key={eval_.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-blue-600" />
                        Evaluation {eval_.id.slice(0, 8)}
                      </CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(eval_.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant={eval_.metrics.accuracy >= 80 ? 'default' : 'secondary'}>
                      {eval_.metrics.accuracy.toFixed(1)}% Accuracy
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Tests Passed</p>
                      <p className="text-2xl font-bold">
                        {eval_.metrics.passedTests}/{eval_.metrics.totalTests}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Accuracy</p>
                      <p className="text-2xl font-bold">{eval_.metrics.accuracy.toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Avg Latency</p>
                      <p className="text-2xl font-bold">{eval_.metrics.avgLatency}ms</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Agent</p>
                      <p className="text-sm font-mono">{eval_.agentId.slice(0, 10)}...</p>
                    </div>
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
