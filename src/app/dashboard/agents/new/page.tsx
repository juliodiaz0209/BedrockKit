'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Node, Edge } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Play } from 'lucide-react';
import { AgentCanvas } from '@/components/agent-builder/canvas';
import { ToolPalette } from '@/components/agent-builder/tool-palette';
import { PropertiesPanel } from '@/components/agent-builder/properties-panel';

export default function NewAgentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [models, setModels] = useState<any[]>([]);
  const [agentName, setAgentName] = useState('');
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [tools, setTools] = useState<any[]>([]);

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await fetch('/api/models');
      const data = await response.json();
      setModels(data.models || []);
    } catch (error) {
      console.error('Error fetching models:', error);
    }
  };

  const handleAddNode = useCallback((type: string) => {
    const timestamp = Date.now();
    const newNode: Node = {
      id: `${type}-${timestamp}`,
      type,
      position: { 
        x: 250 + Math.random() * 300, 
        y: 100 + Math.random() * 300 
      },
      data: {
        label: `${type.charAt(0).toUpperCase() + type.slice(1)}`,
        aliasId: type === 'agent' ? `alias-${timestamp}` : undefined,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const handleNodeUpdate = useCallback((nodeId: string, data: any) => {
    setNodes((nds) =>
      nds.map((node) => (node.id === nodeId ? { ...node, data } : node))
    );
    setSelectedNode((node) => (node?.id === nodeId ? { ...node, data } : node));

    setTools((current) => {
      const withoutNode = current.filter((tool) => tool.nodeId !== nodeId);
      if (data.toolType) {
        return [...withoutNode, { nodeId, ...data }];
      }
      return withoutNode;
    });

  }, []);

  const handleNodeDelete = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
    setTools((current) => current.filter((tool) => tool.nodeId !== nodeId));
  }, []);

  const handleSave = async () => {
    if (!agentName.trim()) {
      alert('Please enter an agent name');
      return;
    }

    const agentNodes = nodes.filter((n) => n.type === 'agent');
    if (agentNodes.length === 0) {
      alert('Please add at least one Agent node');
      return;
    }

    const primaryAgent = agentNodes[0];
    if (!primaryAgent.data.modelId || !primaryAgent.data.instructions) {
      alert('Please configure the Agent node with a model and instructions');
      return;
    }

    setLoading(true);

    try {
    const config = {
        name: agentName,
        description: primaryAgent.data.label || '',
        instructions: primaryAgent.data.instructions,
        modelId: primaryAgent.data.modelId,
      guardrailId: primaryAgent.data.guardrailId,
      guardrailsEnabled: primaryAgent.data.hasGuardrails || false,
      memoryConfig: {
        shortTerm: primaryAgent.data.hasMemory || false,
        longTerm: primaryAgent.data.hasLongTerm || false,
      },
      tools: tools
        .filter((tool) => tool.toolType)
        .map((tool) => ({
          nodeId: tool.nodeId,
          name: tool.label || tool.nodeId,
          description: tool.description,
          type: tool.toolType?.toUpperCase(),
          lambdaArn: tool.lambdaArn,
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

      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      const data = await response.json();

      if (response.ok) {
        router.push(`/dashboard/agents/${data.agent.agentId}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error creating agent:', error);
      alert('Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = () => {
    if (!agentName.trim()) {
      alert('Please save the agent first');
      return;
    }
    handleSave();
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary mb-1">Agent Builder</h1>
              <p className="text-sm text-text-secondary">Create and configure custom AI agents with visual workflow builder</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleSave}
                disabled={loading}
                className="btn-primary hover-lift-glow"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? 'Saving...' : 'Save Agent'}
              </Button>
              <Button
                onClick={handleTest}
                disabled={loading}
                variant="outline"
                className="hover-lift-glow"
              >
                <Play className="w-4 h-4 mr-2" />
                Test
              </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="px-6 py-6 h-[calc(100vh-120px)]">
        <Link href="/dashboard/agents" className="focus-visible-ring keyboard-nav">
          <Button variant="ghost" className="mb-6 hover-lift-glow">
            <ArrowLeft className="w-5 h-5 mr-3" />
            Back to Agents
          </Button>
        </Link>

        <Card className="card-elevated hover-lift-glow p-4 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label htmlFor="agentName" className="text-text-primary font-medium text-sm">Agent Name</Label>
              <Input
                id="agentName"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="My Customer Service Agent"
                className="mt-1 bg-surface-elevated border-border-primary text-text-primary placeholder:text-text-tertiary focus:border-primary-500"
              />
            </div>
            <div className="text-xs text-text-secondary space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                Nodes: {nodes.length}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-accent-500 rounded-full"></span>
                Edges: {edges.length}
              </div>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-12 gap-3 h-[calc(100%-120px)]">
          <div className="col-span-2">
            <ToolPalette onAddNode={handleAddNode} />
          </div>

          <div className="col-span-8 h-full">
            <AgentCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={setNodes}
              onEdgesChange={setEdges}
              onNodeSelect={setSelectedNode}
            />
          </div>

          <div className="col-span-2 overflow-y-auto">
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
