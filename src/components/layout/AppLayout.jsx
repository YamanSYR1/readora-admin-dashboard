import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './AppLayout.css';

/*بوزع الواجهة من السايد بار للتوب بار */
export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setSidebarOpen(false), [pathname]);

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

      <div className="app-layout__main">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="app-layout__content">
          <div className="app-layout__container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
