import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Trash2, Users, GraduationCap, Building2 } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.35, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] } }),
};

export default function ManageStudents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('');
  const [departments, setDepartments] = useState([]);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/students', {
        params: { search: search || undefined, departmentId: dept || undefined },
      });
      setRows(data.students || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/departments');
        setDepartments(data.departments || []);
      } catch {
        /* */
      }
    })();
  }, []);

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [search, dept]);

  async function patch(userId, patchBody) {
    try {
      await api.patch(`/admin/students/${userId}`, patchBody);
      toast.success('Student record updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update student');
    }
  }

  async function removeUser(userId, name) {
    if (!confirm(`Remove student "${name}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('Student removed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove student');
    }
  }

  // Compute stats
  const deptCounts = rows.reduce((acc, r) => {
    acc[r.department_name] = (acc[r.department_name] || 0) + 1;
    return acc;
  }, {});
  const topDept = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0];

  const columns = [
    {
      key: 'first_name',
      label: 'Student',
      sortable: true,
      sortValue: (r) => `${r.first_name} ${r.last_name}`,
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F0FC] text-xs font-bold text-[#5965B8]">
            {r.first_name?.[0]}{r.last_name?.[0]}
          </div>
          <div>
            <p className="font-semibold text-[#172B45]">
              {r.first_name} {r.last_name}
            </p>
            <p className="font-mono text-xs text-[#64748B]">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'student_code',
      label: 'Student Code',
      sortable: true,
      render: (r) => (
        <span className="inline-flex rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-medium text-[#172B45]">
          {r.student_code}
        </span>
      ),
    },
    {
      key: 'department_name',
      label: 'Department',
      sortable: true,
      render: (r) => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF3FB] px-2.5 py-0.5 text-xs font-medium text-[#356B9A]">
          <Building2 className="h-3 w-3" />
          {r.department_name}
        </span>
      ),
    },
    {
      key: 'semester',
      label: 'Semester',
      sortable: true,
      render: (r) => (
        <input
          type="number"
          min="1"
          max="12"
          defaultValue={r.semester}
          aria-label={`Semester for ${r.first_name} ${r.last_name}`}
          className="w-16 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-[#172B45] focus:border-[#5965B8] focus:outline-none focus:ring-2 focus:ring-[#5965B8]/20"
          onBlur={(e) => {
            const v = Number(e.target.value);
            if (v >= 1 && v <= 12 && v !== r.semester) {
              patch(r.id, { semester: v });
            }
          }}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <Button
          size="xs"
          variant="danger"
          icon={Trash2}
          onClick={() => removeUser(r.id, `${r.first_name} ${r.last_name}`)}
        >
          Remove
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Directory"
        title="Student Management"
        subtitle="Search enrolled students, filter by academic department, and update active semester assignments."
        badge={{ label: `${rows.length} Students`, icon: Users, color: 'indigo' }}
      />

      {/* Stats strip */}
      <motion.div
        custom={0}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-3 sm:grid-cols-3"
      >
        {[
          {
            label: 'Total Students',
            value: rows.length,
            icon: GraduationCap,
            bg: '#F0F0FC',
            color: '#5965B8',
          },
          {
            label: 'Departments',
            value: Object.keys(deptCounts).length,
            icon: Building2,
            bg: '#EAF3FB',
            color: '#356B9A',
          },
          {
            label: 'Top Department',
            value: topDept ? topDept[0] : '—',
            sub: topDept ? `${topDept[1]} students` : '',
            icon: Users,
            bg: '#EAF6F4',
            color: '#279B91',
          },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} custom={i} variants={cardVariants} initial="hidden" animate="visible">
              <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: s.bg }}
                >
                  <Icon className="h-4 w-4" style={{ color: s.color }} />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-bold text-[#172B45]">{s.value}</p>
                  <p className="text-xs text-[#64748B]">{s.label}</p>
                  {s.sub && <p className="text-[11px] text-[#94A3B8]">{s.sub}</p>}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Filter Bar */}
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, or roll code…"
            className="ent-input pl-9"
          />
        </div>
        <div className="relative sm:w-64">
          <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            className="ent-select pl-9"
            aria-label="Filter by department"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        pageSize={15}
        emptyMessage="No students found"
        emptySub="Try clearing the search query or choosing another department."
      />
    </div>
  );
}
