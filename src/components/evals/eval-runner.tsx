'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Play, Upload, Download } from 'lucide-react';

interface EvalCase {
  id: string;
  prompt: string;
  expectedResponse?: string;
  expectedTool?: string;
}

interface EvalRunnerProps {
  agentId: string;
  agentAliasId: string;
  onRunComplete?: (results: any[]) => void;
}

export function EvalRunner({ agentId, agentAliasId, onRunComplete }: EvalRunnerProps) {
  const [testCases, setTestCases] = useState<EvalCase[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [newCase, setNewCase] = useState({ prompt: '', expectedResponse: '' });

  const handleAddCase = () => {
    if (!newCase.prompt.trim()) return;

    const evalCase: EvalCase = {
      id: `case-${Date.now()}`,
      prompt: newCase.prompt,
      expectedResponse: newCase.expectedResponse || undefined,
    };

    setTestCases([...testCases, evalCase]);
    setNewCase({ prompt: '', expectedResponse: '' });
  };

  const handleUploadCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').slice(1); // Skip header
      
      const cases: EvalCase[] = lines
        .filter(line => line.trim())
        .map((line, index) => {
          const [prompt, expectedResponse] = line.split(',').map(s => s.trim());
          return {
            id: `case-${Date.now()}-${index}`,
            prompt,
            expectedResponse: expectedResponse || undefined,
          };
        });

      setTestCases([...testCases, ...cases]);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const csv = 'prompt,expected_response\n"What is the weather?","I need more information"\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eval-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunEvals = async () => {
    if (testCases.length === 0) {
      alert('Please add at least one test case');
      return;
    }

    setIsRunning(true);
    setProgress(0);

    try {
      const results = [];

      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        setProgress(((i + 1) / testCases.length) * 100);

        const response = await fetch(`/api/agents/${agentId}/invoke`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agentAliasId,
            sessionId: `eval-${testCase.id}`,
            inputText: testCase.prompt,
          }),
        });

        if (!response.ok) {
          results.push({
            testCase,
            success: false,
            error: 'Failed to invoke agent',
          });
          continue;
        }

        // Parse SSE response
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let agentResponse = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.type === 'chunk') {
                    agentResponse += data.text || '';
                  }
                } catch (err) {
                  // Ignore parse errors
                }
              }
            }
          }
        }

        // Auto-grade with simple matching or call Bedrock judge
        const passed = testCase.expectedResponse
          ? agentResponse.toLowerCase().includes(testCase.expectedResponse.toLowerCase())
          : true;

        results.push({
          testCase,
          success: true,
          passed,
          response: agentResponse,
          gradeReason: passed ? 'Response matches expected' : 'Response does not match expected',
        });
      }

      onRunComplete?.(results);
    } catch (error) {
      console.error('Error running evals:', error);
      alert('Failed to run evaluations');
    } finally {
      setIsRunning(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Test Cases</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
            <label>
              <input
                type="file"
                accept=".csv"
                onChange={handleUploadCSV}
                className="hidden"
              />
              <Button variant="outline" size="sm" asChild>
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload CSV
                </span>
              </Button>
            </label>
          </div>

          <div className="space-y-3">
            <div>
              <Label>Test Prompt</Label>
              <Textarea
                value={newCase.prompt}
                onChange={(e) => setNewCase({ ...newCase, prompt: e.target.value })}
                placeholder="What is the capital of France?"
                rows={2}
              />
            </div>

            <div>
              <Label>Expected Response (Optional)</Label>
              <Textarea
                value={newCase.expectedResponse}
                onChange={(e) => setNewCase({ ...newCase, expectedResponse: e.target.value })}
                placeholder="Paris"
                rows={2}
              />
            </div>

            <Button onClick={handleAddCase} className="w-full">
              Add Test Case
            </Button>
          </div>

          {testCases.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold mb-3">Test Cases ({testCases.length})</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {testCases.map((testCase, index) => (
                  <div key={testCase.id} className="p-3 bg-gray-50 rounded-lg border">
                    <div className="flex items-start gap-2">
                      <Badge variant="outline" className="shrink-0">#{index + 1}</Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 font-medium mb-1">{testCase.prompt}</p>
                        {testCase.expectedResponse && (
                          <p className="text-xs text-gray-600">
                            Expected: {testCase.expectedResponse}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTestCases(testCases.filter(c => c.id !== testCase.id))}
                        className="shrink-0"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <Button
            onClick={handleRunEvals}
            disabled={isRunning || testCases.length === 0}
            className="w-full bg-orange-600 hover:bg-orange-700"
          >
            <Play className="w-4 h-4 mr-2" />
            {isRunning ? `Running... ${Math.round(progress)}%` : `Run Evaluation (${testCases.length} cases)`}
          </Button>

          {isRunning && (
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-orange-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
