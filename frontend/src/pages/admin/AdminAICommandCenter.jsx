import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Users,
  TrendingUp,
  AlertTriangle,
  Award,
  RefreshCw,
  FileDown,
  Map,
  GraduationCap,
  Activity,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import {
  getAdminOverview,
  getDepartmentRankings,
  getRiskStudents,
  getSubjectHeatmap,
  getToppers,
} from '../../services/aiAnalyticsApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { AIMetricCard } from '../../components/ai/AIMetricCard';
import { SubjectHeatmap } from '../../components/ai/SubjectHeatmap';
import { RiskStudentRow } from '../../components/ai/RiskStudentCard';
import { SmartReportModal } from '../../components/ai/SmartReportModal';
import { AIDashboardSkeleton, AITableSkeleton, AIChartSkeleton } from '../../components/ai/AISkeletonLoader';

const GRADE_COLORS = {
  O: '#27845D',
  'A+': '#279B91',
  A: '#356B9A',
  'B+': '#5965B8',
  B: '#D69E36',
  C: '#B45309',
  F: '#C74646',
};

const TIER_BADGE = {
  Excellent: 'status-success',
  Good: 'status-info',
  Average: 'status-warning',
  'Below Average': 'status-warning',
  Critical: 'status-danger',
};

function GradeTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs shadow-elevated">
      <p className="font-semibold text-[#172B45]">
        Grade {payload[0]?.name}: <span className="font-mono font-bold">{payload[0]?.value}</span>
      </p>
    </div>
  );
}

function LineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs shadow-elevated">
      <p className="mb-1 font-mono font-semibold text-[#172B45]">Semester {label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-mono font-semibold">
          {p.name}: {Number(p.value).toFixed(1)}%
        </p>
      ))}
    </div>
  );
}

function DeptRankingsTable({ rankings, loading }) {
  if (loading) return <AITableSkeleton rows={6} cols={6} />;
  if (!rankings?.length) {
    return (
      <p className="py-10 text-center text-sm text-[#64748B]">
        No department ranking data available
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="ent-table-header">
            {['Rank', 'Department', 'Students', 'Avg %', 'Avg CGPA', 'Pass %', 'Tier'].map((h) => (
              <th key={h} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rankings.map((dept) => (
            <tr key={dept.department_id} className="ent-table-row">
              <td className="px-4 py-3 font-mono text-xs font-bold text-[#8067B8]">
                #{dept.rank}
              </td>
              <td className="px-4 py-3">
                <p className="font-semibold text-[#172B45]">{dept.department_name}</p>
                <p className="font-mono text-xs text-[#64748B]">{dept.department_code}</p>
              </td>
              <td className="px-4 py-3 font-mono text-sm text-[#475569]">{dept.student_count}</td>
              <td className="px-4 py-3 font-mono text-sm font-semibold text-[#172B45]">
                {dept.avg_percentage}%
              </td>
              <td className="px-4 py-3 font-mono text-sm font-semibold text-[#5965B8]">
                {dept.avg_cgpa}
              </td>
              <td className="px-4 py-3 font-mono text-sm font-semibold">
                <span
                  className={
                    Number(dept.pass_rate) >= 70
                      ? 'text-[#27845D]'
                      : Number(dept.pass_rate) >= 50
                        ? 'text-[#9A6B16]'
                        : 'text-[#C74646]'
                  }
                >
                  {dept.pass_rate}%
                </span>
              </td>
              <td className="px-4 py-3">
                <span className={TIER_BADGE[dept.performanceTier] || 'status-muted'}>
                  {dept.performanceTier}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ToppersTable({ toppers }) {
  if (!toppers?.length) {
    return (
      <p className="py-10 text-center text-sm text-[#64748B]">No topper data available</p>
    );
  }

  return (
    <div className="divide-y divide-[#E2E8F0]">
      {toppers.slice(0, 10).map((t, i) => (
        <div key={t.student_id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[#F6F7FA]">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
              i < 3
                ? 'border-[#C8BCE0] bg-[#F3EFFA] text-[#8067B8]'
                : 'border-[#E2E8F0] bg-[#F6F7FA] text-[#172B45]'
            }`}
          >
            #{i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#172B45]">
              {t.first_name} {t.last_name}
            </p>
            <p className="font-mono text-xs text-[#64748B]">
              {t.student_code} · {t.department_name}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-mono text-sm font-bold text-[#172B45]">
              {Number(t.avg_percentage).toFixed(1)}%
            </p>
            <p className="font-mono text-xs font-semibold text-[#5965B8]">
              CGPA {Number(t.cgpa).toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminAICommandCenter() {
  const [overview, setOverview] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [riskStudents, setRiskStudents] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [toppers, setToppers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRisk, setLoadingRisk] = useState(true);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const reportSemester = overview?.semesterTrend?.length
    ? Number(overview.semesterTrend[overview.semesterTrend.length - 1].semester)
    : 1;

  const fetchCore = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, rk, hm, tp] = await Promise.allSettled([
        getAdminOverview(),
        getDepartmentRankings(),
        getSubjectHeatmap(),
        getToppers({ limit: 10 }),
      ]);
      if (ov.status === 'fulfilled') setOverview(ov.value);
      if (rk.status === 'fulfilled') setRankings(rk.value?.rankings || []);
      if (hm.status === 'fulfilled') setHeatmap(hm.value?.heatmap || []);
      if (tp.status === 'fulfilled') setToppers(tp.value?.toppers || []);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRisk = useCallback(async () => {
    setLoadingRisk(true);
    try {
      const res = await getRiskStudents({});
      setRiskStudents(res?.riskStudents || []);
    } finally {
      setLoadingRisk(false);
    }
  }, []);

  useEffect(() => {
    fetchCore();
    fetchRisk();
  }, [fetchCore, fetchRisk]);

  if (loading) return <AIDashboardSkeleton />;

  const kpis = overview?.kpis || {};
  const insight = overview?.universityInsight;

  const TAB_LIST = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'rankings', label: 'Department Rankings', icon: Award },
    { id: 'risk', label: 'At-Risk Students', icon: AlertTriangle },
    { id: 'heatmap', label: 'Subject Heatmap', icon: Map },
    { id: 'toppers', label: 'Top Performers', icon: GraduationCap },
  ];

  const criticalCount = riskStudents.filter((s) => s.riskLevel === 'critical').length;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Academic Intelligence"
        title="Academic Intelligence Command Center"
        subtitle="University-wide statistical analytics, department rankings, subject difficulty heatmaps, and early-warning risk monitoring."
        accent="violet"
        badge={{ label: 'Statistical AI Engine', color: 'violet', icon: Sparkles }}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchCore}>
              Refresh
            </Button>
            <Button variant="violet" size="sm" icon={FileDown} onClick={() => setReportModalOpen(true)}>
              Export PDF Report
            </Button>
          </div>
        }
      />

      {insight && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-xl border border-[#C8BCE0] bg-gradient-to-br from-[#F3EFFA] via-white to-[#F0F0FC]"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <div className="flex flex-wrap items-center gap-5 border-l-4 border-l-[#8067B8] p-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8067B8] text-white shadow-sm">
                <Brain className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Institutional Health Index
                  </p>
                  <span className="badge-violet font-mono text-[10px]">GENERATED SUMMARY</span>
                </div>
                <p className="font-mono text-2xl font-bold text-[#172B45]">
                  {insight.healthScore} <span className="text-sm font-medium text-[#64748B]">/ 100</span>
                </p>
              </div>
            </div>
            <p className="min-w-[240px] flex-1 text-sm leading-relaxed text-[#475569]">{insight.insight}</p>
            <div className="w-full sm:w-52">
              <div className="mb-1 flex justify-between font-mono text-[10px] text-[#64748B]">
                <span>COMPOSITE SCORE</span>
                <span>{insight.healthScore}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${insight.healthScore}%` }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{
                    backgroundColor:
                      insight.healthScore >= 80
                        ? '#27845D'
                        : insight.healthScore >= 60
                          ? '#5965B8'
                          : insight.healthScore >= 40
                            ? '#D69E36'
                            : '#C74646',
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AIMetricCard
          label="Students Assessed"
          value={kpis.total_students_with_results ?? 0}
          color="cyan"
          icon={Users}
          sub="With recorded results"
        />
        <AIMetricCard
          label="Overall Pass Rate"
          value={kpis.overall_pass_rate ?? 0}
          suffix="%"
          decimals={1}
          color="emerald"
          icon={TrendingUp}
          sub="University-wide"
        />
        <AIMetricCard
          label="Average CGPA"
          value={kpis.avg_cgpa ?? 0}
          color="violet"
          icon={GraduationCap}
          sub="Across all cohorts"
          decimals={2}
        />
        <AIMetricCard
          label="Subject Failures"
          value={kpis.total_failures ?? 0}
          color="rose"
          icon={AlertTriangle}
          sub={`${kpis.active_departments ?? 0} active departments`}
        />
      </div>

      {/* Institutional Violet-Indigo Tab Bar */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-1">
        {TAB_LIST.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all ${
                active
                  ? 'bg-[#8067B8] text-white shadow-sm'
                  : 'text-[#64748B] hover:bg-white hover:text-[#172B45]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === 'risk' && criticalCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#FBEFEF] text-[#C74646]'
                  }`}
                >
                  {criticalCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard variant="elevated">
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <h3 className="card-heading">University Semester Trend</h3>
              <p className="caption">Average percentage and pass rate across semesters</p>
            </div>
            <div className="p-5" style={{ height: 290 }}>
              {overview?.semesterTrend?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={overview.semesterTrend} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aiAvgPct" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5965B8" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#5965B8" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="aiPassRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#279B91" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="#279B91" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="semester" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                    <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<LineTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="avg_percentage" name="Avg %" stroke="#5965B8" fill="url(#aiAvgPct)" strokeWidth={2.5} />
                    <Area type="monotone" dataKey="pass_rate" name="Pass Rate" stroke="#279B91" fill="url(#aiPassRate)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <AIChartSkeleton height={240} />
              )}
            </div>
          </GlassCard>

          <GlassCard variant="elevated">
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <h3 className="card-heading">Grade Distribution</h3>
              <p className="caption">Institution-wide CBCS grade breakdown</p>
            </div>
            <div className="p-5" style={{ height: 290 }}>
              {overview?.gradeBreakdown?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={overview.gradeBreakdown}
                      dataKey="cnt"
                      nameKey="grade"
                      outerRadius={94}
                      innerRadius={48}
                      paddingAngle={2}
                    >
                      {overview.gradeBreakdown.map((entry) => (
                        <Cell key={entry.grade} fill={GRADE_COLORS[entry.grade] || '#356B9A'} />
                      ))}
                    </Pie>
                    <Tooltip content={<GradeTooltip />} />
                    <Legend formatter={(value) => <span className="text-xs text-[#475569]">{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <AIChartSkeleton height={240} />
              )}
            </div>
          </GlassCard>
        </div>
      )}

      {activeTab === 'rankings' && (
        <GlassCard variant="elevated">
          <div className="border-b border-[#E2E8F0] px-5 py-4">
            <h3 className="card-heading">Department Performance Rankings</h3>
            <p className="caption">Sorted by overall average percentage and CGPA</p>
          </div>
          <DeptRankingsTable rankings={rankings} loading={loading} />
        </GlassCard>
      )}

      {activeTab === 'risk' && (
        <GlassCard variant="elevated">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h3 className="card-heading">At-Risk Student Tracker</h3>
              <p className="caption">
                {riskStudents.length} student(s) flagged based on CGPA and failure thresholds
              </p>
            </div>
          </div>
          {loadingRisk ? (
            <div className="p-5">
              <AITableSkeleton rows={6} cols={6} />
            </div>
          ) : riskStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Shield className="h-8 w-8 text-[#27845D]" />
              <p className="mt-2 text-sm font-medium text-[#172B45]">No at-risk students flagged</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="ent-table-header">
                    {['Student', 'Department', 'CGPA', 'Failures', 'Avg %', 'Risk Level'].map((h) => (
                      <th key={h} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {riskStudents.map((s) => (
                    <RiskStudentRow key={s.student_id} student={s} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {activeTab === 'heatmap' && (
        <GlassCard variant="elevated">
          <div className="border-b border-[#E2E8F0] px-5 py-4">
            <h3 className="card-heading">Subject Difficulty Heatmap</h3>
            <p className="caption">Subjects ordered by average score — lower scores indicate higher failure difficulty</p>
          </div>
          <div className="p-5">
            <SubjectHeatmap data={heatmap} loading={loading} height={380} />
          </div>
        </GlassCard>
      )}

      {activeTab === 'toppers' && (
        <GlassCard variant="elevated">
          <div className="border-b border-[#E2E8F0] px-5 py-4">
            <h3 className="card-heading">Top Academic Performers</h3>
            <p className="caption">Highest-scoring students across departments</p>
          </div>
          <ToppersTable toppers={toppers} />
        </GlassCard>
      )}

      <SmartReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        departmentId={null}
        semester={reportSemester}
        departmentName="All Departments"
      />
    </div>
  );
}
