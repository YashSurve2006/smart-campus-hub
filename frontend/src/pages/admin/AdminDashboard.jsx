import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  BarChart3, Brain, ClipboardCheck, FolderOpen,
  GraduationCap, Megaphone, Radio, Users, FileText,
  Shield, ArrowRight, Building2, TrendingUp, Activity,
  ChevronRight, Zap,
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie,
} from 'recharts';
import api from '../../services/api';
import { StatCard } from '../../components/cards/StatCard';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';

/* ─────────────────────── CHART TOOLTIP ─────────────────────── */

function PremiumTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(23,43,69,0.12)]">
      <p className="mb-1.5 font-semibold text-[#172B45]">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} className="font-mono font-medium tabular-nums" style={{ color: p.fill || p.color }}>
          {p.name}: <span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ─────────────────────── QUICK ACTION CARD ─────────────────────── */

function QuickAction({ to, label, desc, icon: Icon, accent = '#356B9A' }) {
  return (
    <Link to={to}>
      <motion.div
        whileHover={{ y: -3, boxShadow: '0 10px 28px rgba(23,43,69,0.11)' }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        className="group flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white p-4"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
            style={{ backgroundColor: `${accent}12`, borderColor: `${accent}30` }}
          >
            <Icon className="h-4.5 w-4.5" style={{ color: accent }} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#172B45] group-hover:text-[#356B9A] transition-colors">{label}</p>
            <p className="truncate text-xs text-[#64748B]">{desc}</p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#CBD5E1] group-hover:text-[#356B9A] transition-colors" />
      </motion.div>
    </Link>
  );
}

/* ─────────────────────── ACTIVITY ITEM ─────────────────────── */

function ActivityItem({ item, index }) {
  const color = index % 4 === 0 ? '#356B9A' : index % 4 === 1 ? '#279B91' : index % 4 === 2 ? '#8067B8' : '#27845D';
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="flex items-start gap-3 px-5 py-3 hover:bg-[#F6F7FA] transition-colors"
    >
      <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#172B45]">{item.message || item.action}</p>
        <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
          {item.created_at ? new Date(item.created_at).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
        </p>
      </div>
    </motion.div>
  );
}

/* ─────────────────────── STAT VARIANTS ─────────────────────── */

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

/* ─────────────────────── MAIN COMPONENT ─────────────────────── */

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const s = await api.get('/dashboard/admin');
      const dashboard = s.data.dashboard || s.data;
      setStats(dashboard);
      setActivity(dashboard.recentActivity || dashboard.activity || []);
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Could not load dashboard');
      setStats(null);
      setActivity([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <DashboardSkeleton />;

  const deptData = stats?.departmentStats?.map(d => ({
    name: d.code || d.name?.slice(0, 10) || 'Dept',
    fullName: d.name,
    Students: Number(d.student_count || 0),
    Faculty:  Number(d.faculty_count || 0),
  })) || [];

  const attendancePct = stats?.attendanceRate ?? stats?.overallAttendancePct;

  /* Pie data for department distribution */
  const pieColors = ['#172B45','#356B9A','#279B91','#5965B8','#8067B8','#D69E36'];
  const pieData = deptData.map((d, i) => ({ name: d.name, value: d.Students, fill: pieColors[i % pieColors.length] }));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">

      {/* ══════ HERO COMMAND BAND ══════ */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22,1,0.36,1] }}
        className="relative overflow-hidden rounded-xl"
        style={{ background: 'linear-gradient(135deg, #102238 0%, #172B45 55%, #1E3A5A 100%)' }}
      >
        {/* Dot grid */}
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-70" />
        {/* Ambient glow */}
        <div aria-hidden className="pointer-events-none absolute top-0 right-0 h-64 w-64 opacity-[0.07]"
          style={{ background: 'radial-gradient(circle at 80% 20%, #356B9A, transparent 65%)' }}
        />

        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded border border-white/15 bg-white/8 px-3 py-1.5 mb-4">
                <Shield className="h-3.5 w-3.5 text-[#D69E36]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Administrative Control Center
                </span>
              </div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{greeting}, Administrator</h1>
              <p className="mt-1.5 text-sm text-slate-300 max-w-xl">
                Institutional overview — manage student directories, faculty records, academic operations and campus governance.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to="/admin/analytics">
                  <Button variant="outline" size="sm" icon={BarChart3} className="border-white/20 bg-white/10 text-white hover:bg-white hover:text-[#172B45]">
                    Analytics
                  </Button>
                </Link>
                <Link to="/admin/ai-results">
                  <Button size="sm" icon={Brain} className="bg-[#8067B8] border-[#8067B8] hover:bg-[#6A52A0]">
                    AI Command Center
                  </Button>
                </Link>
              </div>
            </div>

            {/* Inline hero stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2">
              {[
                { label: 'Students',  value: stats?.totalStudents ?? 0, icon: GraduationCap, color: '#7EB3DA' },
                { label: 'Faculty',   value: stats?.totalFaculty ?? 0,  icon: Users,         color: '#89D4CD' },
                { label: 'Attendance',value: attendancePct != null ? `${Number(attendancePct).toFixed(1)}%` : '—', icon: ClipboardCheck, color: '#A8D9A5' },
                { label: 'Notices',   value: stats?.noticesLast30Days ?? stats?.activeNotices ?? 0, icon: Megaphone, color: '#F5C97A' },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.07, duration: 0.4 }}
                    className="rounded-lg border border-white/10 bg-white/8 p-3.5 text-center"
                  >
                    <Icon className="h-4 w-4 mx-auto mb-1" style={{ color: s.color }} />
                    <p className="font-mono text-lg font-bold text-white tabular-nums">{s.value}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{s.label}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ══════ KPI STAT CARDS ══════ */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Total Students" value={stats?.totalStudents ?? 0}
          icon={GraduationCap} color="indigo" index={0}
          sub={`${deptData.length} active department(s)`}
        />
        <StatCard
          label="Total Faculty" value={stats?.totalFaculty ?? 0}
          icon={Users} color="blue" index={1}
          sub="Registered teaching staff"
        />
        <StatCard
          label="Attendance Rate"
          value={attendancePct ?? 0} suffix="%" decimals={attendancePct != null ? 1 : 0}
          icon={ClipboardCheck} color="teal" index={2}
          sub="Institution-wide average"
        />
        <StatCard
          label="Active Notices"
          value={stats?.noticesLast30Days ?? stats?.activeNotices ?? 0}
          icon={Megaphone} color="amber" index={3}
          sub={`Files: ${stats?.totalFiles ?? 0}`}
        />
      </motion.div>

      {/* ══════ QUICK ACTIONS ══════ */}
      <div>
        <p className="kpi-label mb-3">Quick Actions</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/admin/students', label: 'Student Directory',  desc: 'Enrolments & department records', icon: GraduationCap, accent: '#5965B8' },
            { to: '/admin/faculty',  label: 'Faculty Roster',     desc: 'Employee codes & designations',  icon: Building2,     accent: '#356B9A' },
            { to: '/admin/assignments', label: 'Assignments Monitor', desc: 'Department submission overview', icon: FileText, accent: '#279B91' },
            { to: '/admin/audit',    label: 'Security Audit Log', desc: 'System & user activity trail',   icon: Shield,        accent: '#8067B8' },
          ].map(item => <QuickAction key={item.to} {...item} />)}
        </div>
      </div>

      {/* ══════ CHARTS + ACTIVITY ══════ */}
      <div className="grid gap-6 xl:grid-cols-12">

        {/* Bar Chart */}
        <div className="xl:col-span-7">
          <GlassCard variant="elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h2 className="card-heading">Department Distribution</h2>
                <p className="caption mt-0.5">Enrolled students and assigned faculty per academic department</p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C5D9EB] bg-[#EAF3FB]">
                <BarChart3 className="h-4 w-4 text-[#356B9A]" />
              </div>
            </div>
            <div className="p-5" style={{ height: 320 }}>
              {deptData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradStudents" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#172B45" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#172B45" stopOpacity={0.65} />
                      </linearGradient>
                      <linearGradient id="gradFaculty" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#356B9A" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#356B9A" stopOpacity={0.65} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F4F8" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip content={<PremiumTooltip />} cursor={{ fill: '#F6F7FA', radius: 4 }} />
                    <Legend wrapperStyle={{ fontSize: 12, fontWeight: 500 }} />
                    <Bar dataKey="Students" fill="url(#gradStudents)" radius={[5,5,0,0]} maxBarSize={32} />
                    <Bar dataKey="Faculty"  fill="url(#gradFaculty)"  radius={[5,5,0,0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#CBD5E1]">
                  <div className="text-center">
                    <BarChart3 className="h-8 w-8 text-[#CBD5E1] mx-auto mb-2" />
                    <p className="text-sm text-[#64748B]">No department records available</p>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Activity Feed */}
        <div className="xl:col-span-5">
          <GlassCard variant="elevated" className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <h2 className="card-heading">Recent Activity</h2>
                <p className="caption mt-0.5">Latest administrative and portal events</p>
              </div>
              <span className="status-success text-[11px]">
                <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#27845D] animate-pulse" />
                Live
              </span>
            </div>
            <div className="scrollbar-thin flex-1 divide-y divide-[#F0F4F8] overflow-y-auto" style={{ maxHeight: 320 }}>
              {activity.length > 0 ? (
                activity.slice(0, 12).map((a, i) => <ActivityItem key={i} item={a} index={i} />)
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Radio className="h-7 w-7 text-[#CBD5E1] mb-2" />
                  <p className="text-sm font-medium text-[#172B45]">No recent activity</p>
                  <p className="text-xs text-[#64748B] mt-1">System events will appear here</p>
                </div>
              )}
            </div>
            <div className="border-t border-[#E2E8F0] bg-[#F6F7FA] px-5 py-2.5">
              <Link to="/admin/files" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#356B9A] hover:text-[#172B45] transition-colors">
                <FolderOpen className="h-3.5 w-3.5" />
                Open File Repository
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
