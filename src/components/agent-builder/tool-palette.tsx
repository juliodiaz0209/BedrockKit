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
      orange: 'border-primary-500/30 bg-primary-500/10 hover:bg-primary-500/20 hover:border-primary-500/50 hover-lift-glow',
      pink: 'border-accent-500/30 bg-accent-500/10 hover:bg-accent-500/20 hover:border-accent-500/50 hover-lift-glow',
      purple: 'border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 hover:border-purple-500/50 hover-lift-glow',
      cyan: 'border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 hover:border-cyan-500/50 hover-lift-glow',
    };
    return colorMap[color] || 'border-border-primary bg-surface-elevated hover:bg-surface-elevated/80 hover:border-border-accent hover-lift-glow';
  };

  const getIconClasses = (color: string) => {
    const colorMap: Record<string, string> = {
      orange: 'text-primary-500',
      pink: 'text-accent-500',
      purple: 'text-purple-500',
      cyan: 'text-cyan-500',
    };
    return colorMap[color] || 'text-text-tertiary';
  };

  return (
    <Card className="card-elevated hover-lift-glow p-6">
      <h3 className="font-semibold mb-4 text-text-primary text-lg">Node Library</h3>
      <div className="space-y-3">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.type}
              onClick={() => onAddNode(tool.type)}
              className={`w-full p-4 rounded-xl border-2 transition-all duration-300 text-left group focus-visible-ring keyboard-nav ${getButtonClasses(tool.color)}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-surface-card neon-ring">
                  <Icon className={`w-5 h-5 ${getIconClasses(tool.color)}`} />
                </div>
                <span className="font-medium text-text-primary">{tool.label}</span>
              </div>
              <div className="text-sm text-text-secondary">{tool.description}</div>
            </button>
          );
        })}
      </div>
      
      <div className="mt-6 p-4 bg-surface-elevated/50 rounded-xl border border-border-primary text-sm text-text-secondary">
        <strong className="text-text-primary">💡 Tip:</strong> Click to add nodes to canvas, then connect them by dragging edges.
      </div>
    </Card>
  );
}
