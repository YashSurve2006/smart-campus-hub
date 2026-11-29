import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Target,
  Award,
  Sparkles,
  BookOpen,
  AlertTriangle,
  BarChart3,
  Radar,
  GraduationCap,
  Activity,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart,
  ReferenceLine,
} from 'recharts';
import { getStudentAIInsights } from '../../services/aiAnalyticsApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { GlassCard } from '../../components/ui/GlassCard';
import { AIInsightPanel } from '../../components/ai/AIInsightPanel';
import { AIMetricCard } from '../../components/ai/AIMetricCard';
import { PerformanceRadar } from '../../components/ai/PerformanceRadar';
import { AIDashboardSkeleton } from '../../components/ai/AISkeletonLoader';

const TIER_CONFIG = {
  Distinction:    { color: 'text-[#27845D]', badge: 'status-success' },
  'First Class':  { color: 'text-[#5965B8]', badge: 'badge-indigo' },
  'Second Class': { color: 'text-[#356B9A]', badge: 'status-info' },
  Pass:           { color: 'text-[#9A6B16]', badge: 'status-warning' },
  'At Risk':      { color: 'text-[#C74646]', badge: 'status-danger' },
  'N/A':          { color: 'text-[#64748B]', badge: 'status-muted' },
};

function CustomLineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs shadow-elevated">
      <p className="mb-1 font-mono font-semibold text-[#172B45]">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-mono font-semibold">
          {p.name}: {Number(p.value).toFixed(2)}
        </p>
      ))}
    </div>
  );
}

export default function StudentAIPortal() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getStudentAIInsights()
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        setError(e?.response?.data?.message || 'Failed to load AI insights.');
        setLoading(false);
      });
  }, []);

  const trendData = useMemo(() => {
    if (!data?.cgpaHistory) return [];
    return data.cgpaHistory.map((s) => ({
      semester: `Sem ${s.semester}`,
      SGPA: Number(s.sgpa),
      CGPA: Number(s.cgpa),
    }));
  }, [data]);

  const radarData = useMemo(() => {
    if (!data?.weakSubjects && !data?.strongSubjects) return [];
    const all = [...(data.weakSubjects || []), ...(data.strongSubjects || [])];
    return all.slice(0, 8).map((s) => ({
      subject: s.code,
      marks: Number(s.percentage),
    }));
  }, [data]);

  if (loading) return <AIDashboardSkeleton />;

  if (error) {
    return (
      <div className="rounded-lg border border-[#EBBDBD] bg-[#FBEFEF] p-6 text-center">
        <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-[#C74646]" />
        <p className="text-sm font-semibold text-[#172B45]">Could not load academic insights</p>
        <p className="mt-1 text-xs text-[#C74646]">{error}</p>
      </div>
    );
  }

  const tierCfg = TIER_CONFIG[data?.performanceTier] || TIER_CONFIG['N/A'];
  const prediction = data?.prediction;
  const passFail = data?.passFail;
  const latestCgpa = data?.cgpaHistory?.length
    ? Number(data.cgpaHistory[data.cgpaHistory.length - 1].cgpa)
    : 0;
  const latestSgpa = data?.cgpaHistory?.length
    ? Number(data.cgpaHistory[data.cgpaHistory.length - 1].sgpa)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Academic Intelligence"
        title="Academic Performance Insights"
        subtitle={`${data?.student?.first_name || ''} ${data?.student?.last_name || ''} · ${data?.student?.department_name || ''}`}
        accent="violet"
        badge={{ label: 'Statistical Forecast', color: 'violet', icon: Sparkles }}
      />

      {/* Performance Tier AI Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-xl border border-[#C8BCE0] bg-gradient-to-br from-[#F3EFFA] via-white to-[#EAF3FB]"
        style={{ boxShadow: 'var(--shadow-card)' }}
      >
        <div className="border-l-4 border-l-[#8067B8] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#8067B8] text-white shadow-sm">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Standing Classification
                  </p>
                  <span className="badge-violet font-mono text-[10px]">VERIFIED + FORECAST</span>
                </div>
                <p className={`text-2xl font-bold ${tierCfg.color}`}>
                  {data?.performanceTier || 'N/A'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Verified CGPA', value: latestCgpa.toFixed(2) },
                { label: 'Last SGPA', value: latestSgpa.toFixed(2) },
                {
                  label: 'Projected SGPA',
                  value: prediction?.predictedSgpa != null ? Number(prediction.predictedSgpa).toFixed(2) : '—',
                  ai: true,
                },
                {
                  label: 'Pass Probability',
                  value: passFail?.probability != null ? `${passFail.probability}%` : '—',
                  ai: true,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-lg border px-3.5 py-2 text-center ${
                    item.ai
                      ? 'border-[#C8BCE0] bg-[#F3EFFA]/70'
                      : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    {item.label}
                  </p>
                  <p className={`mt-0.5 font-mono text-lg font-bold ${item.ai ? 'text-[#8067B8]' : 'text-[#172B45]'}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {data?.aiFeedback && (
            <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#C8BCE0] bg-white/80 p-3.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8067B8]" />
              <p className="text-sm leading-relaxed text-[#475569]">{data.aiFeedback}</p>
            </div>
          )}
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AIMetricCard
          label="Cumulative CGPA"
          value={latestCgpa}
          color="indigo"
          icon={GraduationCap}
          trend={prediction?.trend}
          sub="10-point CBCS scale"
          decimals={2}
        />
        <AIMetricCard
          label="Projected SGPA"
          value={prediction?.predictedSgpa ?? 0}
          color="violet"
          icon={Target}
          trend={prediction?.trend}
          sub={`R² Confidence: ${prediction?.confidence ?? 0}%`}
          decimals={2}
        />
        <AIMetricCard
          label="Pass Probability"
          value={passFail?.probability ?? 0}
          suffix="%"
          color={Number(passFail?.probability) >= 60 ? 'emerald' : 'rose'}
          icon={Activity}
          sub={passFail?.prediction ?? '—'}
        />
        <AIMetricCard
          label="Department Rank"
          value={data?.rankData?.rank ?? '—'}
          suffix={data?.rankData?.rank ? ` / ${data?.rankData?.totalStudents}` : ''}
          color="amber"
          icon={Award}
          sub={data?.rankData?.percentile != null ? `Percentile: ${data.rankData.percentile}%` : '—'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C0C4E8] bg-[#F0F0FC]">
              <BarChart3 className="h-4 w-4 text-[#5965B8]" />
            </div>
            <div>
              <h2 className="card-heading">Academic Growth Timeline</h2>
              <p className="caption">Semester SGPA vs Cumulative CGPA</p>
            </div>
          </div>
          {trendData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sgpaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8067B8" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#8067B8" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="cgpaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#356B9A" stopOpacity={0.24} />
                      <stop offset="100%" stopColor="#356B9A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="semester" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomLineTooltip />} />
                  <ReferenceLine y={7.5} stroke="#279B91" strokeDasharray="4 4" strokeOpacity={0.6} />
                  <Area type="monotone" dataKey="SGPA" stroke="#8067B8" fill="url(#sgpaGrad)" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="CGPA" stroke="#356B9A" fill="url(#cgpaGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F6F7FA]">
              <p className="text-sm text-[#64748B]">No historical semester records available yet</p>
            </div>
          )}
        </GlassCard>

        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8BCE0] bg-[#F3EFFA]">
              <Radar className="h-4 w-4 text-[#8067B8]" />
            </div>
            <div>
              <h2 className="card-heading">Subject Strength Radar</h2>
              <p className="caption">Percentage performance compared to 60% benchmark</p>
            </div>
          </div>
          <PerformanceRadar data={radarData} height={240} showBenchmark />
        </GlassCard>
      </div>

      {data?.recommendations?.length > 0 && (
        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 border-b border-[#E2E8F0] pb-3">
            <h2 className="card-heading">Actionable Academic Recommendations</h2>
            <p className="caption">Rule-based guidance generated from your grade history</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.recommendations.map((rec, i) => (
              <AIInsightPanel
                key={i}
                title={rec.title}
                description={rec.description}
                priority={rec.priority}
                icon={rec.icon}
                category={rec.category}
              />
            ))}
          </div>
        </GlassCard>
      )}

      {(data?.weakSubjects?.length > 0 || data?.strongSubjects?.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          {data?.weakSubjects?.length > 0 && (
            <GlassCard variant="elevated" className="p-5">
              <div className="mb-3 border-b border-[#E2E8F0] pb-3">
                <h2 className="card-heading">Subjects Below 50%</h2>
                <p className="caption">Recommended for prioritized revision</p>
              </div>
              <div className="space-y-2">
                {data.weakSubjects.map((s, i) => (
                  <div
                    key={`${s.code}-${i}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#EBBDBD] bg-[#FBEFEF]/50 px-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <BookOpen className="h-4 w-4 shrink-0 text-[#C74646]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#172B45]">{s.name}</p>
                        <p className="font-mono text-xs text-[#64748B]">{s.code}</p>
                      </div>
                    </div>
                    <span className="status-danger font-mono font-semibold">
                      {Number(s.percentage).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {data?.strongSubjects?.length > 0 && (
            <GlassCard variant="elevated" className="p-5">
              <div className="mb-3 border-b border-[#E2E8F0] pb-3">
                <h2 className="card-heading">High-Performing Subjects (80%+)</h2>
                <p className="caption">Subjects demonstrating strong mastery</p>
              </div>
              <div className="space-y-2">
                {data.strongSubjects.map((s, i) => (
                  <div
                    key={`${s.code}-${i}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#B7DFCC] bg-[#EBF5F0]/50 px-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Award className="h-4 w-4 shrink-0 text-[#27845D]" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#172B45]">{s.name}</p>
                        <p className="font-mono text-xs text-[#64748B]">{s.code}</p>
                      </div>
                    </div>
                    <span className="status-success font-mono font-semibold">
                      {Number(s.percentage).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {prediction?.historicalSemesters > 0 && (
        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 border-b border-[#E2E8F0] pb-3">
            <h2 className="card-heading">Linear Regression Forecast Metadata</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#C8BCE0] bg-[#F3EFFA]/60 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Model Fit (R²)</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#8067B8]">{prediction.confidence}%</p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Trajectory</p>
              <p className="mt-1 text-xl font-bold capitalize text-[#172B45]">{prediction.trend}</p>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Semesters Evaluated</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#172B45]">{prediction.historicalSemesters}</p>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
