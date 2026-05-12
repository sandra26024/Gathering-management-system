import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarDays, Wallet, Receipt,
  Store, Users, CheckSquare, MapPin, BarChart2, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
      { to: '/events',    icon: <CalendarDays size={16} />,    label: 'Events' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/budget',   icon: <Wallet size={16} />,  label: 'Budget' },
      { to: '/expenses', icon: <Receipt size={16} />, label: 'Expenses' },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/vendors',   icon: <Store size={16} />, label: 'Vendors' },
      { to: '/attendees', icon: <Users size={16} />, label: 'Attendees' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/tasks',     icon: <CheckSquare size={16} />, label: 'Tasks' },
      { to: '/locations', icon: <MapPin size={16} />,      label: 'Locations' },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { to: '/reports', icon: <BarChart2 size={16} />, label: 'Reports' },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🇷🇼</div>
        <div>
          <div className="sidebar-logo-text">GMS Rwanda</div>
          <div className="sidebar-logo-sub">Gathering Management</div>
        </div>
      </div>

      {NAV.map((section) => (
        <div className="sidebar-section" key={section.label}>
          <div className="sidebar-section-label">{section.label}</div>
          {section.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="sidebar-user" onClick={handleLogout} title="Logout">
          <div className="avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name ?? 'User'}</div>
            <div className="sidebar-user-role">
              {user?.role ?? 'Organizer'} · <span style={{ color: 'var(--red)' }}>Logout</span>
            </div>
          </div>
          <LogOut size={14} style={{ marginLeft: 'auto', color: 'var(--gray-400)' }} />
        </div>
      </div>
    </aside>
  );
}
