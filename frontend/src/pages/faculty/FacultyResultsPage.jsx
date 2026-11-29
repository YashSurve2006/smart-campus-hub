import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import {
  Lock,
  LockOpen,
  Upload,
  Search,
  Globe,
  GlobeLock,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Users,
  CheckCircle2,
  SlidersHorizontal,
  RefreshCw,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import api from '../../services/api';
import {
  getFacultyResultAnalytics,
  getFacultyResults,
  getSubjects,
  lockResults,
  publishResults,
  saveResultRows,
} from '../../services/resultApi';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/cards/StatCard';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';

const EXAM_TYPES = ['internal', 'midterm', 'practical', 'endterm'];

const GRADE_COLORS = ['#27845D', '#356B9A', '#172B45', '#D69E36', '#C74646'];

const EXAM_LABELS = {
  internal: 'Internal',
  midterm: 'Midterm',
  practical: 'Practical',
  endterm: 'End Term',
};

const EXAM_BADGE_COLORS = {
  internal: 'bg-[#EAF6F4] text-[#279B91] border-[#A7DDD9]',
  midterm: 'bg-[#EAF3FB] text-[#356B9A] border-[#C5D9EB]',
  practical: 'bg-[#F3EFFA] text-[#8067B8] border-[#D6CAEF]',
  endterm: 'bg-[#172B45] text-white border-[#172B45]',
};

function gradeColorClass(grade) {
  if (!grade) return '';
  if (['O', 'A+', 'A'].includes(grade)) return 'bg-[#EBF5F0] text-[#27845D] border-[#B7DFCC]';
  if (['B+', 'B'].includes(grade)) return 'bg-[#EAF3FB] text-[#356B9A] border-[#C5D9EB]';
  if (['C', 'D'].includes(grade)) return 'bg-[#FDF6E9] text-[#9A6B16] border-[#F0D9A8]';
  return 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]';
}

export default function FacultyResultsPage() {
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState(1);
  const [semester, setSemester] = useState(5);
  const [subjectId, setSubjectId] = useState('');
  const [examType, setExamType] = useState('endterm');

  const [subjects, setSubjects] = useState([]);
  const [results, setResults] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadSubjects() {
    try {
      const rows = await getSubjects({ departmentId, semester });
      setSubjects(rows || []);
      if (rows?.length) setSubjectId(String(rows[0].id));
      else setSubjectId('');
    } catch {
      setSubjects([]);
    }
  }

  async function loadDepartments() {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data.departments || []);
    } catch (err) {
      console.error(err);
    }
  }

  async function refresh() {
    if (!departmentId || !semester || !subjectId) return;
    setLoading(true);
    try {
      const [resultRows, analyticsRows] = await Promise.all([
        getFacultyResults({
          departmentId: Number(departmentId),
          semester: Number(semester),
          subjectId: Number(subjectId),
          examType,
          search,
        }),
        getFacultyResultAnalytics({
          departmentId: Number(departmentId),
          semester: Number(semester),
        }),
      ]);
      setResults(resultRows || []);
      setAnalytics(analyticsRows || {});
    } catch {
      toast.error('Failed to load examination results');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadDepartments(); }, []);
  useEffect(() => { loadSubjects(); }, [semester, departmentId]);
  useEffect(() => { refresh(); }, [subjectId, semester, examType]);

  const editableRows = useMemo(
    () => results.map((r) => ({ ...r, marksObtained: r.marks_obtained, remarks: r.remarks || '' })),
    [results]
  );

  const [draftRows, setDraftRows] = useState([]);
  useEffect(() => { setDraftRows(editableRows); }, [editableRows]);

  function updateDraft(id, patch) {
    setDraftRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function handleSave() {
    try {
      setSaving(true);
      await saveResultRows({
        departmentId,
        semester,
        subjectId: Number(subjectId),
        examType,
        rows: draftRows.map((r) => ({
          studentId: r.student_id,
          marksObtained: Number(r.marksObtained),
          remarks: r.remarks || null,
        })),
      });
      toast.success('Examination marks saved');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save marks');
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(published) {
    try {
      await publishResults({ departmentId, semester, published });
      toast.success(published ? 'Results published to students' : 'Results unpublished');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Publication action failed');
    }
  }

  async function handleLock(lock) {
    try {
      await lockResults({ departmentId, semester, examType, lock });
      toast.success(lock ? 'Results locked for editing' : 'Results unlocked');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lock action failed');
    }
  }

  const selectedSubject = subjects.find((s) => String(s.id) === subjectId);
  const selectedDept = departments.find((d) => d.id === departmentId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Examinations"
        title="Result Entry & Control Center"
        subtitle="Record subject examination marks, review grade distributions, and manage publication/locking controls."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="success" size="sm" icon={Globe} onClick={() => handlePublish(true)}>Publish</Button>
            <Button variant="outline" size="sm" icon={GlobeLock} onClick={() => handlePublish(false)}>Unpublish</Button>
            <Button variant="danger" size="sm" icon={Lock} onClick={() => handleLock(true)}>Lock</Button>
            <Button variant="outline" size="sm" icon={LockOpen} onClick={() => handleLock(false)}>Unlock</Button>
          </div>
        }
      />

      {/* Academic Context Header */}
      {(selectedSubject || selectedDept) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#C5D9EB] bg-[#EAF3FB] px-4 py-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#356B9A]" />
            {selectedDept && <span className="text-sm font-semibold text-[#172B45]">{selectedDept.name}</span>}
          </div>
          {selectedSubject && (
            <>
              <span className="text-[#94A3B8]">·</span>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#356B9A]" />
                <span className="text-sm font-semibold text-[#172B45]">{selectedSubject.code} — {selectedSubject.name}</span>
              </div>
            </>
          )}
          <span className="text-[#94A3B8]">·</span>
          <span className="font-mono text-xs font-semibold text-[#356B9A]">Semester {semester}</span>
          <span className={`ml-auto inline-flex rounded border px-2.5 py-0.5 text-xs font-semibold ${EXAM_BADGE_COLORS[examType] || ''}`}>
            {EXAM_LABELS[examType]}
          </span>
        </div>
      )}

      {/* Filter Bar */}
      <GlassCard className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#356B9A]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Cohort &amp; Exam Selection
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(Number(e.target.value))}
            className="ent-select"
          >
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => setSemester(Number(e.target.value))}
            className="ent-select"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <option key={i} value={i + 1}>Semester {i + 1}</option>
            ))}
          </select>

          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="ent-select"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
            ))}
          </select>

          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            className="ent-select"
          >
            {EXAM_TYPES.map((t) => (
              <option key={t} value={t}>{EXAM_LABELS[t]}</option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student…"
              className="ent-input pl-9"
            />
          </div>

          <Button onClick={refresh} loading={loading} variant="primary" className="w-full">
            Apply Filters
          </Button>
        </div>
      </GlassCard>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Result Entries', value: analytics?.overview?.total_entries || 0, icon: Users, color: 'blue' },
          { label: 'Average Score', value: analytics?.overview?.avg_percentage || 0, icon: TrendingUp, color: 'indigo', suffix: '%', decimals: 1 },
          { label: 'Pass Rate', value: analytics?.overview?.pass_percentage || 0, icon: CheckCircle2, color: 'emerald', suffix: '%', decimals: 1 },
        ].map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <StatCard
              label={card.label}
              value={card.value}
              icon={card.icon}
              color={card.color}
              suffix={card.suffix}
              decimals={card.decimals}
            />
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
            <BarChart3 className="h-4 w-4 text-[#356B9A]" />
            <div>
              <h3 className="text-sm font-semibold text-[#172B45]">Subject Average (%)</h3>
              <p className="text-xs text-[#64748B]">Cohort average across subjects</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.subjectStats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="code" tick={{ fill: '#475569', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="average_percentage" name="Avg %" fill="#356B9A" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
            <PieIcon className="h-4 w-4 text-[#172B45]" />
            <div>
              <h3 className="text-sm font-semibold text-[#172B45]">Grade Distribution</h3>
              <p className="text-xs text-[#64748B]">CBCS grade counts for selected semester</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.gradeDistribution || []}
                  dataKey="count"
                  nameKey="grade"
                  outerRadius={90}
                  innerRadius={45}
                >
                  {(analytics?.gradeDistribution || []).map((entry, index) => (
                    <Cell key={entry.grade} fill={GRADE_COLORS[index % GRADE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Marks Entry Table */}
      <GlassCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#356B9A]" />
            <div>
              <h3 className="text-sm font-semibold text-[#172B45]">Student Marks Entry</h3>
              <p className="font-mono text-xs text-[#64748B]">{draftRows.length} records loaded</p>
            </div>
          </div>
          <span className={`inline-flex rounded border px-2.5 py-0.5 text-xs font-semibold ${EXAM_BADGE_COLORS[examType] || ''}`}>
            {EXAM_LABELS[examType]}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                {['#', 'Student', 'Marks Obtained', 'Grade', 'Status', 'Remarks'].map((h) => (
                  <th key={h} className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {draftRows.map((row, idx) => (
                <tr key={row.id} className="ent-table-row">
                  <td className="px-5 py-3 font-mono text-xs text-[#94A3B8]">{idx + 1}</td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#172B45]">
                      {row.first_name} {row.last_name}
                    </p>
                    <p className="font-mono text-xs text-[#64748B]">{row.student_code}</p>
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="number"
                      disabled={Boolean(row.locked)}
                      value={row.marksObtained}
                      onChange={(e) => updateDraft(row.id, { marksObtained: e.target.value })}
                      className="w-24 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 font-mono text-sm text-[#172B45] focus:border-[#356B9A] focus:outline-none focus:ring-1 focus:ring-[#356B9A]/30 disabled:opacity-50"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-bold ${gradeColorClass(row.grade)}`}>
                      {row.grade || '—'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={row.status === 'pass' ? 'status-success' : 'status-danger'}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <input
                      disabled={Boolean(row.locked)}
                      value={row.remarks}
                      onChange={(e) => updateDraft(row.id, { remarks: e.target.value })}
                      placeholder="Optional remarks"
                      className="ent-input py-1.5 text-xs"
                    />
                  </td>
                </tr>
              ))}
              {!draftRows.length && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#64748B]">
                    No result rows match the current filter selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={refresh}>Refresh</Button>
          <Button variant="primary" size="sm" icon={Upload} loading={saving} onClick={handleSave}>
            Save Marks
          </Button>
        </div>
      </GlassCard>
    </motion.div>
  );
}
