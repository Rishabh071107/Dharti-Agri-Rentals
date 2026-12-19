import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Calendar,
  Tractor,
  Users,
  FileText,
  Wrench,
  BarChart3,
  Settings,
  ClipboardList,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_NAV_ITEMS, getInitials } from '../../config/navigation';

export function getNavIcon(label) {
  const lower = label.toLowerCase();
  if (lower.includes('booking') || lower.includes('request')) return Calendar;
  if (lower.includes('schedul')) return ClipboardList;
  if (lower.includes('machin')) return Tractor;
  if (lower.includes('farmer') || lower.includes('profile')) return Users;
  if (lower.includes('job') || lower.includes('history')) return Briefcase;
  if (lower.includes('invoice') || lower.includes('finance')) return FileText;
  if (lower.includes('mainten') || lower.includes('task')) return Wrench;
  if (lower.includes('report')) return BarChart3;
  if (lower.includes('setting')) return Settings;
  return LayoutGrid;
}

export default function Sidebar({ isOpen, collapsed = false, onClose }) {
  const { user } = useAuth();
  const navItems = ROLE_NAV_ITEMS[user?.role] || [];

  const groupedItems = navItems.reduce((acc, item) => {
    const groupName = item.group || 'GENERAL';
    if (!acc[groupName]) acc[groupName] = [];
    acc[groupName].push(item);
    return acc;
  }, {});

  const initials = getInitials(user?.name);

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'sidebar-overlay--open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <span className="brand-monogram">DA</span>
          {!collapsed && <span className="sidebar__brand-name">Dharti Agri</span>}
        </div>

        <nav className="sidebar__nav" aria-label="Primary Navigation">
          {Object.entries(groupedItems).map(([groupName, items]) => (
            <div key={groupName} className="sidebar__group">
              {!collapsed && <div className="sidebar__group-label">{groupName}</div>}
              {items.map((item) => {
                const Icon = getNavIcon(item.label);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                    }
                  >
                    <Icon size={17} className="sidebar__link-icon" />
                    {!collapsed && <span className="sidebar__link-text">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="avatar-circle">{initials}</div>
          {!collapsed && (
            <div className="sidebar__user-meta">
              <div className="sidebar__user-name">{user?.name}</div>
              <div className="sidebar__user-role">{user?.role} &bull; Operations</div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
