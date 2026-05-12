import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarDays, BarChart2, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin/dashboard', icon: <LayoutDashboard size={16} />, label: 'Overview' },
  { to: '/admin/users',     icon: <Users size={16} />,           label: 'User Management' },
  { to: '/admin/events',    icon: <CalendarDays size={16} />,    label: 'All Events' },
  { to: '/admin/reports',   icon: <BarChart2 size={16} />,       label: 'Reports' },
];

export default function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() : 'A';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🇷🇼</div>
        <div>
          <div className="sidebar-logo-text">GMS Admin</div>
          <div className="sidebar-logo-sub">Control Panel</div>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">Admin Panel</div>
        {NAV.map(item => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            {item.icon}{item.label}
          </NavLink>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={() => { logout(); navigate('/login'); }} title="Logout">
          <div className="avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name ?? 'Admin'}</div>
            <div className="sidebar-user-role">ADMIN · <span style={{ color: 'var(--red)' }}>Logout</span></div>
          </div>
          <LogOut size={14} style={{ marginLeft: 'auto', color: 'var(--gray-400)' }} />
        </div>
      </div>
    </aside>
  );
}
