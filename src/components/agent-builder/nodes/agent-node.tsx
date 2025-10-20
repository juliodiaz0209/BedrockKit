'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Bot } from 'lucide-react';

export const AgentNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 bg-white shadow-lg min-w-[180px] ${
        selected ? 'border-orange-600 ring-2 ring-orange-200' : 'border-orange-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-orange-500" />
      
      <div className="flex items-center gap-2 mb-2">
        <Bot className="w-5 h-5 text-orange-600" />
        <div className="font-semibold text-gray-900">Agent</div>
      </div>
      
      <div className="text-sm text-gray-600 mb-1">{data.label || 'Unnamed Agent'}</div>
      
      {data.modelId && (
        <div className="text-xs text-gray-500 mt-2 p-1 bg-orange-50 rounded">
          {data.modelId.split('/').pop()}
        </div>
      )}
      
      {data.hasMemory && (
        <div className="text-xs text-green-600 mt-1 font-medium">✓ Memory Enabled</div>
      )}
      
      {data.hasGuardrails && (
        <div className="text-xs text-blue-600 mt-1 font-medium">✓ Guardrails Active</div>
      )}

      {data.aliasId && (
        <div className="text-[10px] text-gray-400 mt-1 font-mono">Alias: {data.aliasId}</div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-orange-500" />
    </div>
  );
});

AgentNode.displayName = 'AgentNode';
