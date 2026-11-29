import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  Users, Clock, CheckSquare, Bell, BookOpen, BarChart3,
  ChevronRight, Brain, ArrowRight, Layers, Calendar, FileText, Zap,
} from 'lucide-react';
import api from '../../services/api';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatCard } from '../../components/cards/StatCard';
import { Button } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';

const DAY_LABELS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

function ScheduleSlot({ slot, isNow, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.055, duration: 0.35, ease: [0.22,1,0.36,1] }}
      className={[
        'flex items-center gap-4 rounded-lg border p-3.5 transition-all',
        isNow
          ? 'border-[#A8D9D5] bg-gradient-to-r from-[#EAF6F4] to-[#F6F9FF]'
          : 'border-[#E2E8F0] bg-white hover:border-[#C5D9EB] hover:bg-[#F6F9FF]',
      ].join(' ')}
      style={{ boxShadow: isNow ? '0 2px 10px rgba(39,155,145,0.08)' : 'var(--shadow-card)' }}
    >
      {/* Time */}
      <div className="w-16 shrink-0 border-r border-[#E2E8F0] pr-3 text-center">
        <p className={`font-mono text-xs font-bold ${isNow ? 'text-[#279B91]' : 'text-[#172B45]'}`}>
          {slot.start_time?.slice(0, 5)}
        </p>
        <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">{slot.end_time?.slice(0, 5)}</p>
      </div>

      {/* Subject icon */}
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
        isNow ? 'border-[#A8D9D5] bg-[#EAF6F4] text-[#279B91]' : 'border-[#C5D9EB] bg-[#EAF3FB] text-[#356B9A]'
      }`}>
        <BookOpen className="h-4 w-4" />
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#172B45]">{slot.subject_name}</p>
        <p className="font-mono text-[11px] text-[#64748B]">
          {DAY_LABELS[slot.day_of_week]} · Sem {slot.semester}
          {slot.section ? ` · Sec ${slot.section}` : ''}
        </p>
      </div>

      {isNow && (
        <span className="badge-teal shrink-0 text-[11px]">
          <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#279B91] animate-pulse" />
          Live
        </span>
      )}
    </motion.div>
  );
}

export default function FacultyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/dashboard/faculty');
      setData(res.data.dashboard ?? res.data);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const h = () => { setLoading(true); load(); };
    window.addEventListener('sch:dashboard:refresh', h);
    return () => window.removeEventListener('sch:dashboard:refresh', h);
  }, [load]);

  if (loading) return <DashboardSkeleton />;

  const schedule   = data?.todaySchedule ?? data?.timetable ?? [];
  const statsData  = data?.stats ?? {};
  const notices    = data?.recentNotices?.slice(0, 4) ?? [];
  const aiInsight  = data?.aiInsight;
  const currentHour = new Date().getHours();

  function isLiveSlot(slot) {
    const start = parseInt(slot.start_time?.slice(0, 2) || '99', 10);
    const end   = parseInt(slot.end_time?.slice(0, 2)   || '0',  10);
    return currentHour >= start && currentHour < end;
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6">

      {/* ══════ HERO GREETING BAND ══════ */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22,1,0.36,1] }}
        className="relative overflow-hidden rounded-xl"
        style={{ background: 'linear-gradient(135deg, #1D7A71 0%, #279B91 50%, #2B8F9F 100%)' }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-60" />
        <div aria-hidden className="pointer-events-none absolute top-0 right-0 h-48 w-48 opacity-[0.08]"
          style={{ background: 'radial-gradient(circle at 80% 20%, white, transparent 70%)' }}
        />

        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-teal-200">{today}</p>
              <h1 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">{greeting}!</h1>
              <p className="mt-1 text-sm text-teal-100">
                Teaching Workspace — {schedule.length} class slot{schedule.length !== 1 ? 's' : ''} scheduled this week.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/faculty/attendance">
                  <Button size="sm" icon={CheckSquare} className="bg-white text-[#172B45] border-white hover:bg-teal-50">
                    Mark Attendance
                  </Button>
                </Link>
                <Link to="/faculty/results">
                  <Button size="sm" icon={BarChart3} className="border-white/25 bg-white/15 text-white hover:bg-white hover:text-[#172B45]">
                    Enter Results
                  </Button>
                </Link>
              </div>
            </div>
            {/* Live class indicator */}
            {schedule.some(s => isLiveSlot(s)) && (
              <div className="shrink-0 rounded-xl border border-white/20 bg-white/10 p-4 text-center">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white">
                  <span className="h-2 w-2 rounded-full bg-green-300 animate-pulse" />
                  CLASS IN PROGRESS
                </span>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  {schedule.find(s => isLiveSlot(s))?.subject_name}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ══════ KPI CARDS ══════ */}
      <motion.div variants={stagger} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Classes"   value={statsData.totalClasses ?? 0}       icon={Layers}      color="blue"   index={0} sub="Weekly timetable slots" />
        <StatCard label="Students Taught"    value={statsData.studentsCount ?? 0}      icon={Users}       color="indigo" index={1} sub="Active cohort reach" />
        <StatCard label="Attendance Marked"  value={statsData.attendanceMarked ?? 0}   icon={CheckSquare} color="teal"   index={2} sub="Recorded session entries" />
        <StatCard label="Notices Published"  value={statsData.noticesCount ?? 0}       icon={Bell}        color="amber"  index={3} sub="Department & campus" />
      </motion.div>

      {/* ══════ SCHEDULE + SIDEBAR ══════ */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* Schedule */}
        <div className="lg:col-span-2">
          <GlassCard variant="elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#A8D9D5] bg-[#EAF6F4]">
                  <Clock className="h-4 w-4 text-[#279B91]" />
                </div>
                <div>
                  <h2 className="card-heading">Teaching Schedule</h2>
                  <p className="caption">Your weekly class assignments</p>
                </div>
              </div>
              <Link to="/faculty/timetable" className="inline-flex items-center gap-1 text-xs font-semibold text-[#356B9A] hover:text-[#172B45] transition-colors">
                Manage Slots <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-2.5 p-4">
              {schedule.length > 0 ? (
                schedule.slice(0, 6).map((slot, i) => (
                  <ScheduleSlot key={slot.id} slot={slot} isNow={isLiveSlot(slot)} index={i} />
                ))
              ) : (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F7FA]">
                    <Calendar className="h-6 w-6 text-[#CBD5E1]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#172B45]">No timetable slots assigned</p>
                    <Link to="/faculty/timetable" className="mt-1 inline-block text-xs font-semibold text-[#356B9A] hover:underline">
                      Create a teaching slot →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Sidebar: AI + Notices */}
        <div className="space-y-4">
          {/* AI Analytics Panel */}
          <div className="rounded-xl border border-[#C8BCE0] overflow-hidden" style={{ boxShadow: 'var(--shadow-card)' }}>
            <div className="bg-gradient-to-r from-[#6A52A0] to-[#8067B8] p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                  <Brain className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">AI Analytics</h2>
                  <p className="text-[11px] text-purple-200">Moderation & Insights</p>
                </div>
              </div>
            </div>
            <div className="bg-[#F3EFFA] p-4">
              <p className="text-xs leading-relaxed text-[#475569]">
                {aiInsight
                  ? aiInsight.feedback || aiInsight.message || 'Statistical moderation insights available.'
                  : 'Review class failure matrices, anomaly alerts, and grade moderation suggestions.'}
              </p>
              <Link to="/faculty/ai-results" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8067B8] hover:text-[#6A52A0] transition-colors">
                Open AI Suite <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Recent Notices */}
          <GlassCard variant="elevated">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#356B9A]" />
                <h2 className="card-heading">Recent Notices</h2>
              </div>
              <Link to="/faculty/notices" className="text-xs font-semibold text-[#356B9A] hover:text-[#172B45]">View All</Link>
            </div>
            <div className="divide-y divide-[#F0F4F8]">
              {notices.length > 0 ? (
                notices.map((n, i) => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="px-4 py-3 hover:bg-[#F6F7FA] transition-colors"
                  >
                    <p className="truncate text-xs font-semibold text-[#172B45]">{n.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                      {new Date(n.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                    </p>
                  </motion.div>
                ))
              ) : (
                <p className="py-8 text-center text-xs text-[#64748B]">No recent notices</p>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ══════ QUICK WORKSPACE LINKS ══════ */}
      <div>
        <p className="kpi-label mb-3">Quick Access</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/faculty/attendance',  icon: CheckSquare, label: 'Attendance Register', desc: 'Mark student session status', accent: '#279B91' },
            { to: '/faculty/assignments', icon: FileText,    label: 'Assignments',          desc: 'Publish & grade coursework',  accent: '#356B9A' },
            { to: '/faculty/results',     icon: BarChart3,   label: 'Exam Results',         desc: 'Upload marks & publish grades', accent: '#5965B8' },
            { to: '/faculty/notices',     icon: Bell,        label: 'Publish Notice',       desc: 'Send campus or class updates', accent: '#D69E36' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to}>
                <motion.div
                  whileHover={{ y: -2, boxShadow: '0 8px 20px rgba(23,43,69,0.10)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="group flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white p-4"
                  style={{ boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                      style={{ backgroundColor: `${item.accent}12`, borderColor: `${item.accent}25` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: item.accent }} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172B45] group-hover:text-[#356B9A] transition-colors">{item.label}</p>
                      <p className="truncate text-xs text-[#64748B]">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#CBD5E1] group-hover:text-[#356B9A] transition-colors" />
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
