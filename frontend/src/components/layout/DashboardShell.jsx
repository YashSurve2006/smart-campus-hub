import { useMemo, useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  Menu,
  Wifi,
  WifiOff,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  GraduationCap,
  UserCircle,
  ExternalLink,
  Bell,
} from 'lucide-react';
import api from '../../services/api';
import { disconnectSocket } from '../../services/socket';
import { useAuthStore } from '../../store/authStore';
import { studentNav, facultyNav, adminNav } from '../../data/navLinks';
import { NotificationCenter } from '../dashboard/NotificationCenter';
import { AIAssistant } from '../dashboard/AIAssistant';
import { useSocketStore } from '../../store/socketStore';

const navByRole = { student: studentNav, faculty: facultyNav, admin: adminNav };

const NAV_GROUPS = {
  admin: [
    { label: 'Overview',                 keys: ['/admin/dashboard'] },
    { label: 'Directory',                keys: ['/admin/students', '/admin/faculty'] },
    { label: 'Academics & Operations',   keys: ['/admin/assignments', '/admin/results', '/admin/notices', '/admin/events'] },
    { label: 'Analytics & AI',           keys: ['/admin/analytics', '/admin/ai-results'] },
    { label: 'Governance & Account',     keys: ['/admin/notifications', '/admin/audit', '/admin/files', '/admin/profile'] },
  ],
  faculty: [
    { label: 'Workspace',          keys: ['/faculty/dashboard', '/faculty/timetable'] },
    { label: 'Academic Delivery',  keys: ['/faculty/attendance', '/faculty/assignments', '/faculty/results'] },
    { label: 'Campus & Insights',  keys: ['/faculty/notices', '/faculty/events', '/faculty/ai-results'] },
    { label: 'Account',            keys: ['/faculty/notifications', '/faculty/files', '/faculty/profile'] },
  ],
  student: [
    { label: 'Academic Home',          keys: ['/student/dashboard', '/student/timetable'] },
    { label: 'Coursework & Records',   keys: ['/student/attendance', '/student/assignments', '/student/results', '/student/ai-results'] },
    { label: 'Campus Life',            keys: ['/student/notices', '/student/events', '/student/campus'] },
    { label: 'Account',                keys: ['/student/notifications', '/student/files', '/student/profile'] },
  ],
};

/* ─────────────────────── HELPERS ─────────────────────── */

function getInitials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function formatSegment(seg) {
  const map = {
    'ai-results': 'Academic Intelligence',
    dashboard: 'Dashboard', students: 'Student Directory', faculty: 'Faculty Directory',
    notices: 'Notices', assignments: 'Assignments', events: 'Campus Events',
    notifications: 'Notifications', analytics: 'Analytics', results: 'Results & Grades',
    audit: 'Audit Logs', files: 'File Repository', profile: 'Profile',
    attendance: 'Attendance', timetable: 'Timetable', campus: 'Campus Map',
  };
  return map[seg] || seg.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/* ─────────────────────── AVATAR ─────────────────────── */

function UserAvatar({ user, size = 'sm' }) {
  const name = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email || '?';
  const initials = getInitials(name || '?');
  const sz = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-9 w-9 text-xs';
  return (
    <div className={`shrink-0 flex items-center justify-center rounded-md border border-[#C5D9EB] bg-[#EAF3FB] font-bold text-[#172B45] ${sz}`}>
      {initials}
    </div>
  );
}

/* ─────────────────────── NAV ITEM ─────────────────────── */

function NavItemLink({ to, label, Icon, collapsed, onClose }) {
  return (
    <NavLink
      to={to}
      onClick={onClose}
      title={collapsed ? label : undefined}
      className={({ isActive }) => [
        'group relative flex items-center rounded-md px-3 py-2 text-[13px] font-medium transition-all duration-150',
        collapsed ? 'justify-center px-2' : 'gap-2.5',
        isActive ? 'nav-item-active' : 'nav-item-inactive',
      ].join(' ')}
    >
      {({ isActive }) => (
        <>
          <Icon className={[
            'h-4 w-4 shrink-0 transition-transform duration-150',
            isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-100 group-hover:scale-105',
          ].join(' ')} />
          {!collapsed && <span className="truncate">{label}</span>}
          {/* Tooltip on hover when collapsed */}
          {collapsed && (
            <span className="pointer-events-none absolute left-full ml-2.5 hidden whitespace-nowrap rounded-md border border-[#2B4A6A] bg-[#1E3A5A] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg group-hover:block z-50">
              {label}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

/* ─────────────────────── GROUPED NAV ─────────────────────── */

function GroupedNav({ role, items, collapsed, onClose }) {
  const groups = NAV_GROUPS[role] || NAV_GROUPS.student;
  const groupedKeys = new Set(groups.flatMap(g => g.keys));
  const ungrouped = items.filter(it => !groupedKeys.has(it.to));

  return (
    <div className="space-y-5">
      {groups.map((group) => {
        const groupItems = items.filter(item =>
          group.keys.some(k => item.to === k || item.to.startsWith(`${k}/`))
        );
        if (!groupItems.length) return null;
        return (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[9.5px] font-bold uppercase tracking-widest text-slate-500">
                {group.label}
              </p>
            )}
            {collapsed && <div className="my-2 mx-auto w-5 border-t border-white/10" />}
            <div className="space-y-0.5">
              {groupItems.map(({ to, label, icon: Icon }) => (
                <NavItemLink key={to} to={to} label={label} Icon={Icon} collapsed={collapsed} onClose={onClose} />
              ))}
            </div>
          </div>
        );
      })}
      {ungrouped.length > 0 && (
        <div className="space-y-0.5">
          {ungrouped.map(({ to, label, icon: Icon }) => (
            <NavItemLink key={to} to={to} label={label} Icon={Icon} collapsed={collapsed} onClose={onClose} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── MAIN SHELL ─────────────────────── */

export function DashboardShell() {
  const user = useAuthStore(s => s.user);
  const logoutStore = useAuthStore(s => s.logout);
  const socketConn = useSocketStore(s => s.connected);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role || 'student';
  const items = navByRole[role] || studentNav;

  async function handleLogout() {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    disconnectSocket();
    logoutStore();
    window.location.href = '/login';
  }

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User';
  const departmentLabel = user?.profile?.departmentCode || user?.profile?.departmentName || null;

  const breadcrumbs = useMemo(
    () => location.pathname.split('/').filter(Boolean),
    [location.pathname]
  );
  const currentPageTitle = breadcrumbs.length
    ? formatSegment(breadcrumbs[breadcrumbs.length - 1])
    : 'Dashboard';

  const closeSidebar = () => setSidebarOpen(false);

  useEffect(() => { setProfileMenuOpen(false); }, [location.pathname]);

  const roleLabel = role === 'admin' ? 'Administration' : role === 'faculty' ? 'Faculty Portal' : 'Student Portal';
  const roleAccent = role === 'admin' ? '#D69E36' : role === 'faculty' ? '#356B9A' : '#279B91';

  /* Current date */
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <div className="min-h-screen bg-[#F3F5F9] text-[#172B45]">

      {/* Mobile backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 bg-[#0F1F33]/60 md:hidden"
            onClick={closeSidebar}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Premium Navy Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        className={[
          'fixed inset-y-0 left-0 z-40 flex flex-col inst-sidebar text-white',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        ].join(' ')}
        style={{ overflow: 'hidden' }}
      >
        {/* Subtle ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 right-0 h-64 w-32 opacity-[0.07]"
          style={{ background: 'radial-gradient(ellipse at top right, #356B9A, transparent 70%)' }}
        />

        {/* Brand bar */}
        <div className={`flex h-16 shrink-0 items-center border-b border-white/10 px-4 ${
          collapsed ? 'justify-center' : 'gap-3'
        }`}>
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#356B9A] text-white shadow-lg">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold tracking-tight text-white leading-tight">Smart Campus Hub</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: roleAccent }} />
                  <p className="truncate text-[11px] font-medium text-slate-300">{roleLabel}</p>
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeSidebar}
            className="ml-auto rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="scrollbar-thin flex-1 overflow-y-auto px-2.5 py-4" aria-label="Sidebar navigation">
          <GroupedNav role={role} items={items} collapsed={collapsed} onClose={closeSidebar} />
        </nav>

        {/* Sidebar footer — user card */}
        <div className="shrink-0 border-t border-white/10 p-3">
          {!collapsed ? (
            <div className="rounded-lg bg-[#102238]/80 p-3 border border-white/8">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-xs text-white"
                  style={{ background: `linear-gradient(135deg, ${roleAccent}99, ${roleAccent})` }}
                >
                  {getInitials(fullName)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{fullName}</p>
                  <p className="truncate font-mono text-[10px] text-slate-400">{user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/5 py-1.5 text-xs font-medium text-slate-300 transition-all hover:bg-[#C74646]/80 hover:border-[#C74646]/50 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="flex w-full items-center justify-center rounded-md py-2 text-slate-400 hover:bg-[#C74646]/70 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Main Content Wrapper */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          collapsed ? 'md:pl-[72px]' : 'md:pl-64'
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-[4px] px-4 sm:px-6 lg:px-8"
          style={{ boxShadow: '0 1px 3px rgba(23,43,69,0.06)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile menu toggle */}
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-[#E2E8F0] bg-white p-2 text-[#172B45] hover:bg-[#F6F7FA] md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop collapse */}
            <button
              type="button"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setCollapsed(v => !v)}
              className="hidden rounded-md border border-[#E2E8F0] bg-[#F6F7FA] p-1.5 text-[#475569] transition-colors hover:bg-[#EAF3FB] hover:text-[#172B45] hover:border-[#C5D9EB] md:inline-flex"
            >
              {collapsed
                ? <PanelLeftOpen className="h-4 w-4" />
                : <PanelLeftClose className="h-4 w-4" />
              }
            </button>

            {/* Breadcrumb + title */}
            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1 text-[11px] font-medium text-[#94A3B8]">
                {breadcrumbs.map((crumb, idx) => (
                  <span key={idx} className="flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="h-3 w-3 text-[#CBD5E1]" />}
                    <span className={idx === breadcrumbs.length - 1 ? 'text-[#64748B]' : ''}>
                      {formatSegment(crumb)}
                    </span>
                  </span>
                ))}
              </div>
              <p className="truncate text-sm font-bold text-[#172B45] sm:text-[15px] leading-tight">{currentPageTitle}</p>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Date pill */}
            <span className="hidden lg:inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F6F7FA] px-2.5 py-1 font-mono text-[11px] font-medium text-[#64748B]">
              {today}
            </span>

            {/* Department/semester pill */}
            {departmentLabel && (
              <span className="hidden lg:inline-flex items-center rounded-md border border-[#E2E8F0] bg-[#F6F7FA] px-2.5 py-1 font-mono text-[11px] font-medium text-[#475569]">
                {departmentLabel}
                {user?.profile?.semester ? ` · Sem ${user.profile.semester}` : ''}
              </span>
            )}

            {/* Socket status */}
            <span
              title={socketConn ? 'Realtime connected' : 'Realtime disconnected'}
              className={[
                'hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold',
                socketConn
                  ? 'border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]'
                  : 'border-[#EBBDBD] bg-[#FBEFEF] text-[#C74646]',
              ].join(' ')}
            >
              {socketConn ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              {socketConn ? 'Live' : 'Offline'}
            </span>

            <NotificationCenter />

            {/* Profile menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen(v => !v)}
                className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-2 py-1.5 text-left transition-colors hover:bg-[#F6F7FA] hover:border-[#CBD5E1]"
              >
                <UserAvatar user={user} size="sm" />
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-[#172B45] leading-tight">{fullName}</p>
                  <p className="text-[11px] capitalize text-[#64748B] leading-tight">{role}</p>
                </div>
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: [0.22,1,0.36,1] }}
                    className="absolute right-0 z-50 mt-1.5 w-52 rounded-lg border border-[#E2E8F0] bg-white py-1"
                    style={{ boxShadow: 'var(--shadow-prominent)' }}
                  >
                    <div className="border-b border-[#E2E8F0] px-3.5 py-2.5">
                      <p className="truncate text-xs font-bold text-[#172B45]">{fullName}</p>
                      <p className="truncate font-mono text-[11px] text-[#64748B]">{user?.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { navigate(`/${role}/profile`); setProfileMenuOpen(false); }}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#172B45] hover:bg-[#F6F7FA]"
                    >
                      <UserCircle className="h-3.5 w-3.5 text-[#64748B]" />
                      My Profile
                    </button>
                    <Link
                      to="/"
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#172B45] hover:bg-[#F6F7FA]"
                      onClick={() => setProfileMenuOpen(false)}
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
                      Public Website
                    </Link>
                    <div className="my-1 border-t border-[#E2E8F0]" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#C74646] hover:bg-[#FBEFEF]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content with entrance animation */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22,1,0.36,1] }}
            className="mx-auto max-w-7xl"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <AIAssistant />
    </div>
  );
}
