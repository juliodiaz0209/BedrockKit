'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Zap, Globe, Wrench, Upload } from 'lucide-react';

interface ConnectorFormProps {
  onSubmit: (connector: any) => Promise<void>;
  onCancel: () => void;
}

export function ConnectorForm({ onSubmit, onCancel }: ConnectorFormProps) {
  const [type, setType] = useState<'lambda' | 'openapi' | 'mcp'>('lambda');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    lambdaArn: '',
    openApiSchema: '',
    openApiUrl: '',
    mcpServerUrl: '',
    mcpToken: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const connector = {
        name: formData.name,
        description: formData.description,
        type,
        ...(type === 'lambda' && { lambdaArn: formData.lambdaArn }),
        ...(type === 'openapi' && {
          openApiSchema: formData.openApiSchema,
          apiUrl: formData.openApiUrl,
        }),
        ...(type === 'mcp' && {
          mcpServerUrl: formData.mcpServerUrl,
          mcpToken: formData.mcpToken,
        }),
      };

      await onSubmit(connector);
    } catch (error) {
      console.error('Error creating connector:', error);
      alert('Failed to create connector');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStub = () => {
    // Generate Lambda stub code
    const stubCode = `
// Auto-generated Lambda function stub
export const handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));
  
  const { apiPath, parameters } = event;
  
  try {
    // TODO: Implement your tool logic here
    
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: 'Success',
        result: {}
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error.message
      })
    };
  }
};
`;
    
    const blob = new Blob([stubCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.name || 'function'}-stub.js`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Connector</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label>Connector Type</Label>
            <Tabs value={type} onValueChange={(v) => setType(v as any)} className="mt-2">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="lambda">
                  <Zap className="w-4 h-4 mr-2" />
                  Lambda
                </TabsTrigger>
                <TabsTrigger value="openapi">
                  <Globe className="w-4 h-4 mr-2" />
                  OpenAPI
                </TabsTrigger>
                <TabsTrigger value="mcp">
                  <Wrench className="w-4 h-4 mr-2" />
                  MCP Server
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div>
            <Label htmlFor="name">Connector Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="my-tool-connector"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What does this connector do?"
              rows={3}
              required
            />
          </div>

          {type === 'lambda' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="lambdaArn">Lambda Function ARN *</Label>
                <Input
                  id="lambdaArn"
                  value={formData.lambdaArn}
                  onChange={(e) => setFormData({ ...formData, lambdaArn: e.target.value })}
                  placeholder="arn:aws:lambda:us-east-1:123456789012:function:my-function"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  The ARN of your Lambda function
                </p>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Zap className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900 mb-1">Need a Lambda function?</h4>
                    <p className="text-sm text-blue-700 mb-3">
                      Download a starter stub and deploy it to AWS Lambda
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleGenerateStub}
                      className="bg-white"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Generate Stub Code
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === 'openapi' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="openApiUrl">API Base URL *</Label>
                <Input
                  id="openApiUrl"
                  value={formData.openApiUrl}
                  onChange={(e) => setFormData({ ...formData, openApiUrl: e.target.value })}
                  placeholder="https://api.example.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="openApiSchema">OpenAPI Schema (JSON) *</Label>
                <Textarea
                  id="openApiSchema"
                  value={formData.openApiSchema}
                  onChange={(e) => setFormData({ ...formData, openApiSchema: e.target.value })}
                  placeholder='{"openapi": "3.0.0", "info": {...}, "paths": {...}}'
                  rows={8}
                  className="font-mono text-xs"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Paste your OpenAPI 3.0 specification
                </p>
              </div>
            </div>
          )}

          {type === 'mcp' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="mcpServerUrl">MCP Server URL *</Label>
                <Input
                  id="mcpServerUrl"
                  value={formData.mcpServerUrl}
                  onChange={(e) => setFormData({ ...formData, mcpServerUrl: e.target.value })}
                  placeholder="https://mcp.example.com"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  The URL of your Model Context Protocol server
                </p>
              </div>

              <div>
                <Label htmlFor="mcpToken">Authentication Token (Optional)</Label>
                <Input
                  id="mcpToken"
                  type="password"
                  value={formData.mcpToken}
                  onChange={(e) => setFormData({ ...formData, mcpToken: e.target.value })}
                  placeholder="Bearer token or API key"
                />
              </div>

              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <Wrench className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-medium text-purple-900 mb-1">About MCP</h4>
                    <p className="text-sm text-purple-700">
                      Model Context Protocol allows agents to interact with external tools
                      and data sources in a standardized way. Your MCP server should implement
                      the protocol specification.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4 border-t">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-600 hover:bg-orange-700"
            >
              {loading ? 'Creating...' : 'Create Connector'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
