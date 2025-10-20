'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Globe, Wrench, Trash2, Play, Copy } from 'lucide-react';

interface ConnectorCardProps {
  connector: {
    id: string;
    name: string;
    type: 'lambda' | 'openapi' | 'mcp';
    description: string;
    status: 'active' | 'inactive' | 'error';
    lastTested?: Date;
    metadata?: any;
  };
  onTest?: (id: string) => void;
  onDelete?: (id: string) => void;
  onCopy?: (value: string) => void;
}

export function ConnectorCard({ connector, onTest, onDelete, onCopy }: ConnectorCardProps) {
  function ClipboardField({ label, value, onCopy }: { label: string; value: string; onCopy?: (value: string) => void }) {
    return (
      <div className="text-xs text-gray-500 bg-gray-50 border rounded p-2 flex items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-600 mb-1">{label}</div>
          <div className="font-mono truncate">{value}</div>
        </div>
        {onCopy && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-gray-500 hover:text-orange-600"
            onClick={() => onCopy(value)}
          >
            <Copy className="w-3 h-3" />
          </Button>
        )}
      </div>
    );
  }
  const getIcon = () => {
    switch (connector.type) {
      case 'lambda':
        return <Zap className="w-5 h-5 text-orange-600" />;
      case 'openapi':
        return <Globe className="w-5 h-5 text-blue-600" />;
      case 'mcp':
        return <Wrench className="w-5 h-5 text-purple-600" />;
    }
  };

  const getStatusColor = () => {
    switch (connector.status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  return (
    <Card className="p-4 hover:border-orange-300 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-100 rounded-lg">{getIcon()}</div>
          <div>
            <h3 className="font-semibold text-gray-900">{connector.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="uppercase text-xs">
                {connector.type}
              </Badge>
              <Badge className={getStatusColor()}>{connector.status}</Badge>
            </div>
          </div>
        </div>

        <div className="flex gap-1">
          {onTest && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTest(connector.id)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Play className="w-4 h-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(connector.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3">{connector.description}</p>

      {connector.metadata?.lambdaArn && (
        <ClipboardField
          label="Lambda ARN"
          value={connector.metadata.lambdaArn}
          onCopy={onCopy}
        />
      )}

      {connector.metadata?.openapiUrl && (
        <ClipboardField
          label="OpenAPI URL"
          value={connector.metadata.openapiUrl}
          onCopy={onCopy}
        />
      )}

      {connector.metadata?.schemaKey && (
        <ClipboardField
          label="Schema Key"
          value={connector.metadata.schemaKey}
          onCopy={onCopy}
        />
      )}

      {connector.metadata?.mcpServerUrl && (
        <ClipboardField
          label="MCP Server"
          value={connector.metadata.mcpServerUrl}
          onCopy={onCopy}
        />
      )}

      {connector.metadata?.secretRef && (
        <ClipboardField
          label="Secret Ref"
          value={connector.metadata.secretRef}
          onCopy={onCopy}
        />
      )}

      {connector.lastTested && (
        <div className="text-xs text-gray-500 mt-2">
          Last tested: {connector.lastTested.toLocaleString()}
        </div>
      )}
    </Card>
  );
}
