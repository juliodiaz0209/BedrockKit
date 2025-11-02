'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronDown, ChevronUp, Clock, Database, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';

export interface TraceStep {
  id: string;
  type: 'tool' | 'reasoning' | 'retrieval' | 'return_control';
  name: string;
  status: 'running' | 'success' | 'error';
  startTime: number;
  endTime?: number;
  duration?: number;
  input?: any;
  output?: any;
  error?: string;
  metadata?: {
    payloadSize?: number;
    tokenCount?: number;
    coldStart?: boolean;
  };
}

interface TraceTimelineProps {
  steps: TraceStep[];
  isRunning?: boolean;
}

export function TraceTimeline({ steps, isRunning = false }: TraceTimelineProps) {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());

  const toggleStep = (stepId: string) => {
    setExpandedSteps((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stepId)) {
        newSet.delete(stepId);
      } else {
        newSet.add(stepId);
      }
      return newSet;
    });
  };

  const getStepIcon = (step: TraceStep) => {
    switch (step.type) {
      case 'tool':
        return <Zap className="w-4 h-4" />;
      case 'retrieval':
        return <Database className="w-4 h-4" />;
      case 'reasoning':
        return <Clock className="w-4 h-4" />;
      case 'return_control':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'success':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'error':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return '...';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  if (steps.length === 0 && !isRunning) {
    return null;
  }

  return (
    <Card className="p-4 bg-gray-50 border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-orange-600" />
          Trace Timeline
          {isRunning && <Badge variant="outline" className="ml-2 bg-blue-50">Running</Badge>}
        </h4>
        <div className="text-xs text-gray-500">
          {steps.length} step{steps.length !== 1 ? 's' : ''}
        </div>
      </div>

      <ScrollArea className="h-[400px]">
        <div className="space-y-2">
          {steps.filter(step => step?.id).map((step, index) => {
            const isExpanded = expandedSteps.has(step.id);
            return (
              <div
                key={step.id}
                className="border rounded-lg bg-white overflow-hidden"
              >
                <button
                  onClick={() => toggleStep(step.id)}
                  className="w-full p-3 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2 min-w-[40px]">
                    <span className="text-xs font-mono text-gray-500">#{index + 1}</span>
                  </div>

                  <div className={`p-1.5 rounded ${getStatusColor(step.status)}`}>
                    {getStepIcon(step)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-900 truncate">
                        {step.name}
                      </span>
                      <Badge variant="outline" className="text-xs uppercase">
                        {step.type}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDuration(step.duration)}
                      </span>
                      {step.metadata?.payloadSize && (
                        <span>{formatSize(step.metadata.payloadSize)}</span>
                      )}
                      {step.metadata?.tokenCount && (
                        <span>{step.metadata.tokenCount} tokens</span>
                      )}
                      {step.metadata?.coldStart && (
                        <Badge variant="outline" className="text-xs bg-yellow-50">
                          Cold Start
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {step.status === 'success' && (
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                    )}
                    {step.status === 'error' && (
                      <AlertCircle className="w-4 h-4 text-red-600" />
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t bg-gray-50 p-3 space-y-3">
                    {step.input && (
                      <div>
                        <div className="text-xs font-semibold text-gray-700 mb-1">Input:</div>
                        <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">
                          {JSON.stringify(step.input, null, 2)}
                        </pre>
                      </div>
                    )}

                    {step.output && (
                      <div>
                        <div className="text-xs font-semibold text-gray-700 mb-1">Output:</div>
                        <pre className="text-xs bg-white p-2 rounded border overflow-x-auto max-h-[200px] overflow-y-auto">
                          {JSON.stringify(step.output, null, 2)}
                        </pre>
                      </div>
                    )}

                    {step.error && (
                      <div>
                        <div className="text-xs font-semibold text-red-700 mb-1">Error:</div>
                        <div className="text-xs bg-red-50 text-red-800 p-2 rounded border border-red-200">
                          {step.error}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-600">Start:</span>{' '}
                        <span className="font-mono">{new Date(step.startTime).toLocaleTimeString()}</span>
                      </div>
                      {step.endTime && (
                        <div>
                          <span className="text-gray-600">End:</span>{' '}
                          <span className="font-mono">{new Date(step.endTime).toLocaleTimeString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
}
