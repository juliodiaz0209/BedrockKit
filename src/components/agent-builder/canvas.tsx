'use client';

import { useCallback, useState, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Connection,
  NodeChange,
  EdgeChange,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Background,
  Controls,
  MiniMap,
  NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { AgentNode } from './nodes/agent-node';
import { ToolNode } from './nodes/tool-node';
import { ConditionNode } from './nodes/condition-node';
import { KnowledgeNode } from './nodes/knowledge-node';

const nodeTypes: NodeTypes = {
  agent: AgentNode,
  tool: ToolNode,
  condition: ConditionNode,
  knowledge: KnowledgeNode,
};

interface AgentCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
  onNodeSelect?: (node: Node | null) => void;
}

export function AgentCanvas({
  nodes: externalNodes,
  edges: externalEdges,
  onNodesChange,
  onEdgesChange,
  onNodeSelect,
}: AgentCanvasProps) {
  const [nodes, setNodes] = useState<Node[]>(externalNodes);
  const [edges, setEdges] = useState<Edge[]>(externalEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  // Sync external nodes/edges with internal state
  useEffect(() => {
    setNodes(externalNodes);
  }, [externalNodes, setNodes]);

  useEffect(() => {
    setEdges(externalEdges);
  }, [externalEdges, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => {
        const newEdges = addEdge({ ...params, animated: true }, eds);
        onEdgesChange?.(newEdges);
        return newEdges;
      });
    },
    [onEdgesChange]
  );

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node);
      onNodeSelect?.(node);
    },
    [onNodeSelect]
  );

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
    onNodeSelect?.(null);
  }, [onNodeSelect]);

  const onNodesChangeWrapper = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) => {
        const updatedNodes = applyNodeChanges(changes, nds);

        if (selectedNode && !updatedNodes.some((node) => node.id === selectedNode.id)) {
          setSelectedNode(null);
          onNodeSelect?.(null);
        }

        onNodesChange?.(updatedNodes);
        return updatedNodes;
      });
    },
    [onNodesChange, onNodeSelect, selectedNode]
  );

  const onEdgesChangeWrapper = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => {
        const updatedEdges = applyEdgeChanges(changes, eds);
        onEdgesChange?.(updatedEdges);
        return updatedEdges;
      });
    },
    [onEdgesChange]
  );

  return (
    <div className="w-full h-full bg-gray-50 rounded-lg border-2 border-gray-200">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChangeWrapper}
        onEdgesChange={onEdgesChangeWrapper}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gradient-to-br from-orange-50/50 via-white to-pink-50/50"
      >
        <Background color="#f97316" gap={20} size={1} />
        <Controls className="bg-white border-orange-200" />
        <MiniMap
          nodeColor={(node) => {
            switch (node.type) {
              case 'agent':
                return '#f97316';
              case 'tool':
                return '#ec4899';
              case 'condition':
                return '#8b5cf6';
              case 'knowledge':
                return '#06b6d4';
              default:
                return '#94a3b8';
            }
          }}
          className="bg-white border-orange-200"
        />
      </ReactFlow>
    </div>
  );
}
