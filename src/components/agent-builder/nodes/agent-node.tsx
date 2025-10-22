'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Bot } from 'lucide-react';

export const AgentNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 border-border-primary shadow-lg min-w-[180px] ${
        selected ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-border-primary'
      }`}
      style={{ backgroundColor: '#111111' }}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-primary-500" />
      
      <div className="flex items-center gap-2 mb-2">
        <Bot className="w-5 h-5 text-primary-500" />
        <div className="font-semibold text-text-primary">Agent</div>
      </div>
      
      <div className="text-sm text-text-secondary mb-1">{data.label || 'Unnamed Agent'}</div>
      
      {data.modelId && (
        <div className="text-xs text-text-tertiary mt-2 p-1 bg-surface-elevated rounded">
          {data.modelId.split('/').pop()}
        </div>
      )}
      
      {data.hasMemory && (
        <div className="text-xs text-status-success mt-1 font-medium">✓ Memory Enabled</div>
      )}
      
      {data.hasGuardrails && (
        <div className="text-xs text-primary-500 mt-1 font-medium">✓ Guardrails Active</div>
      )}

      {data.aliasId && (
        <div className="text-[10px] text-text-tertiary mt-1 font-mono">Alias: {data.aliasId}</div>
      )}

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-primary-500" />
    </div>
  );
});

AgentNode.displayName = 'AgentNode';
