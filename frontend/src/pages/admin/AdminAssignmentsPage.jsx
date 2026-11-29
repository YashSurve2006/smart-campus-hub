import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Search, Filter, FileText, Users, Clock, Award } from 'lucide-react';
import { getAssignments, getAssignmentAnalytics } from '../../services/assignmentsApi';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatCard } from '../../components/cards/StatCard';
import { DataTable } from '../../components/ui/DataTable';
import { AssignmentStatusBadge } from '../../components/assignments/AssignmentStatusBadge';

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [semester, setSemester] = useState('');

  useEffect(() => {
    api
      .get('/departments')
      .then((res) => setDepartments(res.data.departments || []))
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [assignmentsRes, analyticsRes] = await Promise.all([
        getAssignments({
          search: search || undefined,
          departmentId: departmentId || undefined,
          semester: semester || undefined,
        }),
        getAssignmentAnalytics({
          departmentId: departmentId || undefined,
          semester: semester || undefined,
        }),
      ]);
      setAssignments(assignmentsRes.data || []);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [search, departmentId, semester]);

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load]);

  const columns = [
    {
      key: 'title',
      label: 'Assignment',
      sortable: true,
      render: (a) => (
        <div className="max-w-md">
          <p className="font-semibold text-[#172B45]">{a.title}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">{a.description}</p>
        </div>
      ),
    },
    {
      key: 'subject_name',
      label: 'Subject & Dept',
      sortable: true,
      render: (a) => (
        <div>
          <p className="text-xs font-medium text-[#172B45]">
            <span className="font-mono text-[#356B9A]">{a.subject_code}</span> · {a.subject_name}
          </p>
          <p className="text-xs text-[#64748B]">
            {a.department_name} · Sem {a.semester}
          </p>
        </div>
      ),
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      render: (a) => (
        <span className="font-mono text-xs text-[#475569]">
          {new Date(a.due_date).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'submission_count',
      label: 'Submissions',
      sortable: true,
      render: (a) => (
        <span className="font-mono text-xs font-semibold text-[#172B45]">
          {a.submission_count ?? 0}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (a) => <AssignmentStatusBadge status={a.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Academics"
        title="Campus Assignment Oversight"
        subtitle="Monitor assignment distribution, submission rates, and grading metrics across departments."
      />

      {analytics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Assignments"
            value={analytics.total_assignments ?? 0}
            icon={FileText}
            color="indigo"
          />
          <StatCard
            label="Total Submissions"
            value={analytics.total_submissions ?? 0}
            icon={Users}
            color="emerald"
          />
          <StatCard
            label="Average Marks"
            value={analytics.avg_marks ?? 0}
            decimals={1}
            icon={Award}
            color="blue"
          />
          <StatCard
            label="Late Submissions"
            value={analytics.lateSubmissions ?? 0}
            icon={Clock}
            color="amber"
          />
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignment titles or descriptions…"
            className="ent-input pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#64748B]" />
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="ent-select w-52"
            aria-label="Filter by department"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="ent-select w-36"
            aria-label="Filter by semester"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={assignments}
        loading={loading}
        pageSize={15}
        emptyMessage="No assignments match your filters"
        emptySub="Try clearing the department or semester selection."
      />
    </div>
  );
}
