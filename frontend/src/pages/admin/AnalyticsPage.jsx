import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  TrendingUp,
  Bell,
  Users,
  Activity,
  CheckCircle2,
  XCircle,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/cards/StatCard';
import { GlassCard } from '../../components/ui/GlassCard';
import { DashboardSkeleton } from '../../components/ui/Skeleton';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs shadow-elevated">
      <p className="mb-1 font-mono font-semibold text-[#172B45]">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-mono font-semibold tabular-nums" style={{ color: p.color || '#356B9A' }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const { data: res } = await api.get('/analytics');
        if (active) setData(res.analytics);
      } catch (e) {
        if (active) toast.error(e.response?.data?.message || 'Could not load analytics');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (!data) {
    return (
      <div className="rounded-lg border border-[#EBBDBD] bg-[#FBEFEF] p-5 text-sm font-medium text-[#C74646]">
        Could not load institutional analytics data.
      </div>
    );
  }

  const maxAtt = Math.max(1, ...data.attendanceByDept.map((d) => Number(d.total || 0)));
  const totalAttended = data.attendanceByDept.reduce((s, d) => s + Number(d.attended || 0), 0);
  const totalSessions = data.attendanceByDept.reduce((s, d) => s + Number(d.total || 0), 0);
  const overallPct = totalSessions > 0 ? Math.round((totalAttended / totalSessions) * 100) : 0;
  const totalNotices = data.noticesOverTime.reduce((s, n) => s + Number(n.cnt || 0), 0);
  const totalEnrolled = data.enrollmentTrend.reduce((s, e) => s + Number(e.new_users || 0), 0);

  const noticeChartData = data.noticesOverTime.map((n) => ({
    day: String(n.day).slice(5),
    Notices: Number(n.cnt || 0),
  }));

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const enrollChartData = data.enrollmentTrend.map((e) => ({
    period: `${monthNames[(e.month - 1) % 12]} ${String(e.year).slice(2)}`,
    Students: Number(e.new_users || 0),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Analytics"
        title="Campus Operations Analytics"
        subtitle="Departmental attendance compliance, notice publication velocity, and 12-month student enrollment trends."
        accent="indigo"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          label="Overall Attendance"
          value={overallPct}
          suffix="%"
          variant="progress"
          progress={overallPct}
          icon={Activity}
          color="teal"
          index={0}
          sub={`${totalAttended}/${totalSessions} recorded marks`}
        />
        <StatCard
          label="Notices (30 Days)"
          value={totalNotices}
          icon={Bell}
          color="blue"
          index={1}
          sub="Campus-wide announcements"
        />
        <StatCard
          label="Enrollments (12 Months)"
          value={totalEnrolled}
          icon={Users}
          color="indigo"
          variant="featured"
          index={2}
          sub="New student registrations"
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Attendance by Department */}
        <GlassCard variant="elevated">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h2 className="card-heading">Attendance by Department</h2>
              <p className="caption mt-0.5">
                Attended sessions relative to total recorded entries
              </p>
            </div>
            <span className="badge-indigo font-mono">{data.attendanceByDept.length} Depts</span>
          </div>

          <div className="space-y-3 p-5">
            {data.attendanceByDept.length ? (
              data.attendanceByDept.map((d, idx) => {
                const total = Number(d.total || 0);
                const attended = Number(d.attended || 0);
                const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
                const barW = total > 0 ? Math.round((total / maxAtt) * 100) : 0;
                const isGood = pct >= 75;

                return (
                  <motion.div
                    key={d.department}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-3.5 transition-colors hover:border-[#C5D9EB] hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        {isGood ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#27845D]" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-[#C74646]" />
                        )}
                        <span className="truncate text-sm font-semibold text-[#172B45]">
                          {d.department}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className={isGood ? 'status-success' : 'status-danger'}>
                          <span className="font-mono font-semibold">{pct}%</span>
                        </span>
                        <span className="font-mono text-xs text-[#64748B]">
                          {attended}/{total}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barW}%` }}
                        transition={{ duration: 0.7, delay: idx * 0.05 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: isGood ? '#279B91' : '#356B9A' }}
                      />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <p className="py-10 text-center text-sm text-[#64748B]">
                No attendance aggregates recorded yet.
              </p>
            )}
          </div>
        </GlassCard>

        {/* Notices over Time */}
        <GlassCard variant="elevated">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h2 className="card-heading">Notice Publication Velocity</h2>
              <p className="caption mt-0.5">Daily notices published over the last 30 days</p>
            </div>
            <span className="status-info font-mono">30-Day Window</span>
          </div>

          <div className="p-5" style={{ height: 290 }}>
            {noticeChartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={noticeChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="noticeBarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#356B9A" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="#5965B8" stopOpacity={0.65} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#F6F7FA' }} />
                  <Bar dataKey="Notices" fill="url(#noticeBarGrad)" radius={[5, 5, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F6F7FA]">
                <BarChart3 className="mb-2 h-7 w-7 text-[#CBD5E1]" />
                <p className="text-sm text-[#64748B]">No notice activity in the 30-day window.</p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Student Enrollments */}
      <GlassCard variant="elevated">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C0C4E8] bg-[#F0F0FC]">
              <TrendingUp className="h-4 w-4 text-[#5965B8]" />
            </div>
            <div>
              <h2 className="card-heading">Monthly Student Enrollment</h2>
              <p className="caption">New student registrations across the past 12 months</p>
            </div>
          </div>
          <span className="badge-indigo font-mono">12 Months</span>
        </div>

        <div className="p-5" style={{ height: 260 }}>
          {enrollChartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enrollChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="enrollAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5965B8" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#5965B8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="period" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Students"
                  stroke="#5965B8"
                  strokeWidth={2.5}
                  fill="url(#enrollAreaGrad)"
                  activeDot={{ r: 5, fill: '#172B45', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F6F7FA]">
              <p className="text-sm text-[#64748B]">No enrollment records found.</p>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
