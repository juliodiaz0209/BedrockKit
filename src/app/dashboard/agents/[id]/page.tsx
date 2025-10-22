'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AgentCanvas } from '@/components/agent-builder/canvas';
import { ToolPalette } from '@/components/agent-builder/tool-palette';
import { PropertiesPanel } from '@/components/agent-builder/properties-panel';

interface AgentRecord {
  agentId: string;
  aliasId: string;
  name: string;
  description?: string;
  instructions: string;
  modelId: string;
  guardrailId?: string;
  guardrailsEnabled?: boolean;
  memoryConfig?: {
    shortTerm?: boolean;
    longTerm?: boolean;
  };
  canvas: {
    nodes: Node[];
    edges: Edge[];
  };
  tools?: any[];
}

export default function EditAgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [models, setModels] = useState<any[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [agentMeta, setAgentMeta] = useState<{ name: string; aliasId?: string }>({ name: '' });
  const [toolConfigs, setToolConfigs] = useState<Record<string, any>>({});

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [agentRes, modelsRes] = await Promise.all([
        fetch(`/api/agents/${id}`),
        fetch('/api/models'),
      ]);

      const agentJson = await agentRes.json();
      const modelsJson = await modelsRes.json();
      setModels(modelsJson.models || []);

      if (agentRes.ok && agentJson.agent) {
        const agent: AgentRecord = agentJson.agent;
        setAgentMeta({ name: agent.name, aliasId: agent.aliasId });
        setNodes(
          (agent.canvas?.nodes || []).map((node) => ({
            ...node,
            data: {
              ...node.data,
              aliasId: node.type === 'agent' ? agent.aliasId : node.data?.aliasId,
              guardrailId: node.type === 'agent' ? agent.guardrailId : node.data?.guardrailId,
              hasGuardrails: node.type === 'agent' ? agent.guardrailsEnabled : node.data?.hasGuardrails,
              hasMemory: node.type === 'agent' ? agent.memoryConfig?.shortTerm : node.data?.hasMemory,
              hasLongTerm: node.type === 'agent' ? agent.memoryConfig?.longTerm : node.data?.hasLongTerm,
              instructions: node.type === 'agent' ? agent.instructions : node.data?.instructions,
              modelId: node.type === 'agent' ? agent.modelId : node.data?.modelId,
            },
          }))
        );
        setEdges(agent.canvas?.edges || []);

        const toolMap: Record<string, any> = {};
        (agent.tools || []).forEach((tool) => {
          if (tool.nodeId) {
            toolMap[tool.nodeId] = tool;
          }
        });
        setToolConfigs(toolMap);
      }
    } catch (error) {
      console.error('Error loading agent:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeUpdate = (nodeId: string, data: any) => {
    setNodes((prev) => prev.map((node) => (node.id === nodeId ? { ...node, data } : node)));
    setSelectedNode((prev) => (prev?.id === nodeId ? { ...prev, data } : prev));

    if (data.toolType) {
      setToolConfigs((prev) => ({
        ...prev,
        [nodeId]: { nodeId, ...data },
      }));
    }
  };

  const handleNodeDelete = (nodeId: string) => {
    setNodes((prev) => prev.filter((node) => node.id !== nodeId));
    setEdges((prev) => prev.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
    setToolConfigs((prev) => {
      const next = { ...prev };
      delete next[nodeId];
      return next;
    });
  };

  const handleSave = async () => {
    const agentNode = nodes.find((node) => node.type === 'agent');
    if (!agentNode) {
      alert('Add an agent node before saving');
      return;
    }

    if (!agentMeta.name.trim()) {
      alert('Agent name is required');
      return;
    }

    if (!agentNode.data?.modelId || !agentNode.data?.instructions) {
      alert('Configure the agent node with model and instructions');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: agentMeta.name,
        description: agentNode.data?.label,
        instructions: agentNode.data?.instructions,
        modelId: agentNode.data?.modelId,
        guardrailId: agentNode.data?.guardrailId,
        guardrailsEnabled: agentNode.data?.hasGuardrails,
        memoryConfig: {
          shortTerm: agentNode.data?.hasMemory,
          longTerm: agentNode.data?.hasLongTerm,
        },
        tools: Object.values(toolConfigs).map((tool: any) => ({
          nodeId: tool.nodeId,
          name: tool.label || tool.nodeId,
          description: tool.description,
          type: tool.toolType?.toUpperCase(),
          lambdaArn: tool.lambdaArn,
          functionSchema: tool.functionSchema,
          openApiSchema: tool.openapiSchema,
          openapiUrl: tool.openapiUrl,
          mcpServerUrl: tool.mcpUrl,
          mcpToken: tool.mcpToken,
        })),
        canvas: {
          nodes,
          edges,
        },
      };

      const response = await fetch(`/api/agents/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update agent');
      }

      const updated = await response.json();
      setAgentMeta((meta) => ({ ...meta, aliasId: updated?.aliasId || meta.aliasId }));
      router.push('/dashboard/agents');
    } catch (error: any) {
      console.error('Error saving agent:', error);
      alert(error.message || 'Failed to save agent');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50 flex items-center justify-center">
        <p className="text-gray-500">Loading agent configuration...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">
            BedrockKit
          </Link>
          <Button onClick={handleSave} disabled={saving} className="bg-orange-600 hover:bg-orange-700">
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-6 h-[calc(100vh-80px)]">
        <div className="flex items-center gap-2 mb-4">
          <Link href="/dashboard/agents">
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          {agentMeta.aliasId && (
            <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-mono">
              Alias: {agentMeta.aliasId}
            </span>
          )}
        </div>

        <Card className="p-4 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label htmlFor="agentName">Agent Name</Label>
              <Input
                id="agentName"
                value={agentMeta.name}
                onChange={(e) => setAgentMeta((meta) => ({ ...meta, name: e.target.value }))}
                placeholder="Customer Support Agent"
                className="mt-1"
              />
            </div>
            <div className="text-sm text-gray-600">
              <div>Nodes: {nodes.length}</div>
              <div>Edges: {edges.length}</div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-12 gap-4 h-[calc(100%-120px)]">
          <div className="col-span-2">
            <ToolPalette
              onAddNode={(type) => {
                const timestamp = Date.now();
                const newNode: Node = {
                  id: `${type}-${timestamp}`,
                  type,
                  position: { x: 250 + Math.random() * 300, y: 100 + Math.random() * 300 },
                  data: {
                    label: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
                    aliasId: type === 'agent' ? agentMeta.aliasId : undefined,
                  },
                };
                setNodes((prev) => [...prev, newNode]);
              }}
            />
          </div>

          <div className="col-span-7 h-full">
            <AgentCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={setNodes}
              onEdgesChange={setEdges}
              onNodeSelect={setSelectedNode}
            />
          </div>

          <div className="col-span-3 overflow-y-auto">
            <PropertiesPanel
              node={selectedNode}
              models={models}
              onNodeUpdate={handleNodeUpdate}
              onNodeDelete={handleNodeDelete}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

