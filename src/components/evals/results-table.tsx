'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, XCircle, Clock, Zap, DollarSign } from 'lucide-react';

interface EvalResult {
  testCase: {
    id: string;
    prompt: string;
    expectedResponse?: string;
  };
  success: boolean;
  passed?: boolean;
  response?: string;
  error?: string;
  gradeReason?: string;
  metadata?: {
    latency?: number;
    tokenCount?: number;
    cost?: number;
    toolsUsed?: string[];
  };
}

interface ResultsTableProps {
  results: EvalResult[];
}

export function ResultsTable({ results }: ResultsTableProps) {
  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed && r.success).length;
  const errorCount = results.filter(r => !r.success).length;
  const accuracy = results.length > 0 ? (passedCount / results.length) * 100 : 0;

  const avgLatency = results
    .filter(r => r.metadata?.latency)
    .reduce((acc, r) => acc + (r.metadata?.latency || 0), 0) / results.length;

  const totalTokens = results.reduce((acc, r) => acc + (r.metadata?.tokenCount || 0), 0);
  const totalCost = results.reduce((acc, r) => acc + (r.metadata?.cost || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">{accuracy.toFixed(1)}%</div>
            <div className="text-xs text-gray-500 mt-1">
              {passedCount} / {results.length} passed
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Avg Latency</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {avgLatency ? `${avgLatency.toFixed(0)}ms` : 'N/A'}
            </div>
            <div className="text-xs text-gray-500 mt-1">per test case</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-gray-600">Total Tokens</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {totalTokens.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {(totalTokens / results.length).toFixed(0)} avg
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Est. Cost</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              ${totalCost.toFixed(4)}
            </div>
            <div className="text-xs text-gray-500 mt-1">total</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Results</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3">
              {results.map((result, index) => (
                <div
                  key={result.testCase.id}
                  className="p-4 border rounded-lg bg-white hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <Badge variant="outline" className="shrink-0">#{index + 1}</Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {result.testCase.prompt}
                        </p>
                        {result.testCase.expectedResponse && (
                          <p className="text-xs text-gray-600">
                            Expected: {result.testCase.expectedResponse}
                          </p>
                        )}
                      </div>
                    </div>

                    {result.success && result.passed && (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Passed
                      </Badge>
                    )}
                    {result.success && !result.passed && (
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <XCircle className="w-3 h-3 mr-1" />
                        Failed
                      </Badge>
                    )}
                    {!result.success && (
                      <Badge className="bg-red-100 text-red-800">
                        <XCircle className="w-3 h-3 mr-1" />
                        Error
                      </Badge>
                    )}
                  </div>

                  {result.response && (
                    <div className="mb-2">
                      <div className="text-xs font-semibold text-gray-700 mb-1">Response:</div>
                      <div className="text-sm bg-gray-50 p-2 rounded border">
                        {result.response}
                      </div>
                    </div>
                  )}

                  {result.error && (
                    <div className="mb-2">
                      <div className="text-xs font-semibold text-red-700 mb-1">Error:</div>
                      <div className="text-sm bg-red-50 text-red-800 p-2 rounded border border-red-200">
                        {result.error}
                      </div>
                    </div>
                  )}

                  {result.gradeReason && (
                    <div className="text-xs text-gray-600 mb-2">
                      <strong>Reason:</strong> {result.gradeReason}
                    </div>
                  )}

                  {result.metadata && (
                    <div className="flex gap-4 text-xs text-gray-600">
                      {result.metadata.latency && (
                        <span>⏱️ {result.metadata.latency}ms</span>
                      )}
                      {result.metadata.tokenCount && (
                        <span>🔤 {result.metadata.tokenCount} tokens</span>
                      )}
                      {result.metadata.cost && (
                        <span>💰 ${result.metadata.cost.toFixed(4)}</span>
                      )}
                      {result.metadata.toolsUsed && result.metadata.toolsUsed.length > 0 && (
                        <span>🔧 {result.metadata.toolsUsed.join(', ')}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
