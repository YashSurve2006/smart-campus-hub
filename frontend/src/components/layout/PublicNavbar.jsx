import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, ArrowLeft, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const DASHBOARD_BY_ROLE = {
  admin: '/admin/dashboard',
  faculty: '/faculty/dashboard',
  student: '/student/dashboard',
};

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const navigate = useNavigate();

  const dash = user ? DASHBOARD_BY_ROLE[user.role] || '/student/dashboard' : null;
  const showBackButton = location.pathname !== '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium transition-colors ${
      isActive ? 'text-[#172B45] font-semibold' : 'text-[#64748B] hover:text-[#172B45]'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-[6px] transition-shadow duration-200 ${
        scrolled ? 'shadow-elevated' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {showBackButton && (
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:bg-[#F6F7FA] hover:text-[#172B45]"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          <Link to="/" className="flex items-center gap-2.5" aria-label="Smart Campus Hub home">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#102238] to-[#356B9A] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#172B45] leading-none">
                Smart Campus Hub
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#64748B] leading-none">
                University ERP
              </p>
            </div>
          </Link>
        </div>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            Platform & Architecture
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <Link
              to={dash}
              className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#172B45] to-[#2B5880] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
            >
              Go to Portal
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-md px-3.5 py-2 text-sm font-semibold text-[#172B45] transition-colors hover:bg-[#F6F7FA]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-[#172B45] to-[#2B5880] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:shadow-md"
              >
                Register
                <ChevronRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#172B45] md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#E2E8F0] bg-white px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {[
                { to: '/', label: 'Home', end: true },
                { to: '/about', label: 'Platform & Architecture' },
                { to: '/contact', label: 'Contact' },
              ].map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[#EAF3FB] text-[#172B45] font-semibold'
                        : 'text-[#64748B] hover:bg-[#F6F7FA] hover:text-[#172B45]'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </div>

            <div className="mt-3 border-t border-[#E2E8F0] pt-3">
              {user ? (
                <Link
                  to={dash}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-md bg-[#172B45] py-2.5 text-sm font-semibold text-white"
                >
                  Go to Portal
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-md border border-[#CBD5E1] bg-white py-2 text-center text-sm font-semibold text-[#172B45]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="rounded-md bg-[#172B45] py-2 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
