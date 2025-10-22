'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Wrench, Zap, Globe } from 'lucide-react';

export const ToolNode = memo(({ data, selected }: NodeProps) => {
  const getIcon = () => {
    switch (data.toolType) {
      case 'lambda':
        return <Zap className="w-4 h-4 text-accent-500" />;
      case 'openapi':
        return <Globe className="w-4 h-4 text-accent-500" />;
      case 'mcp':
        return <Wrench className="w-4 h-4 text-accent-500" />;
      default:
        return <Wrench className="w-4 h-4 text-accent-500" />;
    }
  };

  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 border-border-primary shadow-lg min-w-[160px] ${
        selected ? 'border-accent-500 ring-2 ring-accent-500/20' : 'border-border-primary'
      }`}
      style={{ backgroundColor: '#111111' }}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-accent-500" />
      
      <div className="flex items-center gap-2 mb-2">
        {getIcon()}
        <div className="font-semibold text-text-primary">Tool</div>
      </div>
      
      <div className="text-sm text-text-secondary mb-1">{data.label || 'Unnamed Tool'}</div>
      
      {data.toolType && (
        <div className="text-xs text-text-tertiary mt-2 p-1 bg-surface-elevated rounded uppercase font-medium">
          {data.toolType}
        </div>
      )}
      
      {data.description && (
        <div className="text-xs text-text-tertiary mt-1 line-clamp-2">{data.description}</div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-accent-500" />
    </div>
  );
});

ToolNode.displayName = 'ToolNode';
