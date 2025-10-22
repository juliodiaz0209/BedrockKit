'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Node, Edge } from 'reactflow';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Play, Wrench, Settings } from 'lucide-react';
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
  const [showToolPalette, setShowToolPalette] = useState(true);
  const [showPropertiesPanel, setShowPropertiesPanel] = useState(true);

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
    <div className="min-h-screen bg-white">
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

      <main className="h-[calc(100vh-96px)] overflow-hidden">
        {/* Canvas full height below header; panels float inside */}
        <div className="relative h-full">
          {/* Full-screen Canvas */}
          <div className="absolute inset-0">
            <AgentCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={setNodes}
              onEdgesChange={setEdges}
              onNodeSelect={setSelectedNode}
            />
          </div>

          {/* Floating Agent Name panel - Top Center */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-[520px] max-w-[90vw]">
            <div className="bg-surface-card/95 backdrop-blur-sm border border-border-primary/50 shadow-2xl rounded-xl p-4">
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
                <div className="text-xs text-text-secondary space-y-1 min-w-[120px]">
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
            </div>
          </div>

          {/* Floating Tool Palette - Top Left */}
          {showToolPalette && (
            <div className="absolute inset-y-4 left-4 w-80 z-10 overflow-hidden">
              <div className="bg-surface-card/95 backdrop-blur-sm border border-border-primary/50 shadow-2xl rounded-xl h-full flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-border-primary/30 shrink-0">
                  <h3 className="font-semibold text-text-primary">Tools</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowToolPalette(false)}
                    className="text-text-tertiary hover:text-text-primary"
                  >
                    ×
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <ToolPalette onAddNode={handleAddNode} />
                </div>
              </div>
            </div>
          )}

          {/* Floating Properties Panel - Top Right */}
          {showPropertiesPanel && (
            <div className="absolute inset-y-4 right-4 w-80 z-10 overflow-hidden">
              <div className="bg-surface-card/95 backdrop-blur-sm border border-border-primary/50 shadow-2xl rounded-xl h-full flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-border-primary/30 shrink-0">
                  <h3 className="font-semibold text-text-primary">Properties</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPropertiesPanel(false)}
                    className="text-text-tertiary hover:text-text-primary"
                  >
                    ×
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
            <PropertiesPanel
              node={selectedNode}
              models={models}
              onNodeUpdate={handleNodeUpdate}
              onNodeDelete={handleNodeDelete}
            />
                </div>
              </div>
            </div>
          )}

          {/* Toggle Buttons - Bottom Left */}
          <div className="absolute bottom-4 left-4 z-10 flex gap-2">
            {!showToolPalette && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowToolPalette(true)}
                className="bg-surface-card/95 backdrop-blur-sm border-border-primary/50 shadow-lg"
              >
                <Wrench className="w-4 h-4 mr-2" />
                Tools
              </Button>
            )}
            {!showPropertiesPanel && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPropertiesPanel(true)}
                className="bg-surface-card/95 backdrop-blur-sm border-border-primary/50 shadow-lg"
              >
                <Settings className="w-4 h-4 mr-2" />
                Properties
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
