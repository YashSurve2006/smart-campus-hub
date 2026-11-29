import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Calendar, Download, MapPin, QrCode, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';

function basePath(role) {
  if (role === 'admin') return '/admin';
  if (role === 'faculty') return '/faculty';
  return '/student';
}

function eventPhase(starts, ends) {
  const now = Date.now();
  const s = new Date(starts).getTime();
  const e = new Date(ends).getTime();
  if (now < s) {
    return {
      label: 'Upcoming',
      cls: 'border-[#356B9A]/30 bg-[#356B9A]/10 text-[#356B9A]',
    };
  }
  if (now <= e) {
    return {
      label: 'Live Now',
      cls: 'border-[#27845D]/30 bg-[#27845D]/10 text-[#27845D]',
    };
  }
  return {
    label: 'Completed',
    cls: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]',
  };
}

export default function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const prefix = basePath(role);

  const [data, setData] = useState(null);
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  async function load() {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/events/${eventId}`);
      setData(res);
      setRegs([]);
      if (
        role === 'admin' ||
        (role === 'faculty' && Number(res.event?.created_by) === Number(user?.id))
      ) {
        const r = await api.get(`/events/${eventId}/registrations`);
        setRegs(r.data.registrations || []);
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Event not found');
      navigate(`${prefix}/events`);
    } finally {
      setLoading(false);
    }
  }

  async function downloadAttendees() {
    try {
      const res = await api.get(`/events/${eventId}/registrations/export`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `event-${eventId}-attendees.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Export failed');
    }
  }

  useEffect(() => {
    load();
  }, [eventId]);

  const countdown = useMemo(() => {
    if (!data?.event) return null;
    const s = new Date(data.event.starts_at).getTime();
    const diff = s - now;
    if (diff <= 0) return null;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${h}h ${m}m ${sec}s`;
  }, [data, now]);

  async function register() {
    try {
      await api.post(`/events/${eventId}/register`);
      toast.success('Registered');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  }

  async function unregister() {
    try {
      await api.delete(`/events/${eventId}/register`);
      toast.success('Unregistered');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  }

  if (loading || !data?.event) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  const ev = data.event;
  const phase = eventPhase(ev.starts_at, ev.ends_at);
  const canRegister = role === 'student' || role === 'faculty';
  const qrUrl = data.ticket?.registration_code
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
        `SCH-EVT:${ev.id}:${data.ticket.registration_code}`
      )}`
    : null;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`${prefix}/events`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#356B9A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Campus Events
        </Link>
      </div>

      <GlassCard className="overflow-hidden p-0">
        {ev.banner_url && (
          <div
            className="h-52 w-full border-b border-[#E2E8F0] bg-[#F8FAFC] bg-cover bg-center"
            style={{
              backgroundImage: `url(${
                ev.banner_url.startsWith('http')
                  ? ev.banner_url
                  : `${import.meta.env.VITE_API_BASE || ''}${ev.banner_url}`
              })`,
            }}
          />
        )}

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${phase.cls}`}
            >
              {phase.label}
            </span>
            <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-[#64748B]">
              {ev.category}
            </span>
            {countdown && (
              <span className="rounded border border-[#172B45]/20 bg-[#172B45]/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#172B45]">
                Starts in {countdown}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
            {ev.title}
          </h1>

          <div className="mt-4 grid gap-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Schedule
                </p>
                <p className="mt-0.5 font-mono text-xs text-[#172B45]">
                  {new Date(ev.starts_at).toLocaleString()} — {new Date(ev.ends_at).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Venue
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#172B45]">{ev.location}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#356B9A]" />
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Capacity
                </p>
                <p className="mt-0.5 font-mono text-sm font-medium text-[#172B45] tabular-nums">
                  {ev.registration_count ?? 0} registered
                  {ev.max_attendees ? ` / ${ev.max_attendees} max` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Event Details
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#475569]">
              {ev.description}
            </p>
          </div>

          {canRegister && phase.label !== 'Completed' && (
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#E2E8F0] pt-5">
              {!data.registered ? (
                <Button onClick={register}>Register for Event</Button>
              ) : (
                <>
                  <Button variant="secondary" onClick={unregister}>
                    Cancel Registration
                  </Button>
                  {qrUrl && (
                    <div className="flex items-center gap-4 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <img
                        src={qrUrl}
                        alt="Event registration QR"
                        className="h-20 w-20 rounded border border-[#E2E8F0] bg-white p-1"
                      />
                      <div className="text-xs text-[#64748B]">
                        <p className="flex items-center gap-1.5 font-semibold text-[#172B45]">
                          <QrCode className="h-3.5 w-3.5 text-[#356B9A]" />
                          Event Pass Code
                        </p>
                        <p className="mt-1 font-mono text-[11px] font-semibold text-[#172B45]">
                          {data.ticket?.registration_code}
                        </p>
                        <p className="mt-0.5 text-[11px]">Present code at venue check-in.</p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {(role === 'faculty' || role === 'admin') &&
            (Number(ev.created_by) === Number(user?.id) || role === 'admin') &&
            regs.length > 0 && (
              <div className="mt-8 border-t border-[#E2E8F0] pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#172B45]">
                      Registered Attendees ({regs.length})
                    </h2>
                    <p className="text-xs text-[#64748B]">Confirmed student and faculty registrations</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={downloadAttendees}>
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </Button>
                </div>

                <div className="mt-4 overflow-x-auto rounded border border-[#E2E8F0]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] bg-white">
                      {regs.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2.5 font-medium text-[#172B45]">
                            {r.first_name} {r.last_name}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-[#64748B]">{r.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      </GlassCard>
    </div>
  );
}
