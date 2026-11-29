import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  Calendar,
  CheckCircle2,
  TrendingUp,
  Brain,
  Bell,
  ChevronRight,
  Clock,
  Star,
  AlertCircle,
  GraduationCap,
  BarChart3,
  ArrowRight,
  FileText,
  MapPin,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatCard } from '../../components/cards/StatCard';
import { Button } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';

const DAY_LABELS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

function AttendanceRing({ pct = 0, dark = false }) {
  const size = 136;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(pct, 0), 100);
  const dash = (circ * clamped) / 100;
  const color = pct >= 75 ? '#279B91' : pct >= 60 ? '#D69E36' : '#E05B5B';
  const label = pct >= 75 ? 'Good Standing' : pct >= 60 ? 'Borderline' : 'At Risk';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={dark ? 'rgba(255,255,255,0.14)' : '#E2E8F0'}
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - dash }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          />
        </svg>
        <div className="absolute flex flex-col items-center text-center">
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${
              dark ? 'text-white' : 'text-[#172B45]'
            }`}
          >
            {pct.toFixed(0)}%
          </span>
          <span
            className="text-[10px] font-bold uppercase tracking-wider"
            style={{ color: dark && pct >= 75 ? '#89D4CD' : color }}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

function NoticeRow({ notice, index }) {
  const priorityStyle = {
    urgent: { badge: 'status-danger', border: '#C74646' },
    high: { badge: 'status-warning', border: '#D69E36' },
    normal: { badge: 'status-muted', border: '#356B9A' },
  }[notice.priority] || { badge: 'status-muted', border: '#356B9A' };

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-[#F6F7FA]"
      style={{ borderLeft: `3px solid ${priorityStyle.border}` }}
    >
      <Bell className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#172B45]">{notice.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className={`${priorityStyle.badge} uppercase`}>
            {notice.priority || 'normal'}
          </span>
          <span className="font-mono text-xs text-[#64748B]">
            {new Date(notice.created_at).toLocaleDateString('en-IN', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function StudentDashboard() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/dashboard/student');
      setData(res.data.dashboard ?? res.data);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const h = () => {
      setLoading(true);
      load();
    };
    window.addEventListener('sch:dashboard:refresh', h);
    return () => window.removeEventListener('sch:dashboard:refresh', h);
  }, [load]);

  if (loading) return <DashboardSkeleton />;

  const attendance = Number(data?.attendancePct ?? 0);
  const rawSgpa = data?.results?.currentSGPA ?? data?.sgpa ?? null;
  const rawCgpa = data?.cgpa ?? data?.results?.cgpa ?? null;
  const sgpaNum = rawSgpa != null && !Number.isNaN(Number(rawSgpa)) ? Number(rawSgpa) : null;
  const cgpaNum = rawCgpa != null && !Number.isNaN(Number(rawCgpa)) ? Number(rawCgpa) : null;

  const nextClass = data?.timetable?.[0];
  const notices = data?.notices?.slice(0, 4) || [];
  const events = data?.events?.slice(0, 3) || [];
  const aiInsight = data?.aiInsight;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const studentName = user?.firstName || 'Student';
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* ══════ STUDENT DIGITAL CAMPUS HERO ══════ */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-xl"
        style={{ background: 'linear-gradient(135deg, #102238 0%, #172B45 48%, #1C5A58 100%)' }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 dot-grid-light opacity-65" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 right-10 h-56 w-56 opacity-[0.12]"
          style={{ background: 'radial-gradient(circle, #279B91, transparent 65%)' }}
        />

        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded border border-white/15 bg-white/10 px-3 py-1">
                <GraduationCap className="h-3.5 w-3.5 text-[#89D4CD]" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                  {today}
                  {user?.profile?.semester ? ` · Semester ${user.profile.semester}` : ''}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {greeting}, {studentName}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-300">
                Minimum 75% attendance is recommended across all enrolled subjects. Metrics update automatically as faculty mark sessions or publish results.
              </p>

              {/* Academic pills */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white">
                  SGPA: {sgpaNum !== null ? sgpaNum.toFixed(2) : 'Not published'}
                </span>
                <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-slate-200">
                  CGPA: {cgpaNum !== null ? cgpaNum.toFixed(2) : 'Not published'}
                </span>
                <span
                  className={`inline-flex items-center rounded-md border px-3 py-1 font-mono text-xs font-semibold ${
                    attendance >= 75
                      ? 'border-[#279B91]/50 bg-[#279B91]/25 text-[#89D4CD]'
                      : attendance >= 60
                        ? 'border-[#D69E36]/50 bg-[#D69E36]/25 text-[#F5C97A]'
                        : 'border-[#C74646]/50 bg-[#C74646]/25 text-red-200'
                  }`}
                >
                  Attendance: {attendance.toFixed(1)}%
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Link to="/student/assignments">
                  <Button
                    size="sm"
                    icon={FileText}
                    className="bg-white text-[#172B45] border-white hover:bg-teal-50"
                  >
                    Assignments
                  </Button>
                </Link>
                <Link to="/student/results">
                  <Button
                    size="sm"
                    icon={GraduationCap}
                    className="border-white/25 bg-white/15 text-white hover:bg-white hover:text-[#172B45]"
                  >
                    View Results
                  </Button>
                </Link>
              </div>
            </div>

            {/* Animated Ring inside Hero */}
            <div className="shrink-0 self-center rounded-xl border border-white/15 bg-white/8 p-4">
              <AttendanceRing pct={attendance} dark />
              <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-slate-300">
                75% Target Compliance
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ══════ KPI CARDS ══════ */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Current SGPA"
          value={sgpaNum !== null ? sgpaNum : '—'}
          decimals={sgpaNum !== null ? 2 : 0}
          icon={TrendingUp}
          color="indigo"
          variant="featured"
          index={0}
          sub={sgpaNum !== null ? 'Latest evaluated semester' : 'Awaiting published results'}
        />
        <StatCard
          label="Cumulative CGPA"
          value={cgpaNum !== null ? cgpaNum : '—'}
          decimals={cgpaNum !== null ? 2 : 0}
          icon={Star}
          color="blue"
          index={1}
          sub={cgpaNum !== null ? 'Overall GPA scale (10.0)' : 'No historical records'}
        />
        <StatCard
          label="Attendance"
          value={attendance}
          suffix="%"
          decimals={1}
          variant="progress"
          progress={attendance}
          icon={CheckCircle2}
          color={attendance >= 75 ? 'teal' : attendance >= 60 ? 'amber' : 'rose'}
          index={2}
          sub="Recorded sessions"
        />
        <StatCard
          label="Upcoming Events"
          value={events.length}
          icon={Calendar}
          color="emerald"
          index={3}
          sub="Active campus calendar"
        />
      </motion.div>

      {/* ══════ AI ACADEMIC INSIGHT ══════ */}
      {aiInsight && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="overflow-hidden rounded-xl border border-[#C8BCE0] bg-[#F3EFFA]"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#8067B8] p-5">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#8067B8] text-white shadow-sm">
                <Brain className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-[#172B45]">Academic Intelligence Summary</p>
                  <span className="badge-violet font-mono text-[10px] uppercase">
                    <Sparkles className="mr-1 h-3 w-3" />
                    AI Insight
                  </span>
                  {aiInsight.riskLevel && (
                    <span
                      className={
                        aiInsight.riskLevel === 'high' || aiInsight.riskLevel === 'critical'
                          ? 'status-danger'
                          : aiInsight.riskLevel === 'medium'
                            ? 'status-warning'
                            : 'status-success'
                      }
                    >
                      <AlertCircle className="mr-1 h-3 w-3" />
                      {aiInsight.riskLevel.toUpperCase()} RISK
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  {aiInsight.feedback || aiInsight.message}
                </p>
              </div>
            </div>
            <Link to="/student/ai-results">
              <Button variant="violet" size="sm" iconRight={ArrowRight}>
                Open AI Insights
              </Button>
            </Link>
          </div>
        </motion.div>
      )}

      {/* ══════ NEXT CLASS + RECENT NOTICES ══════ */}
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard variant="elevated" className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] px-5 py-3.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#A8D9D5] bg-[#EAF6F4]">
                <Clock className="h-3.5 w-3.5 text-[#279B91]" />
              </div>
              <h2 className="card-heading">Next Scheduled Class</h2>
            </div>

            {nextClass ? (
              <div className="p-5">
                <span className="badge-teal">Upcoming Slot</span>
                <p className="mt-3 text-base font-bold text-[#172B45]">
                  {nextClass.subject_name}
                </p>
                <p className="mt-1.5 font-mono text-xs font-semibold text-[#356B9A]">
                  {DAY_LABELS[nextClass.day_of_week]} · {nextClass.start_time?.slice(0, 5)} –{' '}
                  {nextClass.end_time?.slice(0, 5)}
                </p>
                {nextClass.room && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                    <MapPin className="h-3.5 w-3.5 text-[#94A3B8]" />
                    {nextClass.building} · Room {nextClass.room}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <Calendar className="h-7 w-7 text-[#CBD5E1]" />
                <p className="text-xs text-[#64748B]">No upcoming classes scheduled</p>
              </div>
            )}
          </div>

          <div className="border-t border-[#E2E8F0] bg-[#F6F7FA] px-5 py-3">
            <Link
              to="/student/timetable"
              className="flex items-center justify-between text-xs font-semibold text-[#356B9A] hover:text-[#172B45]"
            >
              View Full Timetable <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </GlassCard>

        <GlassCard variant="elevated" className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#C5D9EB] bg-[#EAF3FB]">
                <Bell className="h-3.5 w-3.5 text-[#356B9A]" />
              </div>
              <h2 className="card-heading">Recent Notices</h2>
              {notices.length > 0 && (
                <span className="status-info font-mono">{notices.length}</span>
              )}
            </div>
            <Link
              to="/student/notices"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#356B9A] hover:text-[#172B45]"
            >
              Notice Center <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-[#F0F4F8]">
            {notices.length > 0 ? (
              notices.map((n, i) => <NoticeRow key={n.id} notice={n} index={i} />)
            ) : (
              <p className="py-12 text-center text-xs text-[#64748B]">No recent notices found</p>
            )}
          </div>
        </GlassCard>
      </div>

      {/* ══════ QUICK ACCESS ══════ */}
      <div>
        <p className="kpi-label mb-3">Quick Shortcuts</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/student/attendance', icon: CheckCircle2, label: 'Attendance Log', desc: 'Subject eligibility tracker', accent: '#279B91' },
            { to: '/student/results', icon: BarChart3, label: 'Results & Marksheet', desc: 'CBCS grades & PDF export', accent: '#5965B8' },
            { to: '/student/timetable', icon: Calendar, label: 'Weekly Timetable', desc: 'Daily class schedule', accent: '#356B9A' },
            { to: '/student/ai-results', icon: Brain, label: 'AI Academic Insights', desc: 'Performance diagnostics', accent: '#8067B8' },
          ].map((q) => {
            const Icon = q.icon;
            return (
              <Link key={q.to} to={q.to}>
                <motion.div
                  whileHover={{ y: -2, boxShadow: '0 8px 20px rgba(23,43,69,0.10)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className="group flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-white p-4"
                  style={{ boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                      style={{ backgroundColor: `${q.accent}14`, borderColor: `${q.accent}30` }}
                    >
                      <Icon className="h-4 w-4" style={{ color: q.accent }} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172B45] transition-colors group-hover:text-[#356B9A]">
                        {q.label}
                      </p>
                      <p className="truncate text-xs text-[#64748B]">{q.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#CBD5E1] transition-colors group-hover:text-[#356B9A]" />
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ══════ UPCOMING EVENTS ══════ */}
      {events.length > 0 && (
        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h2 className="card-heading">Upcoming Campus Events</h2>
            <Link to="/student/events" className="text-xs font-semibold text-[#356B9A] hover:text-[#172B45]">
              View All Events
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {events.map((ev) => {
              const dt = new Date(ev.starts_at);
              return (
                <Link
                  key={ev.id}
                  to={`/student/events/${ev.id}`}
                  className="group flex items-center gap-3.5 rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-3.5 transition-all hover:border-[#279B91] hover:bg-white"
                >
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-md border border-[#A8D9D5] bg-[#EAF6F4] text-[#279B91]">
                    <span className="font-mono text-[9px] font-bold uppercase">
                      {dt.toLocaleDateString('en-IN', { month: 'short' })}
                    </span>
                    <span className="font-mono text-sm font-bold leading-none">
                      {dt.getDate()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#172B45] group-hover:text-[#279B91]">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#64748B]">
                      {dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
