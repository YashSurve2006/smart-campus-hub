import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  CalendarDays,
  Clock,
  Layers,
  MapPin,
  Plus,
  Trash2,
  X,
  GraduationCap,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DAY_COLORS = [
  '', '#356B9A', '#279B91', '#8067B8', '#5965B8', '#27845D', '#D69E36', '#C74646',
];

function SlotRow({ entry, onDelete, index }) {
  const [deleting, setDeleting] = useState(false);
  const dayColor = DAY_COLORS[entry.day_of_week] || '#356B9A';

  async function handleDelete() {
    if (!window.confirm(`Delete "${entry.subject_name}" timetable slot?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/timetable/${entry.id}`);
      toast.success('Timetable slot removed');
      onDelete(entry.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete slot');
      setDeleting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-start justify-between gap-4 border-t border-[#E2E8F0] px-5 py-4 transition-colors hover:bg-[#F8FAFC]"
      style={{ borderLeftWidth: 3, borderLeftColor: dayColor }}
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border"
          style={{ borderColor: `${dayColor}40`, backgroundColor: `${dayColor}12`, color: dayColor }}
        >
          <BookOpen className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#172B45]">{entry.subject_name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 font-semibold" style={{ color: dayColor }}>
              <CalendarDays className="h-3.5 w-3.5" />
              {DAYS[entry.day_of_week] || `Day ${entry.day_of_week}`}
            </span>
            <span className="inline-flex items-center gap-1 font-mono">
              <Clock className="h-3.5 w-3.5" />
              {entry.start_time?.slice(0, 5)} – {entry.end_time?.slice(0, 5)}
            </span>
            {entry.classroom_name && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {entry.building} · {entry.classroom_name}
              </span>
            )}
            {entry.section && (
              <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[11px] text-[#172B45]">
                Sec {entry.section}
              </span>
            )}
            <span className="font-mono text-xs">Sem {entry.semester}</span>
          </div>
        </div>
      </div>

      <Button
        variant="danger"
        size="xs"
        loading={deleting}
        onClick={handleDelete}
        aria-label={`Delete slot ${entry.subject_name}`}
        icon={Trash2}
      >
        Remove
      </Button>
    </motion.div>
  );
}

const EMPTY_FORM = {
  departmentId: '',
  semester: '1',
  dayOfWeek: '1',
  startTime: '09:00',
  endTime: '10:00',
  subjectName: '',
  classroomId: '',
  section: 'A',
};

// Group entries by day for better visual organization
function groupByDay(entries) {
  const groups = {};
  entries.forEach((e) => {
    const day = e.day_of_week;
    if (!groups[day]) groups[day] = [];
    groups[day].push(e);
  });
  return groups;
}

export default function FacultyTimetable() {
  const user = useAuthStore((s) => s.user);
  const [entries, setEntries] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [listLoading, setListLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [groupByDayView, setGroupByDayView] = useState(false);

  const deptId = user?.profile?.departmentId;

  useEffect(() => {
    if (deptId) setForm((f) => ({ ...f, departmentId: String(deptId) }));
  }, [deptId]);

  const loadEntries = useCallback(async () => {
    try {
      const { data } = await api.get('/timetable', { params: { mine: 1 } });
      setEntries(data.entries || []);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
    api
      .get('/classrooms')
      .then(({ data }) => {
        setClassrooms(data.classrooms || []);
        if (data.classrooms?.[0]) {
          setForm((f) => ({ ...f, classroomId: String(data.classrooms[0].id) }));
        }
      })
      .catch(() => {});
  }, [loadEntries]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/timetable', {
        departmentId: Number(form.departmentId),
        semester: Number(form.semester),
        dayOfWeek: Number(form.dayOfWeek),
        startTime: `${form.startTime}:00`,
        endTime: `${form.endTime}:00`,
        subjectName: form.subjectName,
        classroomId: Number(form.classroomId),
        section: form.section,
      });
      toast.success('Timetable slot created');
      setForm((f) => ({ ...EMPTY_FORM, departmentId: f.departmentId, classroomId: f.classroomId }));
      setShowForm(false);
      setListLoading(true);
      loadEntries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create slot');
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete(id) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const grouped = groupByDay(entries);
  const dayKeys = Object.keys(grouped).sort((a, b) => Number(a) - Number(b));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Schedule"
        title="Timetable Management"
        subtitle="Create and manage weekly lecture and laboratory slots assigned to your profile."
        badges={entries.length > 0 ? [{ label: `${entries.length} Active Slots`, color: 'blue' }] : []}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant={showForm ? 'outline' : 'primary'}
              size="sm"
              icon={showForm ? X : Plus}
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cancel' : 'Add Slot'}
            </Button>
          </div>
        }
      />

      {/* Add Slot Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <GlassCard>
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#172B45]">
                  <Plus className="h-4 w-4 text-[#356B9A]" /> New Teaching Slot
                </h2>
              </div>

              <form className="grid gap-4 p-5 md:grid-cols-2" onSubmit={handleSubmit}>
                <div>
                  <label className="ent-label">Department ID</label>
                  <input type="number" required {...field('departmentId')} className="ent-input font-mono" />
                </div>

                <div>
                  <label className="ent-label">Semester</label>
                  <select {...field('semester')} className="ent-select">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Semester {s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ent-label">Weekday</label>
                  <select {...field('dayOfWeek')} className="ent-select">
                    {DAYS.slice(1).map((d, i) => (
                      <option key={i + 1} value={i + 1}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="ent-label">Section</label>
                  <input {...field('section')} placeholder="A" className="ent-input" />
                </div>

                <div>
                  <label className="ent-label">Start Time</label>
                  <input type="time" {...field('startTime')} className="ent-input font-mono" />
                </div>

                <div>
                  <label className="ent-label">End Time</label>
                  <input type="time" {...field('endTime')} className="ent-input font-mono" />
                </div>

                <div className="md:col-span-2">
                  <label className="ent-label">Subject Name</label>
                  <input
                    required
                    {...field('subjectName')}
                    placeholder="e.g., Database Management Systems"
                    className="ent-input"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="ent-label">Classroom</label>
                  <select {...field('classroomId')} className="ent-select">
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.building} · {c.name}
                        {c.capacity ? ` (Capacity: ${c.capacity})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end md:col-span-2">
                  <Button type="submit" loading={submitting}>Create Slot</Button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slot List */}
      <GlassCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#356B9A]" />
            <h2 className="text-sm font-semibold text-[#172B45]">Assigned Slots</h2>
          </div>
          <div className="flex items-center gap-3">
            {!listLoading && (
              <>
                <span className="font-mono text-xs text-[#64748B]">{entries.length} total</span>
                {entries.length > 0 && (
                  <button
                    onClick={() => setGroupByDayView((v) => !v)}
                    className="text-xs font-semibold text-[#356B9A] hover:text-[#172B45]"
                  >
                    {groupByDayView ? 'List View' : 'Group by Day'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {listLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-9 w-9 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : entries.length > 0 ? (
          groupByDayView ? (
            dayKeys.map((day) => (
              <div key={day}>
                <div className="flex items-center gap-2 bg-[#F8FAFC] px-5 py-2.5 border-t border-[#E2E8F0]">
                  <GraduationCap className="h-3.5 w-3.5" style={{ color: DAY_COLORS[Number(day)] }} />
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: DAY_COLORS[Number(day)] }}>
                    {DAYS[Number(day)]}
                  </span>
                  <span className="ml-auto font-mono text-xs text-[#94A3B8]">
                    {grouped[day].length} slot{grouped[day].length !== 1 ? 's' : ''}
                  </span>
                </div>
                {grouped[day].map((entry, i) => (
                  <SlotRow key={entry.id} entry={entry} onDelete={handleDelete} index={i} />
                ))}
              </div>
            ))
          ) : (
            entries.map((entry, i) => (
              <SlotRow key={entry.id} entry={entry} onDelete={handleDelete} index={i} />
            ))
          )
        ) : (
          <div className="p-6">
            <EmptyState
              icon={CalendarDays}
              title="No teaching slots created yet"
              description="Click Add Slot above to schedule a class session."
            />
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
