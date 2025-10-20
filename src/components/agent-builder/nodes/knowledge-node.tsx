'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Database } from 'lucide-react';

export const KnowledgeNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 bg-white shadow-lg min-w-[160px] ${
        selected ? 'border-cyan-600 ring-2 ring-cyan-200' : 'border-cyan-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-cyan-500" />
      
      <div className="flex items-center gap-2 mb-2">
        <Database className="w-4 h-4 text-cyan-600" />
        <div className="font-semibold text-gray-900">Knowledge</div>
      </div>
      
      <div className="text-sm text-gray-600 mb-1">{data.label || 'Knowledge Base'}</div>
      
      {data.source && (
        <div className="text-xs text-gray-500 mt-2 p-1 bg-cyan-50 rounded">
          Source: {data.source}
        </div>
      )}
      
      {data.vectorStore && (
        <div className="text-xs text-gray-500 mt-1">
          Store: {data.vectorStore}
        </div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-cyan-500" />
    </div>
  );
});

KnowledgeNode.displayName = 'KnowledgeNode';
