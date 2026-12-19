import { NavLink } from 'react-router-dom';
import { Tractor, LayoutDashboard, Calendar, Users, FileText, Wrench, BarChart3, Settings, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_NAV_ITEMS } from '../../config/navigation';

function getNavIcon(label) {
  const lower = label.toLowerCase();
  if (lower.includes('booking')) return Calendar;
  if (lower.includes('schedul')) return ClipboardList;
  if (lower.includes('machin')) return Tractor;
  if (lower.includes('farmer') || lower.includes('profile')) return Users;
  if (lower.includes('invoice') || lower.includes('finance')) return FileText;
  if (lower.includes('mainten') || lower.includes('task')) return Wrench;
  if (lower.includes('report')) return BarChart3;
  if (lower.includes('setting')) return Settings;
  return LayoutDashboard;
}

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const navItems = ROLE_NAV_ITEMS[user?.role] || [];

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'sidebar-overlay--open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <Tractor size={22} />
          <span>Dharti Agri Rentals</span>
        </div>
        <nav className="sidebar__nav" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = getNavIcon(item.label);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
