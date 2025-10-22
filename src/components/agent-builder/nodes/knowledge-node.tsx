'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Database } from 'lucide-react';

export const KnowledgeNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 border-border-primary shadow-lg min-w-[160px] ${
        selected ? 'border-cyan-500 ring-2 ring-cyan-500/20' : 'border-border-primary'
      }`}
      style={{ backgroundColor: '#111111' }}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-cyan-500" />
      
      <div className="flex items-center gap-2 mb-2">
        <Database className="w-4 h-4 text-cyan-500" />
        <div className="font-semibold text-text-primary">Knowledge</div>
      </div>
      
      <div className="text-sm text-text-secondary mb-1">{data.label || 'Knowledge Base'}</div>
      
      {data.source && (
        <div className="text-xs text-text-tertiary mt-2 p-1 bg-surface-elevated rounded">
          Source: {data.source}
        </div>
      )}
      
      {data.vectorStore && (
        <div className="text-xs text-text-tertiary mt-1">
          Store: {data.vectorStore}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-cyan-500" />
    </div>
  );
});

KnowledgeNode.displayName = 'KnowledgeNode';
