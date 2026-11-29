import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '../shared/useStudentResultsQuery';
import { GlassCard } from '../../components/ui/GlassCard';
import { StatCard } from '../../components/cards/StatCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { DashboardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { downloadMarksheetPdf } from '../../utils/marksheetPdf';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download, GraduationCap, BarChart2, Award, Hash } from 'lucide-react';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs shadow-elevated">
      <p className="mb-1 font-mono font-semibold text-[#172B45]">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="font-mono font-semibold" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
}

function GradeBadge({ grade }) {
  const map = {
    O: 'status-success',
    'A+': 'badge-teal',
    A: 'status-info',
    'B+': 'badge-indigo',
    B: 'status-warning',
    C: 'status-warning',
    F: 'status-danger',
  };
  return <span className={`${map[grade] || 'status-muted'} font-mono font-bold`}>{grade}</span>;
}

export default function StudentResultsPage() {
  const { data, loading } = useQuery();

  const trendData = useMemo(
    () =>
      data?.semesters?.map((s) => ({
        semester: `S${s.semester}`,
        SGPA: Number(Number(s.sgpa).toFixed(2)),
        CGPA: Number(Number(s.cgpa).toFixed(2)),
      })) || [],
    [data]
  );

  const radarData = useMemo(
    () =>
      (data?.subjects || []).slice(0, 6).map((s) => ({
        subject: s.code,
        marks: Number(s.percentage),
      })),
    [data]
  );

  const semesterMap = useMemo(() => {
    const map = {};
    (data?.subjects || []).forEach((s) => {
      if (!map[s.semester]) map[s.semester] = [];
      map[s.semester].push(s);
    });
    return map;
  }, [data]);

  if (loading) return <DashboardSkeleton />;

  if (!data) {
    return (
      <div className="space-y-6">
        <PageHeader
          breadcrumb="Student · Examinations"
          title="Academic Results & Marksheets"
          subtitle="Semester-wise subject grades, SGPA/CGPA standing, and official PDF marksheets."
          accent="indigo"
        />
        <EmptyState
          icon={GraduationCap}
          title="No result data available yet"
          description="Your subject grades and GPA records will appear here once faculty publish them."
        />
      </div>
    );
  }

  const cgpaNum = Number(data.summary?.cgpa ?? 0);
  const division = data.summary?.division ?? '—';
  const rank = data.summary?.rank;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Examinations"
        title="Academic Results & Marksheets"
        subtitle="Verified semester transcripts, SGPA/CGPA progression, and downloadable PDF marksheets."
        accent="indigo"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Cumulative CGPA"
          value={cgpaNum}
          decimals={2}
          variant="featured"
          icon={Award}
          color="indigo"
          index={0}
          sub="10-point CBCS scale"
        />
        <StatCard label="Division" value={division} icon={GraduationCap} color="blue" index={1} />
        <StatCard
          label="Department"
          value={data.student?.department_name || '—'}
          icon={BarChart2}
          color="teal"
          index={2}
        />
        <StatCard
          label="Department Rank"
          value={rank ? `#${rank}` : '—'}
          icon={Hash}
          color="emerald"
          index={3}
        />
      </motion.div>

      {(trendData.length > 0 || radarData.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard variant="elevated" className="p-5">
            <div className="mb-4 border-b border-[#E2E8F0] pb-3">
              <h2 className="card-heading">SGPA &amp; CGPA Progression</h2>
              <p className="caption">Semester-by-semester grade point trajectory</p>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sgpaResultGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5965B8" stopOpacity={0.26} />
                      <stop offset="100%" stopColor="#5965B8" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="cgpaResultGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#279B91" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#279B91" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="semester" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="SGPA" stroke="#5965B8" fill="url(#sgpaResultGrad)" strokeWidth={2.5} dot={{ fill: '#5965B8', r: 4 }} />
                  <Area type="monotone" dataKey="CGPA" stroke="#279B91" fill="url(#cgpaResultGrad)" strokeWidth={2} strokeDasharray="4 4" dot={{ fill: '#279B91', r: 3.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard variant="elevated" className="p-5">
            <div className="mb-4 border-b border-[#E2E8F0] pb-3">
              <h2 className="card-heading">Subject Score Profile</h2>
              <p className="caption">Percentage strength distribution across courses</p>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#172B45', fontSize: 11, fontWeight: 600 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} />
                  <Radar name="Percentage" dataKey="marks" stroke="#5965B8" fill="#5965B8" fillOpacity={0.22} strokeWidth={2} />
                  <Tooltip content={<ChartTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      )}

      {Object.entries(semesterMap).map(([sem, rows]) => {
        const sgpaRow = data.semesters?.find((s) => String(s.semester) === String(sem));
        return (
          <GlassCard key={sem} variant="elevated" className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-[#F6F7FA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-[#172B45]">Semester {sem}</h2>
                <p className="mt-0.5 font-mono text-xs text-[#64748B]">
                  SGPA: <span className="font-bold text-[#172B45]">{sgpaRow?.sgpa ?? '—'}</span>
                  {' · '}
                  Status:{' '}
                  <span className={sgpaRow?.published ? 'font-semibold text-[#27845D]' : 'font-semibold text-[#9A6B16]'}>
                    {sgpaRow?.published ? 'Published' : 'Provisional'}
                  </span>
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={Download}
                onClick={() =>
                  downloadMarksheetPdf({
                    student: data.student,
                    semester: sem,
                    rows,
                    summary: {
                      sgpa: sgpaRow?.sgpa,
                      cgpa: sgpaRow?.cgpa,
                      division: data.summary?.division,
                    },
                  })
                }
              >
                Download Marksheet PDF
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="ent-table-header">
                    {['Code', 'Subject', 'Exam Type', 'Credits', 'Marks', 'Percentage', 'Grade', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="ent-table-row">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#356B9A]">{r.code}</td>
                      <td className="px-4 py-3 font-semibold text-[#172B45]">{r.name}</td>
                      <td className="px-4 py-3 text-xs capitalize text-[#475569]">{r.exam_type}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#475569]">{r.credits}</td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#172B45]">
                        {r.marks_obtained}/{r.total_marks}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#475569]">
                        {Number(r.percentage).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3">
                        <GradeBadge grade={r.grade} />
                      </td>
                      <td className="px-4 py-3">
                        <span className={r.status === 'pass' ? 'status-success uppercase' : 'status-danger uppercase'}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
