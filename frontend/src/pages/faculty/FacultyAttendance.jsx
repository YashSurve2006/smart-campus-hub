import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  Check,
  Users,
  Calendar,
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
} from 'lucide-react';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { PageHeader } from '../../components/ui/PageHeader';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const STATUS_CONFIG = {
  present: {
    cls: 'border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]',
    dot: '#27845D',
  },
  late: {
    cls: 'border-[#F0D9A8] bg-[#FDF6E9] text-[#9A6B16]',
    dot: '#D69E36',
  },
  absent: {
    cls: 'border-[#EBBDBD] bg-[#FBEFEF] text-[#C74646]',
    dot: '#C74646',
  },
};

function StatusSelect({ value, onChange }) {
  const cfg = STATUS_CONFIG[value] || STATUS_CONFIG.present;
  return (
    <select
      value={value}
      onChange={onChange}
      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${cfg.cls}`}
    >
      <option value="present">Present</option>
      <option value="late">Late</option>
      <option value="absent">Absent</option>
    </select>
  );
}

function AttendanceSummaryRing({ present, late, absent, total }) {
  if (!total) return null;
  const pct = Math.round(((present + late) / total) * 100);
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-20 w-20">
        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="36" fill="none" stroke="#E2E8F0" strokeWidth="8" />
          <circle
            cx="40" cy="40" r="36" fill="none"
            stroke={pct >= 75 ? '#27845D' : pct >= 50 ? '#D69E36' : '#C74646'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-bold text-[#172B45]">{pct}%</span>
        </div>
      </div>
      <span className="text-xs font-medium text-[#64748B]">Attendance Rate</span>
    </div>
  );
}

function SuccessState({ count, onReset }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4 py-16 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EBF5F0]">
        <CheckCircle2 className="h-8 w-8 text-[#27845D]" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-[#172B45]">Attendance Saved!</h3>
        <p className="mt-1 text-sm text-[#64748B]">
          Recorded attendance for <span className="font-semibold text-[#172B45]">{count} student(s)</span>
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onReset}>Mark Another Session</Button>
    </motion.div>
  );
}

export default function FacultyAttendance() {
  const [slots, setSlots] = useState([]);
  const [slotId, setSlotId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [roster, setRoster] = useState([]);
  const [statusMap, setStatusMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/timetable', { params: { mine: 1 } });
        setSlots(data.entries || []);
        if (data.entries?.[0]) setSlotId(String(data.entries[0].id));
      } catch {
        toast.error('Could not load teaching slots');
      }
    })();
  }, []);

  useEffect(() => {
    if (!slotId) return;
    setRosterLoading(true);
    setSubmitted(false);
    (async () => {
      try {
        const { data } = await api.get(`/attendance/roster/${slotId}`);
        const students = data.students || [];
        setRoster(students);
        const init = {};
        students.forEach((s) => { init[s.id] = 'present'; });
        setStatusMap(init);
      } catch {
        toast.error('Could not load class roster');
      } finally {
        setRosterLoading(false);
      }
    })();
  }, [slotId]);

  async function submit() {
    try {
      setSubmitting(true);
      const records = roster.map((s) => ({
        studentId: s.id,
        status: statusMap[s.id] || 'present',
      }));
      await api.post('/attendance/mark', {
        timetableEntryId: Number(slotId),
        attendanceDate: date,
        records,
      });
      toast.success(`Attendance saved for ${roster.length} student(s)`);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save attendance');
    } finally {
      setSubmitting(false);
    }
  }

  function setAll(status) {
    setStatusMap((prev) => {
      const next = { ...prev };
      roster.forEach((s) => { next[s.id] = status; });
      return next;
    });
  }

  const presentCount = Object.values(statusMap).filter((s) => s === 'present').length;
  const absentCount = Object.values(statusMap).filter((s) => s === 'absent').length;
  const lateCount = Object.values(statusMap).filter((s) => s === 'late').length;
  const totalCount = roster.length;

  const selectedSlot = slots.find((s) => String(s.id) === slotId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Attendance"
        title="Attendance Register"
        subtitle="Select a scheduled class slot and session date, then record attendance for the enrolled cohort."
        badges={roster.length > 0 ? [{ label: `${roster.length} Students`, color: 'blue', icon: Users }] : []}
      />

      {/* Session Selection */}
      <GlassCard>
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#172B45]">
            <Layers className="h-4 w-4 text-[#356B9A]" />
            Session Selection
          </h2>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-3">
          {/* Class Slot Dropdown */}
          <div>
            <label className="ent-label flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-[#64748B]" /> Class Slot
            </label>
            <select
              value={slotId}
              onChange={(e) => setSlotId(e.target.value)}
              className="ent-select"
            >
              {slots.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject_name} · Day {s.day_of_week} · {s.start_time?.slice(0, 5)}
                </option>
              ))}
            </select>
            {selectedSlot && (
              <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                Sem {selectedSlot.semester}{selectedSlot.section ? ` · Sec ${selectedSlot.section}` : ''}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="ent-label flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#64748B]" /> Attendance Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="ent-input font-mono"
            />
          </div>

          {/* Bulk Controls */}
          <div className="flex flex-col justify-end gap-2">
            <label className="ent-label">Bulk Mark</label>
            <div className="flex gap-2">
              <Button
                variant="success"
                size="sm"
                onClick={() => setAll('present')}
                disabled={!roster.length}
                icon={Check}
              >
                All Present
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setAll('absent')}
                disabled={!roster.length}
                icon={XCircle}
              >
                All Absent
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Summary Stats + Progress Bars */}
      <AnimatePresence>
        {totalCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid gap-4 sm:grid-cols-4"
          >
            {/* Ring Chart */}
            <div className="flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card">
              <AttendanceSummaryRing present={presentCount} late={lateCount} absent={absentCount} total={totalCount} />
            </div>

            {/* Stat Bars */}
            {[
              { label: 'Present', count: presentCount, color: '#27845D', bg: '#EBF5F0' },
              { label: 'Late', count: lateCount, color: '#D69E36', bg: '#FDF6E9' },
              { label: 'Absent', count: absentCount, color: '#C74646', bg: '#FBEFEF' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{s.label}</span>
                  <span className="font-mono text-lg font-bold" style={{ color: s.color }}>{s.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: totalCount ? `${(s.count / totalCount) * 100}%` : '0%', backgroundColor: s.color }}
                  />
                </div>
                <p className="mt-1 text-right font-mono text-[11px] text-[#94A3B8]">
                  {totalCount ? Math.round((s.count / totalCount) * 100) : 0}%
                </p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Roster Table */}
      <GlassCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[#356B9A]" />
            <h2 className="text-sm font-semibold text-[#172B45]">Class Roster</h2>
          </div>
          {roster.length > 0 && (
            <span className="font-mono text-xs text-[#64748B]">{roster.length} students</span>
          )}
        </div>

        {submitted ? (
          <SuccessState count={totalCount} onReset={() => setSubmitted(false)} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                    <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Student
                    </th>
                    <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Roll Code
                    </th>
                    <th className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rosterLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="border-t border-[#E2E8F0]">
                        {[1, 2, 3].map((c) => (
                          <td key={c} className="px-5 py-4">
                            <div className="shimmer h-3.5 w-28 rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : roster.length > 0 ? (
                    roster.map((s) => {
                      const status = statusMap[s.id] || 'present';
                      const cfg = STATUS_CONFIG[status];
                      return (
                        <tr
                          key={s.id}
                          className="ent-table-row"
                          style={status === 'absent' ? { backgroundColor: '#FFFAFA' } : {}}
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div
                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                                style={{ backgroundColor: cfg.dot }}
                              >
                                {s.first_name?.[0]}{s.last_name?.[0]}
                              </div>
                              <div>
                                <p className="font-semibold text-[#172B45]">
                                  {s.first_name} {s.last_name}
                                </p>
                                {s.email && <p className="font-mono text-xs text-[#64748B]">{s.email}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs font-medium text-[#172B45]">
                              {s.student_code}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <StatusSelect
                              value={status}
                              onChange={(e) =>
                                setStatusMap((prev) => ({ ...prev, [s.id]: e.target.value }))
                              }
                            />
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-12 text-center text-sm text-[#64748B]">
                        No students enrolled in this slot&apos;s department and semester.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Batch Action Bar */}
            {roster.length > 0 && (
              <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#64748B]" />
                  <span className="font-mono text-xs text-[#64748B]">
                    {presentCount}P · {lateCount}L · {absentCount}A of {totalCount} students
                  </span>
                </div>
                <Button
                  onClick={submit}
                  loading={submitting}
                  disabled={!roster.length || submitting}
                  icon={ClipboardList}
                >
                  Save Attendance
                </Button>
              </div>
            )}
          </>
        )}
      </GlassCard>
    </motion.div>
  );
}
