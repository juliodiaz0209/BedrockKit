'use client';

import { Bot, Wrench, GitBranch, Database } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface ToolPaletteProps {
  onAddNode: (type: string) => void;
}

const tools = [
  {
    type: 'agent',
    label: 'Agent',
    icon: Bot,
    color: 'orange',
    description: 'AI agent with reasoning',
  },
  {
    type: 'tool',
    label: 'Tool',
    icon: Wrench,
    color: 'pink',
    description: 'Lambda/OpenAPI/MCP',
  },
  {
    type: 'condition',
    label: 'Condition',
    icon: GitBranch,
    color: 'purple',
    description: 'If/Else branching',
  },
  {
    type: 'knowledge',
    label: 'Knowledge',
    icon: Database,
    color: 'cyan',
    description: 'Knowledge base/RAG',
  },
];

export function ToolPalette({ onAddNode }: ToolPaletteProps) {
  const getButtonClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      orange: 'border-orange-200 bg-orange-50 hover:bg-orange-100 hover:border-orange-400',
      pink: 'border-pink-200 bg-pink-50 hover:bg-pink-100 hover:border-pink-400',
      purple: 'border-purple-200 bg-purple-50 hover:bg-purple-100 hover:border-purple-400',
      cyan: 'border-cyan-200 bg-cyan-50 hover:bg-cyan-100 hover:border-cyan-400',
    };
    return colorMap[color] || 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-400';
  };

  const getIconClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      orange: 'text-orange-600',
      pink: 'text-pink-600',
      purple: 'text-purple-600',
      cyan: 'text-cyan-600',
    };
    return colorMap[color] || 'text-gray-600';
  };

  return (
    <Card className="p-4 bg-white">
      <h3 className="font-semibold mb-3 text-gray-900">Node Library</h3>
      <div className="space-y-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.type}
              onClick={() => onAddNode(tool.type)}
              className={`w-full p-3 rounded-lg border-2 transition-all text-left group ${getButtonClasses(tool.color)}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${getIconClasses(tool.color)}`} />
                <span className="font-medium text-gray-900">{tool.label}</span>
              </div>
              <div className="text-xs text-gray-600">{tool.description}</div>
            </button>
          );
        })}
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-gray-700">
        <strong>Tip:</strong> Click to add nodes to canvas, then connect them by dragging edges.
      </div>
    </Card>
  );
}
