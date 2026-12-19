import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function MainLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-layout__main">
        <Topbar title={title} onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        <main className="app-layout__content">{children}</main>
      </div>
    </div>
  );
}
