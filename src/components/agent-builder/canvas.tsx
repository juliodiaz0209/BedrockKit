'use client';

import { useCallback, useState } from 'react';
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
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdges = addEdge({ ...params, animated: true }, externalEdges);
      onEdgesChange?.(newEdges);
    },
    [externalEdges, onEdgesChange]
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
      const updatedNodes = applyNodeChanges(changes, externalNodes);

      if (selectedNode && !updatedNodes.some((node) => node.id === selectedNode.id)) {
        setSelectedNode(null);
        onNodeSelect?.(null);
      }

      onNodesChange?.(updatedNodes);
    },
    [externalNodes, onNodesChange, onNodeSelect, selectedNode]
  );

  const onEdgesChangeWrapper = useCallback(
    (changes: EdgeChange[]) => {
      const updatedEdges = applyEdgeChanges(changes, externalEdges);
      onEdgesChange?.(updatedEdges);
    },
    [externalEdges, onEdgesChange]
  );

  return (
    <div className="w-full h-full rounded-xl border-2 border-border-primary card-elevated" style={{ backgroundColor: '#111111' }}>
      <ReactFlow
        nodes={externalNodes}
        edges={externalEdges}
        onNodesChange={onNodesChangeWrapper}
        onEdgesChange={onEdgesChangeWrapper}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        className=""
        style={{ backgroundColor: '#111111' }}
      >
        <Background color="#f97316" gap={20} size={1} />
        <Controls className="bg-surface-elevated border-border-primary shadow-lg" />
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
          className="bg-surface-elevated border-border-primary shadow-lg"
        />
      </ReactFlow>
    </div>
  );
}
