import { NODES } from "@/lib/nodes/nodeConfig";
import type { NodeId } from "@/types/spatial";
import { PeripheralNode } from "@/components/nodes/PeripheralNode";

type NodeLayerProps = {
  activeNodeIds: NodeId[];
  burstNodeId?: NodeId | null;
  burstKey?: number;
  onNodeClick: (nodeId: NodeId, element: HTMLElement) => void;
};

export function NodeLayer({
  activeNodeIds,
  burstNodeId,
  burstKey = 0,
  onNodeClick,
}: NodeLayerProps) {
  return (
    <div className="node-layer transition-opacity duration-500">
      {NODES.map((node) => (
        <PeripheralNode
          key={node.id}
          node={node}
          active={activeNodeIds.includes(node.id)}
          burstKey={burstNodeId === node.id ? burstKey : 0}
          onClick={onNodeClick}
        />
      ))}
    </div>
  );
}
