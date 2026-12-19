import { Menu, LogOut, Globe, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export default function Topbar({ title = 'Workspace', onMenuToggle }) {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <Button
          variant="ghost"
          size="sm"
          className="topbar__menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </Button>
        <span className="font-semibold">{title}</span>
      </div>

      <div className="topbar__right">
        <div className="flex items-center gap-xs">
          <Globe size={16} className="text-muted" />
          <select
            aria-label="Select language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="select-control"
            style={{ height: '34px', width: 'auto', fontSize: '13px' }}
          >
            <option value="en">EN</option>
            <option value="hi">HI</option>
          </select>
        </div>

        <div className="topbar__user">
          <User size={16} className="text-muted" />
          <span className="font-medium">{user?.name}</span>
          <Badge variant="primary">{user?.role}</Badge>
        </div>

        <Button variant="secondary" size="sm" icon={LogOut} onClick={logout}>
          Sign Out
        </Button>
      </div>
    </header>
  );
}
