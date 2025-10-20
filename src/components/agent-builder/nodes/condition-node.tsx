'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { GitBranch } from 'lucide-react';

export const ConditionNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 bg-white shadow-lg min-w-[140px] ${
        selected ? 'border-purple-600 ring-2 ring-purple-200' : 'border-purple-400'
      }`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-500" />
      
      <div className="flex items-center gap-2 mb-2">
        <GitBranch className="w-4 h-4 text-purple-600" />
        <div className="font-semibold text-gray-900">Condition</div>
      </div>
      
      <div className="text-sm text-gray-600 mb-1">{data.label || 'If/Else'}</div>
      
      {data.condition && (
        <div className="text-xs text-gray-500 mt-2 p-1 bg-purple-50 rounded font-mono">
          {data.condition}
        </div>
      )}

      <div className="flex gap-2 mt-2">
        <Handle
          type="source"
          position={Position.Bottom}
          id="true"
          className="w-3 h-3 bg-green-500"
          style={{ left: '30%' }}
        />
        <Handle
          type="source"
          position={Position.Bottom}
          id="false"
          className="w-3 h-3 bg-red-500"
          style={{ left: '70%' }}
        />
      </div>
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';
