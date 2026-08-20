interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const lower = status.toLowerCase();
  
  if (lower.includes('reject')) {
    return <span className="badge badge-danger" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>Ticket Rejected</span>;
  }
  if (lower.includes('closed') || lower.includes('resolved')) {
    return <span className="badge badge-success" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>Ticket Closed</span>;
  }
  if (lower.includes('progress')) {
    return <span className="badge badge-info" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>In Progress</span>;
  }
  return <span className="badge badge-warning" style={{ background: '#fffbe6', color: '#d97706', border: '1px solid #fef08a', padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 600 }}>Pending</span>;
}
