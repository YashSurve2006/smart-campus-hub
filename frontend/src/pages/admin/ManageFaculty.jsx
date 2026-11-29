import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { Users, Search, Trash2, Building2, Briefcase } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.35, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] } }),
};

export default function ManageFaculty() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/faculty', {
        params: { search: search || undefined },
      });
      setRows(data.faculty || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load faculty roster');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [search]);

  async function patch(userId, body) {
    try {
      await api.patch(`/admin/faculty/${userId}`, body);
      toast.success('Faculty designation updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update faculty');
    }
  }

  async function removeUser(userId, name) {
    if (!confirm(`Remove faculty member "${name}"?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('Faculty member removed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove faculty');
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
      label: 'Faculty Member',
      sortable: true,
      sortValue: (r) => `${r.first_name} ${r.last_name}`,
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF3FB] text-xs font-bold text-[#356B9A]">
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
      key: 'employee_code',
      label: 'Employee Code',
      sortable: true,
      render: (r) => (
        <span className="inline-flex rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-medium text-[#172B45]">
          {r.employee_code}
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
      key: 'designation',
      label: 'Designation',
      sortable: true,
      render: (r) => (
        <input
          defaultValue={r.designation}
          aria-label={`Designation for ${r.first_name} ${r.last_name}`}
          className="w-44 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#172B45] focus:border-[#356B9A] focus:outline-none focus:ring-2 focus:ring-[#356B9A]/20"
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v && v !== r.designation) patch(r.id, { designation: v });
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
        title="Faculty Management"
        subtitle="Manage teaching staff directory, employee identifiers, and academic designations."
        badge={{ label: `${rows.length} Faculty`, icon: Users, color: 'blue' }}
      />

      {/* Stats strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Total Faculty', value: rows.length, icon: Users, bg: '#EAF3FB', color: '#356B9A' },
          { label: 'Departments', value: Object.keys(deptCounts).length, icon: Building2, bg: '#F0F0FC', color: '#5965B8' },
          {
            label: 'Top Department',
            value: topDept ? topDept[0] : '—',
            sub: topDept ? `${topDept[1]} faculty` : '',
            icon: Briefcase,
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
      </div>

      {/* Search Bar */}
      <motion.div
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card"
      >
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by faculty name, email, or employee code…"
            className="ent-input pl-9"
          />
        </div>
      </motion.div>

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        pageSize={15}
        emptyMessage="No faculty records found"
        emptySub="Try adjusting your search filter."
      />
    </div>
  );
}
