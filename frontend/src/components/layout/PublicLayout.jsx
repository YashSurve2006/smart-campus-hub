import { Outlet, useLocation } from 'react-router-dom';
import { PublicNavbar } from './PublicNavbar';
import { SiteFooter } from './SiteFooter';

export function PublicLayout() {
  const location = useLocation();
  const hideFooterOnLanding = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F8] text-[#172B45]">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!hideFooterOnLanding && <SiteFooter />}
    </div>
  );
}
