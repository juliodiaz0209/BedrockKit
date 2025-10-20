'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';

export default function NewConnectorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<'LAMBDA' | 'OPENAPI' | 'MCP'>('LAMBDA');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    lambdaCode: '',
    openApiSchema: '',
    openApiUrl: '',
    mcpServerUrl: '',
    mcpToken: '',
  });

  const generateStub = async () => {
    try {
      const response = await fetch('/api/connectors/stub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: formData.name,
          description: formData.description,
        }),
      });

      const data = await response.json();
      setFormData(prev => ({ ...prev, lambdaCode: data.code }));
    } catch (error) {
      console.error('Error generating stub:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/connectors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, type }),
      });

      const data = await response.json();
      
      if (response.ok) {
        router.push('/dashboard/connectors');
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error creating connector:', error);
      alert('Failed to create connector');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
            BedrockKit
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Link href="/dashboard/connectors">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Connectors
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Add New Connector</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="type">Connector Type *</Label>
                <select
                  id="type"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  required
                >
                  <option value="LAMBDA">Lambda Function</option>
                  <option value="OPENAPI">OpenAPI Specification</option>
                  <option value="MCP">MCP Server</option>
                </select>
              </div>

              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Search Database"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Searches the product database for items"
                  rows={3}
                  required
                />
              </div>

              {type === 'LAMBDA' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="lambdaCode">Lambda Code *</Label>
                    <Button type="button" variant="outline" size="sm" onClick={generateStub}>
                      Generate Stub
                    </Button>
                  </div>
                  <Textarea
                    id="lambdaCode"
                    value={formData.lambdaCode}
                    onChange={(e) => setFormData({ ...formData, lambdaCode: e.target.value })}
                    placeholder="exports.handler = async (event) => { ... }"
                    rows={12}
                    className="font-mono text-xs"
                    required
                  />
                </div>
              )}

              {type === 'OPENAPI' && (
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
                      placeholder='{ "openapi": "3.0.0", ... }'
                      rows={12}
                      className="font-mono text-xs"
                      required
                    />
                  </div>
                </div>
              )}

              {type === 'MCP' && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="mcpServerUrl">MCP Server URL *</Label>
                    <Input
                      id="mcpServerUrl"
                      value={formData.mcpServerUrl}
                      onChange={(e) => setFormData({ ...formData, mcpServerUrl: e.target.value })}
                      placeholder="https://api.example.com/mcp"
                      required
                    />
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
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Creating...' : 'Create Connector'}
                </Button>
                <Link href="/dashboard/connectors" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
