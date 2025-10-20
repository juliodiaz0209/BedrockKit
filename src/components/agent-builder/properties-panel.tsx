'use client';

import { useState, useEffect } from 'react';
import { Node } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trash2 } from 'lucide-react';

interface PropertiesPanelProps {
  node: Node | null;
  models: any[];
  onNodeUpdate: (nodeId: string, data: any) => void;
  onNodeDelete: (nodeId: string) => void;
}

export function PropertiesPanel({
  node,
  models,
  onNodeUpdate,
  onNodeDelete,
}: PropertiesPanelProps) {
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (node) {
      setFormData(node.data || {});
    }
  }, [node]);

  const handleUpdate = () => {
    if (node) {
      onNodeUpdate(node.id, formData);
    }
  };

  const handleDelete = () => {
    if (node && confirm('Delete this node?')) {
      onNodeDelete(node.id);
    }
  };

  if (!node) {
    return (
      <Card className="p-4 bg-gray-50">
        <div className="text-center text-gray-500 py-8">
          <p className="text-sm">Select a node to edit properties</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Properties</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4 mt-4">
          <div>
            <Label>Label</Label>
            <Input
              value={formData.label || ''}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="Enter label..."
            />
          </div>

          {node.type === 'agent' && (
            <>
              <div>
                <Label>Model</Label>
                <select
                  value={formData.modelId || ''}
                  onChange={(e) => setFormData({ ...formData, modelId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select model...</option>
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Instructions</Label>
                <Textarea
                  value={formData.instructions || ''}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="Define agent behavior..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.hasMemory || false}
                    onChange={(e) => setFormData({ ...formData, hasMemory: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm">Enable Memory</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.hasGuardrails || false}
                    onChange={(e) => setFormData({ ...formData, hasGuardrails: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                  />
                  <span className="text-sm">Enable Guardrails</span>
                </label>
              </div>
            </>
          )}

          {node.type === 'tool' && (
            <>
              <div>
                <Label>Tool Type</Label>
                <select
                  value={formData.toolType || 'lambda'}
                  onChange={(e) => setFormData({ ...formData, toolType: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="lambda">Lambda Function</option>
                  <option value="openapi">OpenAPI</option>
                  <option value="mcp">MCP Server</option>
                </select>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What does this tool do?"
                  rows={3}
                />
              </div>

              {formData.toolType === 'lambda' && (
                <div>
                  <Label>Lambda ARN</Label>
                  <Input
                    value={formData.lambdaArn || ''}
                    onChange={(e) => setFormData({ ...formData, lambdaArn: e.target.value })}
                    placeholder="arn:aws:lambda:..."
                  />
                </div>
              )}

              {formData.toolType === 'openapi' && (
                <div>
                  <Label>OpenAPI Schema URL</Label>
                  <Input
                    value={formData.openapiUrl || ''}
                    onChange={(e) => setFormData({ ...formData, openapiUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}

              {formData.toolType === 'mcp' && (
                <div>
                  <Label>MCP Server URL</Label>
                  <Input
                    value={formData.mcpUrl || ''}
                    onChange={(e) => setFormData({ ...formData, mcpUrl: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              )}
            </>
          )}

          {node.type === 'condition' && (
            <div>
              <Label>Condition Expression</Label>
              <Input
                value={formData.condition || ''}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                placeholder="e.g., response.confidence > 0.8"
              />
            </div>
          )}

          {node.type === 'knowledge' && (
            <>
              <div>
                <Label>Source</Label>
                <Input
                  value={formData.source || ''}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  placeholder="S3 bucket or KB ID"
                />
              </div>

              <div>
                <Label>Vector Store</Label>
                <select
                  value={formData.vectorStore || 'opensearch'}
                  onChange={(e) => setFormData({ ...formData, vectorStore: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="opensearch">OpenSearch</option>
                  <option value="pinecone">Pinecone</option>
                  <option value="bedrock">Bedrock KB</option>
                </select>
              </div>
            </>
          )}

          <Button onClick={handleUpdate} className="w-full">
            Update Node
          </Button>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4 mt-4">
          <div>
            <Label>Node ID</Label>
            <Input value={node.id} disabled className="bg-gray-100" />
          </div>

          <div>
            <Label>Node Type</Label>
            <Input value={node.type || 'unknown'} disabled className="bg-gray-100" />
          </div>

          <div className="pt-4 border-t">
            <Label className="mb-2 block">Raw Data (JSON)</Label>
            <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto max-h-[200px]">
              {JSON.stringify(formData, null, 2)}
            </pre>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
