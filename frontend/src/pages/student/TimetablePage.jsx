import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin, User2, BookOpen } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';
import { GlassCard } from '../../components/ui/GlassCard';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const DAYS = [
  { v: 1, label: 'Mon', full: 'Monday' },
  { v: 2, label: 'Tue', full: 'Tuesday' },
  { v: 3, label: 'Wed', full: 'Wednesday' },
  { v: 4, label: 'Thu', full: 'Thursday' },
  { v: 5, label: 'Fri', full: 'Friday' },
  { v: 6, label: 'Sat', full: 'Saturday' },
  { v: 7, label: 'Sun', full: 'Sunday' },
];

const SUBJECT_ACCENTS = ['#356B9A', '#279B91', '#5965B8', '#8067B8', '#D69E36', '#27845D'];

function SlotCard({ entry, isToday, index }) {
  const now = new Date();
  const [startH, startM] = (entry.start_time || '0:0').split(':').map(Number);
  const [endH, endM] = (entry.end_time || '0:0').split(':').map(Number);
  const startMin = startH * 60 + startM;
  const endMin = endH * 60 + endM;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isLive = isToday && nowMin >= startMin && nowMin <= endMin;
  const accent = isLive ? '#279B91' : SUBJECT_ACCENTS[index % SUBJECT_ACCENTS.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      <GlassCard
        variant="elevated"
        className="overflow-hidden"
        style={{ borderTop: `3px solid ${accent}` }}
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: `${accent}14`,
                  borderColor: `${accent}30`,
                  color: accent,
                }}
              >
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#172B45]">{entry.subject_name}</p>
                {(entry.subject_code || entry.code) && (
                  <p className="mt-0.5 font-mono text-xs font-medium text-[#64748B]">
                    {entry.subject_code || entry.code}
                  </p>
                )}
              </div>
            </div>
            {isLive && (
              <span className="badge-teal shrink-0">
                <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#279B91] animate-pulse" />
                Live Now
              </span>
            )}
          </div>

          <div className="mt-4 space-y-2 border-t border-[#F1F5F9] pt-3 text-xs text-[#475569]">
            <div className="flex items-center gap-2 font-mono font-semibold text-[#172B45]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#356B9A]" />
              <span>
                {entry.start_time?.slice(0, 5)} – {entry.end_time?.slice(0, 5)}
              </span>
            </div>
            {entry.building && (
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <span className="truncate">
                  {entry.building} · {entry.classroom_name || entry.room}
                </span>
              </div>
            )}
            {(entry.faculty_first_name || entry.faculty_last_name) && (
              <div className="flex items-center gap-2">
                <User2 className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                <span>
                  {entry.faculty_first_name} {entry.faculty_last_name}
                </span>
              </div>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function TimetablePage() {
  const user = useAuthStore((s) => s.user);
  const todayDay = (() => {
    const d = new Date().getDay();
    return d === 0 ? 7 : d;
  })();
  const [day, setDay] = useState(todayDay);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  const deptId = user?.profile?.departmentId;
  const semester = user?.profile?.semester;

  useEffect(() => {
    if (!deptId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      try {
        const { data } = await api.get('/timetable', {
          params: { departmentId: deptId, semester, dayOfWeek: day },
        });
        setEntries(data.entries || []);
      } finally {
        setLoading(false);
      }
    })();
  }, [deptId, semester, day]);

  const selectedDay = DAYS.find((d) => d.v === day);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Schedule"
        title="Weekly Timetable"
        subtitle="Class schedule synchronized with your enrolled department and semester."
        accent="teal"
      />

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-card">
        {DAYS.map((d) => {
          const isActive = day === d.v;
          return (
            <button
              key={d.v}
              type="button"
              onClick={() => setDay(d.v)}
              className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive ? 'text-white' : 'text-[#64748B] hover:bg-[#F6F7FA] hover:text-[#172B45]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="studentDayTab"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-[#172B45]"
                />
              )}
              <span className="relative z-10 sm:hidden">{d.label}</span>
              <span className="relative z-10 hidden sm:inline">{d.full}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-full" />
            </div>
          ))}
        </div>
      ) : entries.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {entries.map((e, i) => (
            <SlotCard key={e.id} entry={e} isToday={day === todayDay} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CalendarDays}
          title={`No classes scheduled for ${selectedDay?.full}`}
          description="Select another weekday above to inspect the rest of your timetable."
        />
      )}
    </div>
  );
}
