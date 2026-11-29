import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  AlertTriangle,
  BarChart3,
  Shield,
  FileDown,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
  Zap,
  Eye,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import {
  getFacultyModeration,
  getFacultyAnomalies,
  getSubjectDifficulty,
} from '../../services/aiAnalyticsApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { AIMetricCard } from '../../components/ai/AIMetricCard';
import { AIAlertBadge, AIAlertCard } from '../../components/ai/AIAlertBadge';
import { SubjectHeatmap } from '../../components/ai/SubjectHeatmap';
import { SmartReportModal } from '../../components/ai/SmartReportModal';
import {
  AIInsightListSkeleton,
  AIChartSkeleton,
  AITableSkeleton,
} from '../../components/ai/AISkeletonLoader';

const DIFFICULTY_COLORS = {
  'Very Hard': '#C74646',
  Hard: '#D69E36',
  Moderate: '#356B9A',
  Easy: '#27845D',
  'Very Easy': '#27845D',
};

function ModerationTable({ candidates, loading }) {
  if (loading) return <AITableSkeleton rows={5} cols={7} />;
  if (!candidates?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF5F0]">
          <CheckCircle2 className="h-7 w-7 text-[#27845D]" />
        </div>
        <p className="text-sm font-medium text-[#172B45]">No subjects currently require moderation</p>
        <p className="mt-1 text-xs text-[#64748B]">All subject pass rates are within acceptable thresholds</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
            {['Subject', 'Avg %', 'Fail %', 'Failures', 'Urgency', 'Suggested Grace', 'Proj. Pass %'].map((h) => (
              <th key={h} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => (
            <tr key={c.subject_id} className="ent-table-row">
              <td className="px-4 py-3">
                <p className="font-mono font-semibold text-[#172B45]">{c.code}</p>
                <p className="text-xs text-[#64748B]">{c.name}</p>
              </td>
              <td className="px-4 py-3 font-mono text-sm text-[#172B45]">{c.avgPercentage}%</td>
              <td className="px-4 py-3 font-mono text-sm font-semibold">
                <span
                  className={
                    c.failRate >= 60
                      ? 'text-[#C74646]'
                      : c.failRate >= 30
                        ? 'text-[#9A6B16]'
                        : 'text-[#475569]'
                  }
                >
                  {c.failRate}%
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-sm text-[#475569]">
                {c.failCount}/{c.totalEntries}
              </td>
              <td className="px-4 py-3">
                <AIAlertBadge
                  severity={
                    c.moderationUrgency === 'urgent'
                      ? 'critical'
                      : c.moderationUrgency === 'recommended'
                        ? 'warning'
                        : 'info'
                  }
                  label={c.moderationUrgency?.toUpperCase() || 'NONE'}
                />
              </td>
              <td className="px-4 py-3 font-mono text-sm font-semibold text-[#9A6B16]">
                +{c.graceSuggestion?.graceMarks || 0}
              </td>
              <td className="px-4 py-3 font-mono text-sm font-semibold text-[#27845D]">
                {c.projectedPassRateAfterModeration != null
                  ? `${Number(c.projectedPassRateAfterModeration).toFixed(0)}%`
                  : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnomalyList({ anomalies, loading }) {
  if (loading) return <AIInsightListSkeleton count={4} />;
  if (!anomalies?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF5F0]">
          <Shield className="h-7 w-7 text-[#27845D]" />
        </div>
        <p className="text-sm font-medium text-[#172B45]">No statistical anomalies detected for this cohort</p>
        <p className="mt-1 text-xs text-[#64748B]">Mark distributions appear statistically consistent</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {anomalies.slice(0, 10).map((a, i) => (
        <AIAlertCard
          key={i}
          severity={a.severity === 'critical' ? 'critical' : a.severity === 'warning' ? 'warning' : 'info'}
          title={`[${a.type?.replace(/_/g, ' ').toUpperCase()}] ${a.subject || ''}`}
          message={a.detail}
        />
      ))}
    </div>
  );
}

function DifficultyChart({ data, loading }) {
  if (loading) return <AIChartSkeleton height={260} />;
  if (!data?.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC]">
        <p className="text-sm text-[#64748B]">No subject difficulty data available</p>
      </div>
    );
  }

  const chartData = data.slice(0, 12).map((d) => ({
    code: d.code,
    difficultyScore: Number(d.difficultyScore),
    label: d.difficultyLabel,
    avgPct: Number(d.avg_percentage),
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="code" tick={{ fill: '#172B45', fontSize: 11, fontWeight: 600 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: '#F8FAFC' }}
          content={({ active, payload }) => {
            if (!active || !payload?.[0]) return null;
            const d = payload[0].payload;
            return (
              <div className="rounded-md border border-[#E2E8F0] bg-white p-2.5 text-xs shadow-elevated">
                <p className="font-mono font-semibold text-[#172B45]">{d.code}</p>
                <p className="text-[#475569]">
                  Difficulty Index: <span className="font-mono font-semibold text-[#172B45]">{d.difficultyScore}/100</span>
                </p>
                <p className="text-[#475569]">
                  Class Avg: <span className="font-mono font-semibold text-[#172B45]">{d.avgPct}%</span>
                </p>
                <p className="text-[#475569]">
                  Classification: <span className="font-semibold" style={{ color: DIFFICULTY_COLORS[d.label] || '#356B9A' }}>{d.label}</span>
                </p>
              </div>
            );
          }}
        />
        <Bar dataKey="difficultyScore" radius={[4, 4, 0, 0]} maxBarSize={32}>
          {chartData.map((entry) => (
            <Cell key={entry.code} fill={DIFFICULTY_COLORS[entry.label] || '#356B9A'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function FacultyAIAssistant() {
  const [departmentId, setDepartmentId] = useState(1);
  const [semester, setSemester] = useState(5);
  const [departments, setDepartments] = useState([]);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('moderation');

  const [moderation, setModeration] = useState(null);
  const [anomalies, setAnomalies] = useState(null);
  const [difficulty, setDifficulty] = useState(null);

  const [loadingModeration, setLoadingModeration] = useState(false);
  const [loadingAnomalies, setLoadingAnomalies] = useState(false);
  const [loadingDifficulty, setLoadingDifficulty] = useState(false);

  useEffect(() => {
    api
      .get('/departments')
      .then(({ data }) => setDepartments(data.departments || []))
      .catch(console.error);
  }, []);

  const fetchAll = useCallback(async () => {
    const params = { departmentId, semester };
    setLoadingModeration(true);
    setLoadingAnomalies(true);
    setLoadingDifficulty(true);

    try {
      const [mod, anom, diff] = await Promise.allSettled([
        getFacultyModeration(params),
        getFacultyAnomalies(params),
        getSubjectDifficulty(params),
      ]);

      if (mod.status === 'fulfilled') setModeration(mod.value);
      else toast.error('Moderation data unavailable');

      if (anom.status === 'fulfilled') setAnomalies(anom.value);
      else toast.error('Anomaly data unavailable');

      if (diff.status === 'fulfilled') setDifficulty(diff.value);
      else toast.error('Difficulty data unavailable');
    } finally {
      setLoadingModeration(false);
      setLoadingAnomalies(false);
      setLoadingDifficulty(false);
    }
  }, [departmentId, semester]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const TAB_LIST = [
    { id: 'moderation', label: 'Moderation Analysis', icon: Shield },
    { id: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle },
    { id: 'difficulty', label: 'Subject Difficulty', icon: BarChart3 },
    { id: 'heatmap', label: 'Performance Heatmap', icon: Eye },
  ];

  const currentDeptName = departments.find((d) => d.id === departmentId)?.name || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Academic Intelligence"
        title="Moderation & Diagnostic Suite"
        subtitle="Statistical mark moderation, Z-score anomaly detection, and subject difficulty analysis."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={RefreshCw} onClick={fetchAll}>Refresh</Button>
            <Button variant="primary" size="sm" icon={FileDown} onClick={() => setReportModalOpen(true)}>
              Export PDF Report
            </Button>
          </div>
        }
      />

      {/* AI Hero Banner */}
      <div className="overflow-hidden rounded-xl border border-[#D6CAEF] bg-gradient-to-br from-[#F3EFFA] via-white to-[#EAF3FB]">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D6CAEF] bg-[#8067B8]/10">
            <Brain className="h-6 w-6 text-[#8067B8]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[#172B45]">AI Academic Intelligence</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#D6CAEF] bg-[#F3EFFA] px-2 py-0.5 text-[10px] font-semibold text-[#8067B8]">
                <Sparkles className="h-2.5 w-2.5" /> Powered by AI
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Real-time statistical analysis of your cohort's academic performance, with automated moderation recommendations and anomaly detection.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <SlidersHorizontal className="h-4 w-4 text-[#8067B8]" />
            Cohort Filters
          </div>
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(Number(e.target.value))}
            className="ent-select w-60"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <select
            value={semester}
            onChange={(e) => setSemester(Number(e.target.value))}
            className="ent-select w-40"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <option key={i} value={i + 1}>Semester {i + 1}</option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Moderation Needed', value: moderation?.summary?.moderationNeeded ?? 0, color: 'amber', icon: Shield, loading: loadingModeration, sub: 'Subjects > 30% failure rate' },
          { label: 'Urgent Cases', value: moderation?.summary?.urgentCases ?? 0, color: 'rose', icon: AlertTriangle, loading: loadingModeration, sub: 'Critical failure thresholds' },
          { label: 'Anomalies Flagged', value: anomalies?.totalAnomalies ?? 0, color: 'purple', icon: Zap, loading: loadingAnomalies, sub: `${anomalies?.critical ?? 0} critical alert(s)` },
          { label: 'Subjects Analyzed', value: moderation?.summary?.totalSubjects ?? 0, color: 'cyan', icon: BarChart3, loading: loadingModeration, sub: 'Selected cohort' },
        ].map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <AIMetricCard
              label={card.label}
              value={card.value}
              color={card.color}
              icon={card.icon}
              loading={card.loading}
              sub={card.sub}
            />
          </motion.div>
        ))}
      </div>

      {/* Violet Tab Bar */}
      <div className="flex flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1">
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
                  : 'text-[#64748B] hover:bg-white hover:text-[#172B45] hover:shadow-sm'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              {id === 'anomalies' && anomalies?.critical > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold ${active ? 'bg-white/20 text-white' : 'bg-[#FBEFEF] text-[#C74646]'}`}>
                  {anomalies.critical}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {activeTab === 'moderation' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard>
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#8067B8]" />
                <h3 className="text-sm font-semibold text-[#172B45]">Moderation Recommendations</h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Grace-mark estimates and pass projections calculated from subject mark distributions
              </p>
            </div>
            {moderation?.classFeedback && (
              <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-lg border border-[#D6CAEF] bg-[#F3EFFA] p-3.5">
                <Brain className="mt-0.5 h-4 w-4 shrink-0 text-[#8067B8]" />
                <p className="text-sm text-[#172B45]">{moderation.classFeedback}</p>
              </div>
            )}
            <div className="pt-4">
              <ModerationTable
                candidates={moderation?.moderationCandidates}
                loading={loadingModeration}
              />
            </div>
          </GlassCard>
        </motion.div>
      )}

      {activeTab === 'anomalies' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#8067B8]" />
                  <h3 className="text-sm font-semibold text-[#172B45]">Statistical Anomaly Report</h3>
                </div>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Z-score outliers (|Z| &gt; 2.5), duplicate mark clusters, and distribution skews
                </p>
              </div>
              {anomalies && (
                <div className="flex flex-wrap gap-2">
                  {anomalies.critical > 0 && <AIAlertBadge severity="critical" label={`${anomalies.critical} Critical`} />}
                  {anomalies.warning > 0 && <AIAlertBadge severity="warning" label={`${anomalies.warning} Warning`} />}
                  {anomalies.info > 0 && <AIAlertBadge severity="info" label={`${anomalies.info} Info`} />}
                </div>
              )}
            </div>
            <div className="p-5">
              <AnomalyList anomalies={anomalies?.anomalies} loading={loadingAnomalies} />
            </div>
          </GlassCard>
        </motion.div>
      )}

      {activeTab === 'difficulty' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard>
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#8067B8]" />
                <h3 className="text-sm font-semibold text-[#172B45]">Subject Difficulty Index</h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">Higher index indicates higher failure incidence and lower average percentage</p>
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-3 border-b border-[#E2E8F0] px-5 py-3">
              {Object.entries(DIFFICULTY_COLORS).map(([label, color]) => (
                <span key={label} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
                  {label}
                </span>
              ))}
            </div>
            <div className="p-5">
              <DifficultyChart data={difficulty?.subjectDifficulty} loading={loadingDifficulty} />
            </div>
          </GlassCard>
        </motion.div>
      )}

      {activeTab === 'heatmap' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard>
            <div className="border-b border-[#E2E8F0] px-5 py-4">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#8067B8]" />
                <h3 className="text-sm font-semibold text-[#172B45]">Subject Performance Heatmap</h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">Subjects sorted ascending by average percentage</p>
            </div>
            <div className="p-5">
              <SubjectHeatmap
                data={
                  difficulty?.subjectDifficulty?.map((d) => ({
                    code: d.code,
                    name: d.name,
                    avg_percentage: d.avg_percentage,
                    pass_rate: 100 - Number(d.fail_rate),
                    failure_count: d.fail_count,
                    heatScore: 100 - Number(d.difficultyScore),
                    difficultyLabel: d.difficultyLabel,
                  })) || []
                }
                loading={loadingDifficulty}
                height={340}
              />
            </div>
          </GlassCard>
        </motion.div>
      )}

      <SmartReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        departmentId={departmentId}
        semester={semester}
        departmentName={currentDeptName}
      />
    </motion.div>
  );
}
