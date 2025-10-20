'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Clock, Database, Trash2 } from 'lucide-react';

interface MemoryControlsProps {
  agentId: string;
  config: {
    shortTerm: boolean;
    longTerm: boolean;
  };
  onUpdate: (config: { shortTerm: boolean; longTerm: boolean }) => Promise<void>;
  onClear?: () => Promise<void>;
}

export function MemoryControls({ agentId, config, onUpdate, onClear }: MemoryControlsProps) {
  const handleToggle = async (type: 'shortTerm' | 'longTerm') => {
    const newConfig = { ...config, [type]: !config[type] };
    await onUpdate(newConfig);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            <CardTitle>Memory Configuration</CardTitle>
          </div>
          {onClear && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear Memory
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              config.shortTerm
                ? 'border-purple-400 bg-purple-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
            onClick={() => handleToggle('shortTerm')}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${config.shortTerm ? 'bg-purple-100' : 'bg-gray-100'}`}>
                <Clock className={`w-5 h-5 ${config.shortTerm ? 'text-purple-600' : 'text-gray-600'}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">Short-Term Memory</h3>
                  <div
                    className={`w-10 h-5 rounded-full transition-colors ${
                      config.shortTerm ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full transition-transform m-0.5 ${
                        config.shortTerm ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  Session-based memory (conversation context). Stores recent interactions and maintains
                  conversation flow within a session.
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  <strong>Duration:</strong> Active session only • <strong>Storage:</strong> In-memory
                </div>
              </div>
            </div>
          </div>

          <div
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              config.longTerm
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
            onClick={() => handleToggle('longTerm')}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${config.longTerm ? 'bg-blue-100' : 'bg-gray-100'}`}>
                <Database className={`w-5 h-5 ${config.longTerm ? 'text-blue-600' : 'text-gray-600'}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">Long-Term Memory</h3>
                  <div
                    className={`w-10 h-5 rounded-full transition-colors ${
                      config.longTerm ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 bg-white rounded-full transition-transform m-0.5 ${
                        config.longTerm ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  Persistent memory across sessions. Stores facts, preferences, and learnings for future
                  conversations.
                </p>
                <div className="mt-2 text-xs text-gray-500">
                  <strong>Duration:</strong> Persistent • <strong>Storage:</strong> Knowledge Base (DynamoDB + Vectors)
                </div>
                {config.longTerm && (
                  <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                    <strong>Note:</strong> Long-term memory requires Knowledge Base setup. Configure your
                    vector store in the Knowledge tab.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="text-sm text-gray-600">
            <h4 className="font-medium text-gray-900 mb-2">Memory Status</h4>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Agent ID:</span>
                <span className="font-mono text-xs">{agentId}</span>
              </div>
              <div className="flex justify-between">
                <span>Short-term:</span>
                <span className={config.shortTerm ? 'text-green-600' : 'text-gray-400'}>
                  {config.shortTerm ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Long-term:</span>
                <span className={config.longTerm ? 'text-green-600' : 'text-gray-400'}>
                  {config.longTerm ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 bg-gray-50 border rounded-lg">
          <div className="flex items-start gap-2">
            <Brain className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-gray-600">
              <strong>Best Practice:</strong> Enable short-term memory for most use cases. Add long-term
              memory for personalized experiences where the agent needs to remember user preferences or
              facts across multiple sessions.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
