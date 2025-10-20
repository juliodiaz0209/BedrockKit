'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Wrench, Zap, Globe } from 'lucide-react';

export const ToolNode = memo(({ data, selected }: NodeProps) => {
  const getIcon = () => {
    switch (data.toolType) {
      case 'lambda':
        return <Zap className="w-4 h-4 text-pink-600" />;
      case 'openapi':
        return <Globe className="w-4 h-4 text-pink-600" />;
      case 'mcp':
        return <Wrench className="w-4 h-4 text-pink-600" />;
      default:
        return <Wrench className="w-4 h-4 text-pink-600" />;
    }
  };

  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 bg-white shadow-lg min-w-[160px] ${
        selected ? 'border-pink-600 ring-2 ring-pink-200' : 'border-pink-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-pink-500" />
      
      <div className="flex items-center gap-2 mb-2">
        {getIcon()}
        <div className="font-semibold text-gray-900">Tool</div>
      </div>
      
      <div className="text-sm text-gray-600 mb-1">{data.label || 'Unnamed Tool'}</div>
      
      {data.toolType && (
        <div className="text-xs text-gray-500 mt-2 p-1 bg-pink-50 rounded uppercase font-medium">
          {data.toolType}
        </div>
      )}
      
      {data.description && (
        <div className="text-xs text-gray-500 mt-1 line-clamp-2">{data.description}</div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-pink-500" />
    </div>
  );
});

ToolNode.displayName = 'ToolNode';
