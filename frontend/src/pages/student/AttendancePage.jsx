import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, CalendarDays, BookOpen } from 'lucide-react';
import api from '../../services/api';
import { DataTable } from '../../components/ui/DataTable';
import { StatCard } from '../../components/cards/StatCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { GlassCard } from '../../components/ui/GlassCard';

function StatusBadge({ status }) {
  const map = {
    present: 'status-success',
    late: 'status-warning',
    absent: 'status-danger',
  };
  const icons = {
    present: <CheckCircle2 className="mr-1 h-3 w-3" />,
    late: <Clock className="mr-1 h-3 w-3" />,
    absent: <XCircle className="mr-1 h-3 w-3" />,
  };
  return (
    <span className={`${map[status] || 'status-danger'} capitalize`}>
      {icons[status]}
      {status}
    </span>
  );
}

function MiniRing({ pct }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (circ * Math.min(Math.max(pct, 0), 100)) / 100;
  const color = pct >= 75 ? '#279B91' : pct >= 60 ? '#D69E36' : '#C74646';

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg width={48} height={48} className="-rotate-90">
        <circle cx={24} cy={24} r={r} fill="none" stroke="#E2E8F0" strokeWidth={4.5} />
        <circle
          cx={24}
          cy={24}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - dash}
        />
      </svg>
      <span className="absolute font-mono text-[11px] font-bold text-[#172B45]">
        {Math.round(pct)}%
      </span>
    </div>
  );
}

export default function AttendancePage() {
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, r] = await Promise.all([
          api.get('/attendance/me/summary'),
          api.get('/attendance/me'),
        ]);
        setSummary(s.data.summary);
        setRecords(r.data.records || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pct = Number(summary?.percentage) || 0;

  /* Group subject-wise percentages strictly from real fetched attendance records */
  const subjectBreakdown = useMemo(() => {
    const map = {};
    for (const r of records) {
      const name = r.subject_name || 'Unknown Subject';
      if (!map[name]) map[name] = { name, total: 0, attended: 0 };
      map[name].total += 1;
      if (r.status === 'present' || r.status === 'late') map[name].attended += 1;
    }
    return Object.values(map).map((s) => ({
      ...s,
      pct: s.total > 0 ? (s.attended / s.total) * 100 : 0,
    }));
  }, [records]);

  const columns = [
    {
      key: 'attendance_date',
      label: 'Date',
      sortable: true,
      width: '140px',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#475569]">
          <CalendarDays className="h-3.5 w-3.5 text-[#64748B]" />
          {row.attendance_date}
        </span>
      ),
    },
    {
      key: 'subject_name',
      label: 'Subject',
      sortable: true,
      render: (row) => <span className="font-semibold text-[#172B45]">{row.subject_name}</span>,
    },
    {
      key: 'slot',
      label: 'Time Slot',
      render: (row) => (
        <span className="font-mono text-xs text-[#475569]">
          {row.start_time?.slice(0, 5)} – {row.end_time?.slice(0, 5)}
        </span>
      ),
    },
    {
      key: 'room',
      label: 'Location',
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          {row.building} · {row.classroom_name}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Attendance"
        title="Attendance Record"
        subtitle="Verified session-by-session attendance history across all scheduled lectures and laboratories."
        accent="teal"
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label="Overall Attendance"
          value={pct}
          suffix="%"
          decimals={1}
          loading={loading}
          variant="progress"
          progress={pct}
          color={pct >= 75 ? 'teal' : pct >= 60 ? 'amber' : 'rose'}
          index={0}
          sub={pct >= 75 ? 'Meets 75% threshold' : 'Below 75% requirement'}
        />
        <StatCard
          label="Present Sessions"
          value={summary?.present ?? 0}
          loading={loading}
          icon={CheckCircle2}
          color="emerald"
          index={1}
        />
        <StatCard
          label="Late Arrivals"
          value={summary?.late ?? 0}
          loading={loading}
          icon={Clock}
          color="amber"
          index={2}
        />
        <StatCard
          label="Absent Sessions"
          value={summary?.absent ?? 0}
          loading={loading}
          icon={XCircle}
          color="rose"
          index={3}
        />
      </motion.div>

      {/* Per-Subject Attendance Rings */}
      {!loading && subjectBreakdown.length > 0 && (
        <GlassCard variant="elevated" className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#279B91]" />
              <h2 className="card-heading">Subject-Wise Attendance Breakdown</h2>
            </div>
            <span className="badge-teal font-mono">{subjectBreakdown.length} Subjects</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subjectBreakdown.map((sub, i) => {
              const statusCls =
                sub.pct >= 75 ? 'status-success' : sub.pct >= 60 ? 'status-warning' : 'status-danger';
              return (
                <motion.div
                  key={sub.name}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F6F7FA] p-3.5 transition-colors hover:border-[#A8D9D5] hover:bg-white"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#172B45]">{sub.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-xs text-[#64748B]">
                        {sub.attended}/{sub.total} attended
                      </span>
                      <span className={statusCls}>
                        {sub.pct >= 75 ? 'Eligible' : sub.pct >= 60 ? 'Borderline' : 'Low'}
                      </span>
                    </div>
                  </div>
                  <MiniRing pct={sub.pct} />
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      )}

      <DataTable
        title="Session Attendance Log"
        titleIcon={CalendarDays}
        columns={columns}
        rows={records}
        loading={loading}
        searchable
        searchPlaceholder="Search by subject or date…"
        rowKey="id"
        emptyMessage="No attendance records yet"
        emptySub="Recorded sessions will appear here once faculty submit attendance."
        skeletonRows={6}
      />
    </div>
  );
}
