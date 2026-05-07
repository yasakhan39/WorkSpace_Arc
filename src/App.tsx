import { useEffect, useMemo, useRef, useState } from 'react';

type ResourceCategory = 'Docker' | 'Kubernetes' | 'AWS' | 'Messaging' | 'Observability' | 'Security' | 'DevOps';

type ResourceType =
  | 'Docker Container'
  | 'Docker Network'
  | 'Docker Volume'
  | 'Docker Compose Service'
  | 'Kubernetes Pod'
  | 'Kubernetes Deployment'
  | 'Kubernetes StatefulSet'
  | 'Kubernetes DaemonSet'
  | 'Kubernetes Service'
  | 'Kubernetes Ingress'
  | 'Kubernetes ConfigMap'
  | 'Kubernetes Secret'
  | 'Kubernetes Namespace'
  | 'AWS EC2'
  | 'AWS ECS'
  | 'AWS EKS'
  | 'AWS Fargate'
  | 'AWS Lambda'
  | 'AWS S3'
  | 'AWS RDS'
  | 'AWS DynamoDB'
  | 'AWS ElastiCache'
  | 'AWS EFS'
  | 'AWS VPC'
  | 'AWS ALB'
  | 'AWS API Gateway'
  | 'AWS Route 53'
  | 'AWS SNS'
  | 'AWS SQS'
  | 'AWS EventBridge'
  | 'AWS Kinesis'
  | 'AWS CloudWatch'
  | 'AWS X-Ray'
  | 'AWS IAM Role'
  | 'AWS Secrets Manager'
  | 'AWS WAF'
  | 'AWS Cognito'
  | 'AWS CloudFront'
  | 'Kafka Cluster'
  | 'RabbitMQ'
  | 'Message Queue'
  | 'Prometheus'
  | 'Grafana'
  | 'ELK Stack'
  | 'OpenTelemetry'
  | 'Vault'
  | 'CI/CD Pipeline'
  | 'Git Repository'
  | 'Container Registry';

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
  { id: 'docker-volume', label: 'Volume', category: 'Docker', type: 'Docker Volume', color: '#2c7a7b', icon: '📦' },
  { id: 'docker-compose', label: 'Compose Service', category: 'Docker', type: 'Docker Compose Service', color: '#38b2ac', icon: '🧩' },
  { id: 'k8s-pod', label: 'Pod', category: 'Kubernetes', type: 'Kubernetes Pod', color: '#326de9', icon: '☸️' },
  { id: 'k8s-deployment', label: 'Deployment', category: 'Kubernetes', type: 'Kubernetes Deployment', color: '#2563eb', icon: '🚀' },
  { id: 'k8s-statefulset', label: 'StatefulSet', category: 'Kubernetes', type: 'Kubernetes StatefulSet', color: '#4f46e5', icon: '🧱' },
  { id: 'k8s-daemonset', label: 'DaemonSet', category: 'Kubernetes', type: 'Kubernetes DaemonSet', color: '#4338ca', icon: '⚙️' },
  { id: 'k8s-service', label: 'Service', category: 'Kubernetes', type: 'Kubernetes Service', color: '#4a76c0', icon: '🔗' },
  { id: 'k8s-ingress', label: 'Ingress', category: 'Kubernetes', type: 'Kubernetes Ingress', color: '#6d8bea', icon: '🌐' },
  { id: 'k8s-configmap', label: 'ConfigMap', category: 'Kubernetes', type: 'Kubernetes ConfigMap', color: '#0f766e', icon: '🗂️' },
  { id: 'k8s-secret', label: 'Secret', category: 'Kubernetes', type: 'Kubernetes Secret', color: '#0f172a', icon: '🔒' },
  { id: 'k8s-namespace', label: 'Namespace', category: 'Kubernetes', type: 'Kubernetes Namespace', color: '#334155', icon: '📁' },
  { id: 'aws-ec2', label: 'EC2', category: 'AWS', type: 'AWS EC2', color: '#ff9900', icon: '🖥️' },
  { id: 'aws-ecs', label: 'ECS', category: 'AWS', type: 'AWS ECS', color: '#f7931e', icon: '📦' },
  { id: 'aws-eks', label: 'EKS', category: 'AWS', type: 'AWS EKS', color: '#2d6cdf', icon: '☸️' },
  { id: 'aws-fargate', label: 'Fargate', category: 'AWS', type: 'AWS Fargate', color: '#ffb347', icon: '🔥' },
  { id: 'aws-lambda', label: 'Lambda', category: 'AWS', type: 'AWS Lambda', color: '#ffcb00', icon: '⚡' },
  { id: 'aws-s3', label: 'S3', category: 'AWS', type: 'AWS S3', color: '#f5a623', icon: '🧺' },
  { id: 'aws-rds', label: 'RDS', category: 'AWS', type: 'AWS RDS', color: '#ff6a00', icon: '🗄️' },
  { id: 'aws-dynamodb', label: 'DynamoDB', category: 'AWS', type: 'AWS DynamoDB', color: '#ff8f00', icon: '🧠' },
  { id: 'aws-elasticache', label: 'ElastiCache', category: 'AWS', type: 'AWS ElastiCache', color: '#d97706', icon: '⚡' },
  { id: 'aws-efs', label: 'EFS', category: 'AWS', type: 'AWS EFS', color: '#fb923c', icon: '🗃️' },
  { id: 'aws-vpc', label: 'VPC', category: 'AWS', type: 'AWS VPC', color: '#ffb000', icon: '🛣️' },
  { id: 'aws-alb', label: 'ALB', category: 'AWS', type: 'AWS ALB', color: '#f97316', icon: '🧷' },
  { id: 'aws-api-gateway', label: 'API Gateway', category: 'AWS', type: 'AWS API Gateway', color: '#fb7185', icon: '🛣️' },
  { id: 'aws-route53', label: 'Route 53', category: 'AWS', type: 'AWS Route 53', color: '#f97316', icon: '🌐' },
  { id: 'aws-sns', label: 'SNS', category: 'AWS', type: 'AWS SNS', color: '#f97316', icon: '📢' },
  { id: 'aws-sqs', label: 'SQS', category: 'AWS', type: 'AWS SQS', color: '#ea580c', icon: '📥' },
  { id: 'aws-eventbridge', label: 'EventBridge', category: 'AWS', type: 'AWS EventBridge', color: '#fb923c', icon: '🌉' },
  { id: 'aws-kinesis', label: 'Kinesis', category: 'AWS', type: 'AWS Kinesis', color: '#f59e0b', icon: '📡' },
  { id: 'aws-cloudwatch', label: 'CloudWatch', category: 'AWS', type: 'AWS CloudWatch', color: '#0ea5e9', icon: '⌚' },
  { id: 'aws-xray', label: 'X-Ray', category: 'AWS', type: 'AWS X-Ray', color: '#0d9488', icon: '🔍' },
  { id: 'aws-iam', label: 'IAM Role', category: 'AWS', type: 'AWS IAM Role', color: '#f59e0b', icon: '🛡️' },
  { id: 'aws-secrets', label: 'Secrets Manager', category: 'AWS', type: 'AWS Secrets Manager', color: '#fbbf24', icon: '🔑' },
  { id: 'aws-waf', label: 'WAF', category: 'AWS', type: 'AWS WAF', color: '#0f766e', icon: '🛡️' },
  { id: 'aws-cognito', label: 'Cognito', category: 'AWS', type: 'AWS Cognito', color: '#f97316', icon: '👥' },
  { id: 'aws-cloudfront', label: 'CloudFront', category: 'AWS', type: 'AWS CloudFront', color: '#f59e0b', icon: '📦' },
  { id: 'kafka-cluster', label: 'Kafka Cluster', category: 'Messaging', type: 'Kafka Cluster', color: '#7c3aed', icon: '🎛️' },
  { id: 'rabbitmq', label: 'RabbitMQ', category: 'Messaging', type: 'RabbitMQ', color: '#e76f51', icon: '🐇' },
  { id: 'message-queue', label: 'Message Queue', category: 'Messaging', type: 'Message Queue', color: '#f97316', icon: '📬' },
  { id: 'prometheus', label: 'Prometheus', category: 'Observability', type: 'Prometheus', color: '#f97316', icon: '📊' },
  { id: 'grafana', label: 'Grafana', category: 'Observability', type: 'Grafana', color: '#fb7185', icon: '📈' },
  { id: 'elk-stack', label: 'ELK Stack', category: 'Observability', type: 'ELK Stack', color: '#0ea5e9', icon: '🧠' },
  { id: 'opentelemetry', label: 'OpenTelemetry', category: 'Observability', type: 'OpenTelemetry', color: '#22c55e', icon: '🚥' },
  { id: 'vault', label: 'Vault', category: 'Security', type: 'Vault', color: '#0f172a', icon: '🔐' },
  { id: 'cicd-pipeline', label: 'CI/CD Pipeline', category: 'DevOps', type: 'CI/CD Pipeline', color: '#047857', icon: '🔁' },
  { id: 'git-repo', label: 'Git Repository', category: 'DevOps', type: 'Git Repository', color: '#0f172a', icon: '🗃️' },
  { id: 'container-registry', label: 'Container Registry', category: 'DevOps', type: 'Container Registry', color: '#2563eb', icon: '📦' },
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
    () => ['Docker', 'Kubernetes', 'AWS', 'Messaging', 'Observability', 'Security', 'DevOps'] as ResourceCategory[],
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
