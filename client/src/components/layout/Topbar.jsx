import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  PanelLeft,
  LayoutGrid,
  Bell,
  ChevronDown,
  ChevronRight,
  LogOut,
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ROLE_NAV_ITEMS, getInitials } from '../../config/navigation';
import { getNavIcon } from './Sidebar';

export default function Topbar({ title = 'Dashboard', onMenuToggle, onCollapseToggle }) {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const location = useLocation();

  const [appsOpen, setAppsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const appsRef = useRef(null);
  const userRef = useRef(null);

  const navItems = ROLE_NAV_ITEMS[user?.role] || [];
  const activeItem = navItems.find((item) => location.pathname.startsWith(item.path));
  const breadcrumbGroup = activeItem?.group
    ? activeItem.group.charAt(0) + activeItem.group.slice(1).toLowerCase()
    : 'Overview';
  const breadcrumbPage = activeItem?.label || title;
  const initials = getInitials(user?.name);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (appsRef.current && !appsRef.current.contains(e.target)) {
        setAppsOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__icon-btn topbar__mobile-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          className="topbar__icon-btn topbar__collapse-btn"
          onClick={onCollapseToggle}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <PanelLeft size={18} />
        </button>

        <div className="topbar__apps-wrap" ref={appsRef}>
          <button
            type="button"
            className={`topbar__icon-btn ${appsOpen ? 'topbar__icon-btn--active' : ''}`}
            onClick={() => setAppsOpen((prev) => !prev)}
            aria-label="Applications menu"
            aria-expanded={appsOpen}
          >
            <LayoutGrid size={18} />
          </button>

          {appsOpen && (
            <div className="apps-popover" role="menu">
              <div className="apps-popover__header">
                <span>APPLICATIONS</span>
                <span className="apps-popover__role">{user?.role}</span>
              </div>
              <div className="apps-popover__grid">
                {navItems.map((item) => {
                  const Icon = getNavIcon(item.label);
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setAppsOpen(false)}
                      className={({ isActive }) =>
                        `apps-popover__tile ${isActive ? 'apps-popover__tile--active' : ''}`
                      }
                    >
                      <Icon size={18} />
                      <span>{item.shortLabel || item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <nav className="topbar__breadcrumb" aria-label="Breadcrumb">
          <span className="topbar__crumb-muted">{breadcrumbGroup}</span>
          <ChevronRight size={14} className="topbar__crumb-sep" />
          <span className="topbar__crumb-current">{breadcrumbPage}</span>
        </nav>
      </div>

      <div className="topbar__right">
        <div className="topbar__lang">
          <Globe size={15} className="text-muted" />
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="topbar__lang-select"
          >
            <option value="en">EN</option>
            <option value="hi">HI</option>
          </select>
        </div>

        <button type="button" className="topbar__icon-btn" aria-label="Notifications" title="Notifications">
          <Bell size={18} />
        </button>

        <div className="topbar__user-wrap" ref={userRef}>
          <button
            type="button"
            className="topbar__user-btn"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            aria-expanded={userMenuOpen}
          >
            <span className="avatar-circle avatar-circle--sm">{initials}</span>
            <span className="topbar__user-name">{user?.name}</span>
            <ChevronDown size={14} className="text-muted" />
          </button>

          {userMenuOpen && (
            <div className="user-popover" role="menu">
              <div className="user-popover__info">
                <div className="font-semibold text-sm">{user?.name}</div>
                <div className="text-xs text-muted">{user?.email}</div>
              </div>
              <button
                type="button"
                className="user-popover__action"
                onClick={() => {
                  setUserMenuOpen(false);
                  logout();
                }}
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
