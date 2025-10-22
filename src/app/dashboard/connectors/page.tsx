'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plug, Plus, Trash2, Copy, Store } from 'lucide-react';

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
    let mounted = true;
    
    const fetchConnectors = async () => {
      try {
        const response = await fetch('/api/connectors', {
          next: { revalidate: 60 },
          cache: 'force-cache'
        });
        const data = await response.json();
        if (mounted) {
          setConnectors(data.connectors || []);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching connectors:', error);
        if (mounted) setLoading(false);
      }
    };
    
    fetchConnectors();
    
    return () => {
      mounted = false;
    };
  }, []);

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
    <div className="min-h-screen bg-black">
      {/* Page Header */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">Connectors</h1>
              <p className="text-sm text-text-secondary mt-1">Manage Lambda, OpenAPI, and MCP integrations for your agents</p>
            </div>
            <div className="flex gap-3">
              <Link href="/dashboard/connectors/marketplace" className="focus-visible-ring keyboard-nav">
                <Button variant="outline" className="hover-lift-glow">
                  <Store className="w-4 h-4 mr-2" />
                  Marketplace
                </Button>
              </Link>
              <Link href="/dashboard/connectors/new" className="focus-visible-ring keyboard-nav">
                <Button className="btn-primary hover-lift-glow">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Connector
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <main className="px-6 py-6">

        {copyMessage && (
          <div className="mb-4 text-sm text-green-600 flex items-center gap-2">
            <Copy className="w-4 h-4" />
            {copyMessage}
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="loading-skeleton">
                <CardHeader className="pb-2 px-4 pt-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="h-4 bg-surface-elevated rounded w-32" />
                      <div className="h-3 bg-surface-elevated rounded w-16" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="h-3 bg-surface-elevated rounded w-full mb-4" />
                  <div className="flex gap-2">
                    <div className="h-7 bg-surface-elevated rounded flex-1" />
                    <div className="h-7 bg-surface-elevated rounded w-7" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : connectors.length === 0 ? (
          <Card className="card-elevated hover-lift-glow">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
                <Plug className="w-8 h-8 text-text-tertiary" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-text-primary">No connectors yet</h3>
              <p className="text-text-secondary mb-6">Add your first tool connector</p>
              <Link href="/dashboard/connectors/new" className="focus-visible-ring keyboard-nav">
                <Button className="btn-primary hover-lift-glow">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Connector
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connectors.map((connector) => (
              <Card key={connector.id} className="card-elevated hover-lift-glow min-h-[200px]">
                <CardHeader className="pb-2 px-4 pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 mb-2 text-text-primary">
                        <div className="p-2 rounded-lg bg-gradient-to-br from-primary-500/10 to-accent-500/10 border border-primary-500/20 neon-ring">
                          <Plug className="w-4 h-4 text-primary-500" />
                        </div>
                        {connector.name}
                      </CardTitle>
                      <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor(connector.type)}`}>
                        {connector.type}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-sm text-text-secondary mb-3">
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
                    <Button variant="outline" size="sm" className="flex-1 hover-lift-glow">
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteConnector(connector.id)}
                      className="hover-lift-glow"
                    >
                      <Trash2 className="w-4 h-4 text-status-error" />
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
    <div className="text-xs text-text-tertiary bg-surface-elevated/50 border border-border-primary rounded p-2 flex items-center gap-2">
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-text-secondary mb-1">{label}</div>
        <div className={`font-mono truncate ${mask ? 'blur-sm hover:blur-none transition' : ''}`}>{value}</div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-text-tertiary hover:text-primary-500 hover-lift-glow"
        onClick={() => onCopy(value)}
      >
        <Copy className="w-3 h-3" />
      </Button>
    </div>
  );
}
