'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plug, Plus, Trash2, Copy } from 'lucide-react';

interface Connector {
  id: string;
  name: string;
  description: string;
  type: 'LAMBDA' | 'OPENAPI' | 'MCP';
  resourceArn: string;
  artifactKey?: string;
  metadata?: {
    lambdaArn?: string;
    openapiUrl?: string;
    schemaKey?: string;
    mcpServerUrl?: string;
    secretRef?: string;
  };
  createdAt: string;
}

export default function ConnectorsPage() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [loading, setLoading] = useState(true);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchConnectors();
  }, []);

  const fetchConnectors = async () => {
    try {
      const response = await fetch('/api/connectors');
      const data = await response.json();
      setConnectors(data.connectors || []);
    } catch (error) {
      console.error('Error fetching connectors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopyMessage('Copied to clipboard');
    setTimeout(() => setCopyMessage(null), 1500);
  };

  const deleteConnector = async (id: string) => {
    if (!confirm('Are you sure you want to delete this connector?')) return;

    try {
      await fetch(`/api/connectors?id=${id}`, { method: 'DELETE' });
      fetchConnectors();
    } catch (error) {
      console.error('Error deleting connector:', error);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'LAMBDA': return 'bg-orange-100 text-orange-800';
      case 'OPENAPI': return 'bg-blue-100 text-blue-800';
      case 'MCP': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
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
            <h1 className="text-4xl font-bold mb-2">Connectors</h1>
            <p className="text-gray-600">Manage Lambda, OpenAPI, and MCP tools</p>
          </div>
          <Link href="/dashboard/connectors/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Connector
            </Button>
          </Link>
        </div>

        {copyMessage && (
          <div className="mb-4 text-sm text-green-600 flex items-center gap-2">
            <Copy className="w-4 h-4" />
            {copyMessage}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading connectors...</p>
          </div>
        ) : connectors.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Plug className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No connectors yet</h3>
              <p className="text-gray-600 mb-6">Add your first tool connector</p>
              <Link href="/dashboard/connectors/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Connector
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectors.map((connector) => (
              <Card key={connector.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 mb-2">
                        <Plug className="w-5 h-5 text-pink-600" />
                        {connector.name}
                      </CardTitle>
                      <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor(connector.type)}`}>
                        {connector.type}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-3">
                    {connector.description}
                  </p>
                  <div className="space-y-2 mb-4">
                    <ClipboardRow label="Resource" value={connector.resourceArn} onCopy={handleCopy} />
                    {connector.artifactKey && (
                      <ClipboardRow label="Artifact" value={connector.artifactKey} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.lambdaArn && (
                      <ClipboardRow label="Lambda" value={connector.metadata.lambdaArn} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.packageUri && (
                      <ClipboardRow label="Package" value={connector.metadata.packageUri} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.openapiUrl && (
                      <ClipboardRow label="OpenAPI URL" value={connector.metadata.openapiUrl} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.schemaKey && (
                      <ClipboardRow label="Schema" value={connector.metadata.schemaKey} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.mcpServerUrl && (
                      <ClipboardRow label="MCP Server" value={connector.metadata.mcpServerUrl} onCopy={handleCopy} />
                    )}
                    {connector.metadata?.secretRef && (
                      <ClipboardRow label="Secret" value={connector.metadata.secretRef} onCopy={handleCopy} mask />
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteConnector(connector.id)}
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

function ClipboardRow({
  label,
  value,
  onCopy,
  mask = false,
}: {
  label: string;
  value: string;
  onCopy: (value: string) => void;
  mask?: boolean;
}) {
  return (
    <div className="text-xs text-gray-500 bg-gray-50 border rounded p-2 flex items-center gap-2">
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-gray-600 mb-1">{label}</div>
        <div className={`font-mono truncate ${mask ? 'blur-sm hover:blur-none transition' : ''}`}>{value}</div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-gray-500 hover:text-orange-600"
        onClick={() => onCopy(value)}
      >
        <Copy className="w-3 h-3" />
      </Button>
    </div>
  );
}
