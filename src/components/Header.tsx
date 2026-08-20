import { useState } from 'react';
import type { UserRecord } from '../data/mockData';

interface HeaderProps {
  user: UserRecord;
  notifications?: Array<{ id: number; text: string }>;
}

export function Header({ user, notifications = [] }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="header">
      <div>
        <div className="header-title">SMOMS Operations Console</div>
        <div style={{ color: '#64748b', fontSize: '0.95rem' }}>Smart Maintenance & Operations Management System</div>
      </div>
      <div className="header-user" style={{ position: 'relative' }}>
        <div style={{ position: 'relative', marginRight: 12 }}>
          <button className="secondary" onClick={() => setIsOpen(!isOpen)} style={{ padding: '8px 12px' }}>
            Notifications ({notifications.length})
          </button>
          {isOpen && (
            <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: 'white', border: '1px solid #e2e8f0', borderRadius: 12, minWidth: 260, padding: 12, boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)', zIndex: 20 }}>
              <div style={{ fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>Notifications</div>
              {notifications.length === 0 ? (
                <div style={{ color: '#64748b' }}>No new notifications</div>
              ) : notifications.map(notification => (
                <div key={notification.id} style={{ padding: '8px 0', borderBottom: '1px solid #eef2f7', color: '#1e293b' }}>{notification.text}</div>
              ))}
            </div>
          )}
        </div>
        <div className="avatar">{user.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</div>
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{user.name}</div>
          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{user.role}</div>
        </div>
      </div>
    </header>
  );
}
