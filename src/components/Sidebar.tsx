import { NavLink } from 'react-router-dom';

interface SidebarProps {
  navItems: Array<{ label: string; path: string }>;
  activePath: string;
  onLogout?: () => void;
}

export function Sidebar({ navItems, activePath, onLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">SMOMS</div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink key={item.path} to={item.path} className={`nav-link ${activePath === item.path ? 'active' : ''}`}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      {onLogout && (
        <button className="secondary" onClick={onLogout} style={{ marginTop: 'auto' }}>Logout</button>
      )}
    </aside>
  );
}
