'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, Globe, Wrench, Trash2, Play } from 'lucide-react';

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
}

export function ConnectorCard({ connector, onTest, onDelete }: ConnectorCardProps) {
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

      {connector.type === 'lambda' && connector.metadata?.lambdaArn && (
        <div className="text-xs text-gray-500 font-mono bg-gray-50 p-2 rounded truncate">
          {connector.metadata.lambdaArn}
        </div>
      )}

      {connector.type === 'openapi' && connector.metadata?.apiUrl && (
        <div className="text-xs text-gray-500 font-mono bg-gray-50 p-2 rounded truncate">
          {connector.metadata.apiUrl}
        </div>
      )}

      {connector.type === 'mcp' && connector.metadata?.serverUrl && (
        <div className="text-xs text-gray-500 font-mono bg-gray-50 p-2 rounded truncate">
          {connector.metadata.serverUrl}
        </div>
      )}

      {connector.lastTested && (
        <div className="text-xs text-gray-500 mt-2">
          Last tested: {connector.lastTested.toLocaleString()}
        </div>
      )}
    </Card>
  );
}
