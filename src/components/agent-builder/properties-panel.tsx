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
import { Switch } from '@/components/ui/switch';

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
      const initialData = node.data ? { ...node.data } : {};
      if (initialData.functionSchema && typeof initialData.functionSchema !== 'string') {
        try {
          initialData.functionSchema = JSON.stringify(initialData.functionSchema, null, 2);
        } catch {
          initialData.functionSchema = '';
        }
      }
      setFormData(initialData);
    } else {
      setFormData({});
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
      <div className="p-6">
        <div className="text-center text-text-tertiary py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
            <div className="w-8 h-8 bg-text-tertiary rounded-full"></div>
          </div>
          <p className="text-text-secondary">Select a node to edit properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          className="text-status-error hover:text-status-error/80 hover:bg-status-error/10 hover-lift-glow"
        >
          <Trash2 className="w-5 h-5" />
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 mt-6">
          <div>
            <Label className="text-text-primary font-medium">Label</Label>
            <Input
              value={formData.label || ''}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="Enter label..."
              className="mt-2 bg-surface-elevated border-border-primary text-text-primary placeholder:text-text-tertiary focus:border-primary-500"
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

              <div>
                <Label>Guardrail ID</Label>
                <Input
                  value={formData.guardrailId || ''}
                  onChange={(e) => setFormData({ ...formData, guardrailId: e.target.value })}
                  placeholder="gr-xxxxxxxx"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Enable Short-Term Memory</p>
                    <p className="text-xs text-gray-500">Stores session summary for continuity</p>
                  </div>
                  <Switch
                    checked={formData.hasMemory || false}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, hasMemory: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Enable Long-Term Memory</p>
                    <p className="text-xs text-gray-500">Requires knowledge base integration</p>
                  </div>
                  <Switch
                    checked={formData.hasLongTerm || false}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, hasLongTerm: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Enable Guardrails</p>
                    <p className="text-xs text-gray-500">Applies Bedrock Guardrails policies</p>
                  </div>
                  <Switch
                    checked={formData.hasGuardrails || false}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, hasGuardrails: checked })
                    }
                  />
                </div>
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
                  <div className="mt-3">
                    <Label>Function Schema (JSON)</Label>
                    <Textarea
                      value={typeof formData.functionSchema === 'string' ? formData.functionSchema : JSON.stringify(formData.functionSchema || {}, null, 2)}
                      onChange={(e) => setFormData({ ...formData, functionSchema: e.target.value })}
                      placeholder='{
  "functions": [
    {
      "name": "listTasks",
      "description": "List tasks from Notion",
      "parameters": {
        "type": "object",
        "properties": {
          "status": { "type": "string" }
        }
      }
    }
  ]
}'
                      rows={6}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {formData.toolType === 'openapi' && (
                <div className="space-y-3">
                  <div>
                    <Label>OpenAPI Schema URL</Label>
                    <Input
                      value={formData.openapiUrl || ''}
                      onChange={(e) => setFormData({ ...formData, openapiUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label>Schema JSON</Label>
                    <Textarea
                      value={formData.openapiSchema || ''}
                      onChange={(e) => setFormData({ ...formData, openapiSchema: e.target.value })}
                      placeholder='{ "openapi": "3.0.0", ... }'
                      rows={6}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {formData.toolType === 'mcp' && (
                <div className="space-y-3">
                  <div>
                    <Label>MCP Server URL</Label>
                    <Input
                      value={formData.mcpUrl || ''}
                      onChange={(e) => setFormData({ ...formData, mcpUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label>Auth Token (optional)</Label>
                    <Input
                      value={formData.mcpToken || ''}
                      onChange={(e) => setFormData({ ...formData, mcpToken: e.target.value })}
                      placeholder="Bearer ..."
                      type="password"
                    />
                  </div>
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

          <Button onClick={handleUpdate} className="w-full btn-primary hover-lift-glow">
            Update Node
          </Button>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4 mt-4">
          <div>
            <Label className="text-text-primary">Node ID</Label>
            <Input value={node.id} disabled className="bg-surface-elevated border-border-primary text-text-primary" />
          </div>

          <div>
            <Label className="text-text-primary">Node Type</Label>
            <Input value={node.type || 'unknown'} disabled className="bg-surface-elevated border-border-primary text-text-primary" />
          </div>

          {formData.aliasId && (
            <div>
              <Label className="text-text-primary">Alias</Label>
              <Input value={formData.aliasId} disabled className="bg-surface-elevated border-border-primary text-text-primary font-mono" />
            </div>
          )}

          <div className="pt-4 border-t border-border-primary">
            <Label className="mb-2 block text-text-primary">Raw Data (JSON)</Label>
            <pre className="text-xs bg-surface-elevated border border-border-primary text-text-primary p-3 rounded overflow-auto max-h-[200px]">
              {JSON.stringify(formData, null, 2)}
            </pre>
          </div>
        </TabsContent>
        </Tabs>
      </div>
    );
  }
