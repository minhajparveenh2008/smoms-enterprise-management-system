interface PriorityBadgeProps {
  priority: string;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const lower = priority.toLowerCase();
  if (lower.includes('high')) {
    return <span className="badge badge-danger">{priority}</span>;
  }
  if (lower.includes('medium')) {
    return <span className="badge badge-warning">{priority}</span>;
  }
  return <span className="badge badge-success">{priority}</span>;
}
