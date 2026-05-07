import { useEffect, useMemo, useRef, useState } from 'react';

type ResourceCategory = 'Docker' | 'Kubernetes' | 'AWS';

type ResourceType =
  | 'Docker Container'
  | 'Docker Network'
  | 'Kubernetes Pod'
  | 'Kubernetes Service'
  | 'Kubernetes Ingress'
  | 'AWS EC2'
  | 'AWS S3'
  | 'AWS RDS'
  | 'AWS Lambda'
  | 'AWS VPC';

interface PaletteItem {
  id: string;
  label: string;
  category: ResourceCategory;
  type: ResourceType;
  color: string;
  icon: string;
}

interface NodeItem {
  id: string;
  type: ResourceType;
  category: ResourceCategory;
  label: string;
  x: number;
  y: number;
  color: string;
  icon: string;
}

const palette: PaletteItem[] = [
  { id: 'docker-container', label: 'Container', category: 'Docker', type: 'Docker Container', color: '#0db7ed', icon: '🐳' },
  { id: 'docker-network', label: 'Network', category: 'Docker', type: 'Docker Network', color: '#39c0ff', icon: '🧶' },
  { id: 'k8s-pod', label: 'Pod', category: 'Kubernetes', type: 'Kubernetes Pod', color: '#326de9', icon: '☸️' },
  { id: 'k8s-service', label: 'Service', category: 'Kubernetes', type: 'Kubernetes Service', color: '#4a76c0', icon: '🔗' },
  { id: 'k8s-ingress', label: 'Ingress', category: 'Kubernetes', type: 'Kubernetes Ingress', color: '#6d8bea', icon: '🌐' },
  { id: 'aws-ec2', label: 'EC2', category: 'AWS', type: 'AWS EC2', color: '#ff9900', icon: '🖥️' },
  { id: 'aws-s3', label: 'S3', category: 'AWS', type: 'AWS S3', color: '#f5a623', icon: '🧺' },
  { id: 'aws-rds', label: 'RDS', category: 'AWS', type: 'AWS RDS', color: '#ff6a00', icon: '🗄️' },
  { id: 'aws-lambda', label: 'Lambda', category: 'AWS', type: 'AWS Lambda', color: '#ffcb00', icon: '⚡' },
  { id: 'aws-vpc', label: 'VPC', category: 'AWS', type: 'AWS VPC', color: '#ffb000', icon: '🛣️' },
];

function App() {
  const [nodes, setNodes] = useState<NodeItem[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!draggingNodeId || !canvasRef.current) return;
      const canvasRect = canvasRef.current.getBoundingClientRect();
      const x = event.clientX - canvasRect.left - dragOffset.x;
      const y = event.clientY - canvasRect.top - dragOffset.y;

      setNodes((current) =>
        current.map((node) =>
          node.id === draggingNodeId
            ? {
                ...node,
                x: Math.max(0, Math.min(canvasRect.width - 120, x)),
                y: Math.max(0, Math.min(canvasRect.height - 80, y)),
              }
            : node
        )
      );
    };

    const handlePointerUp = () => {
      setDraggingNodeId(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingNodeId, dragOffset]);

  const handleDragStart = (event: React.DragEvent<HTMLDivElement>, paletteItem: PaletteItem) => {
    event.dataTransfer.setData('application/resource-type', JSON.stringify(paletteItem));
    event.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const payload = event.dataTransfer.getData('application/resource-type');
    if (!payload || !canvasRef.current) return;

    const dropped = JSON.parse(payload) as PaletteItem;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const x = event.clientX - canvasRect.left - 60;
    const y = event.clientY - canvasRect.top - 40;

    const newNode: NodeItem = {
      id: `${dropped.type.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      type: dropped.type,
      label: dropped.label,
      category: dropped.category,
      color: dropped.color,
      icon: dropped.icon,
      x: Math.max(0, Math.min(canvasRect.width - 120, x)),
      y: Math.max(0, Math.min(canvasRect.height - 80, y)),
    };

    setNodes((current) => [...current, newNode]);
    setSelectedNodeId(newNode.id);
  };

  const handleNodePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    node: NodeItem
  ) => {
    event.stopPropagation();
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;
    setDraggingNodeId(node.id);
    setDragOffset({ x: event.clientX - canvasRect.left - node.x, y: event.clientY - canvasRect.top - node.y });
    setSelectedNodeId(node.id);
  };

  const categoryGroups = useMemo(
    () => ['Docker', 'Kubernetes', 'AWS'] as ResourceCategory[],
    []
  );

  return (
    <div className="app-shell">
      <aside className="side-panel palette">
        <h2>Resource Palette</h2>
        <p>Drag a resource onto the canvas to create architecture elements.</p>
        {categoryGroups.map((category) => (
          <section key={category} className="palette-section">
            <h3>{category}</h3>
            <div className="palette-grid">
              {palette
                .filter((item) => item.category === category)
                .map((item) => (
                  <div
                    key={item.id}
                    className="palette-card"
                    draggable
                    onDragStart={(event) => handleDragStart(event, item)}
                    style={{ borderColor: item.color }}
                  >
                    <div className="palette-icon" style={{ backgroundColor: item.color }}>
                      {item.icon}
                    </div>
                    <div>
                      <strong>{item.label}</strong>
                      <div className="palette-type">{item.type}</div>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        ))}
      </aside>

      <main className="canvas-section">
        <div className="canvas-header">
          <div>
            <h1>Application Architecture Workspace</h1>
            <p>Drop resources here, then reposition them to map your architecture.</p>
          </div>
          <div className="canvas-counter">{nodes.length} resource(s)</div>
        </div>

        <div
          ref={canvasRef}
          className="canvas-board"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          onPointerDown={() => setSelectedNodeId(null)}
        >
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`canvas-node ${selectedNodeId === node.id ? 'selected' : ''}`}
              style={{ left: node.x, top: node.y, borderColor: node.color }}
              onPointerDown={(event) => handleNodePointerDown(event, node)}
            >
              <div className="node-icon" style={{ backgroundColor: node.color }}>
                {node.icon}
              </div>
              <div>
                <div className="node-label">{node.label}</div>
                <div className="node-type">{node.type}</div>
              </div>
            </div>
          ))}
          {nodes.length === 0 && (
            <div className="canvas-empty">
              Drag resources from the left palette into the workspace to begin.
            </div>
          )}
        </div>
      </main>

      <aside className="side-panel details-panel">
        <h2>Properties</h2>
        {selectedNode ? (
          <div className="details-card">
            <div className="details-row">
              <span className="details-key">Resource</span>
              <span>{selectedNode.label}</span>
            </div>
            <div className="details-row">
              <span className="details-key">Type</span>
              <span>{selectedNode.type}</span>
            </div>
            <div className="details-row">
              <span className="details-key">Category</span>
              <span>{selectedNode.category}</span>
            </div>
            <div className="details-row">
              <span className="details-key">Position</span>
              <span>{Math.round(selectedNode.x)}, {Math.round(selectedNode.y)}</span>
            </div>
            <div className="details-row">
              <span className="details-key">Color</span>
              <span>{selectedNode.color}</span>
            </div>
          </div>
        ) : (
          <div className="details-placeholder">
            Click or drag a node to inspect its properties.
          </div>
        )}
      </aside>
    </div>
  );
}

export default App;
