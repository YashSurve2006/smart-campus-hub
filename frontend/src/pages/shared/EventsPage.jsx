import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Calendar, MapPin, Plus, Star, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { PageHeader } from '../../components/ui/PageHeader';

export default function EventsPage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const [events, setEvents] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'general',
    location: '',
    startsAt: '',
    endsAt: '',
    targetRole: 'all',
    isFeatured: false,
    maxAttendees: '',
    bannerUrl: '',
  });
  const [bannerFile, setBannerFile] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [pendingEventId, setPendingEventId] = useState(null);
  const [creating, setCreating] = useState(false);

  const prefix = role === 'admin' ? '/admin' : role === 'faculty' ? '/faculty' : '/student';
  const apiBase = import.meta.env.VITE_API_BASE || '';

  const resolveAssetUrl = useCallback(
    (url) => {
      if (!url) return '';
      if (url.startsWith('http://') || url.startsWith('https://')) return url;
      return `${apiBase}${url}`;
    },
    [apiBase]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 80 };
      if (tab === 'upcoming') params.status = 'upcoming';
      if (tab === 'live') params.status = 'live';
      if (tab === 'past') params.status = 'past';
      const [fe, ev] = await Promise.all([
        api.get('/events/featured'),
        api.get('/events', { params }),
      ]);
      setFeatured(fe.data.events || []);
      setEvents(ev.data.events || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load events');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  async function register(id) {
    try {
      setPendingEventId(id);
      await api.post(`/events/${id}/register`);
      toast.success('Registered for event');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Registration failed');
    } finally {
      setPendingEventId(null);
    }
  }

  async function unregister(id) {
    try {
      setPendingEventId(id);
      await api.delete(`/events/${id}/register`);
      toast.success('Removed registration');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not unregister');
    } finally {
      setPendingEventId(null);
    }
  }

  async function removeEvent(id) {
    if (!confirm('Delete this event?')) return;
    try {
      setPendingEventId(id);
      await api.delete(`/events/${id}`);
      toast.success('Event deleted');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    } finally {
      setPendingEventId(null);
    }
  }

  async function uploadBannerIfNeeded() {
    if (!bannerFile) return form.bannerUrl || null;
    const fd = new FormData();
    fd.append('banner', bannerFile);
    const { data } = await api.post('/events/upload/banner', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  }

  function toSqlDatetime(v) {
    if (!v) return '';
    const s = v.includes('T') ? v.replace('T', ' ') : v;
    return s.length === 16 ? `${s}:00` : s;
  }

  async function submitCreate(e) {
    e.preventDefault();
    try {
      setCreating(true);
      const bannerUrl = await uploadBannerIfNeeded();
      await api.post('/events', {
        ...form,
        startsAt: toSqlDatetime(form.startsAt),
        endsAt: toSqlDatetime(form.endsAt),
        maxAttendees: form.maxAttendees ? Number(form.maxAttendees) : undefined,
        bannerUrl: bannerUrl || undefined,
      });
      toast.success('Event published');
      setCreateOpen(false);
      setBannerFile(null);
      setForm({
        title: '',
        description: '',
        category: 'general',
        location: '',
        startsAt: '',
        endsAt: '',
        targetRole: 'all',
        isFeatured: false,
        maxAttendees: '',
        bannerUrl: '',
      });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create event');
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
        <Skeleton className="h-28" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Campus Calendar & Registrations"
        title="Campus Events"
        description="Official academic seminars, cultural schedules, registrations, and realtime event notices."
        actions={
          (role === 'faculty' || role === 'admin') && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New Event
            </Button>
          )
        }
      />

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'live', label: 'Live Now' },
          { id: 'past', label: 'Past Events' },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#172B45] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#172B45]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Featured Events */}
      {featured.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Featured Events
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {featured.map((ev) => (
              <GlassCard key={ev.id} className="overflow-hidden p-0">
                {ev.banner_url && (
                  <div
                    className="h-36 w-full border-b border-[#E2E8F0] bg-[#F8FAFC] bg-cover bg-center"
                    style={{ backgroundImage: `url(${resolveAssetUrl(ev.banner_url)})` }}
                  />
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded border border-[#D69E36]/30 bg-[#D69E36]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9A6E14]">
                      <Star className="h-3 w-3" />
                      Featured
                    </span>
                    <span className="font-mono text-[11px] uppercase text-[#64748B]">
                      {ev.category}
                    </span>
                  </div>
                  <Link to={`${prefix}/events/${ev.id}`} className="mt-2.5 block">
                    <h3 className="text-lg font-semibold text-[#172B45] hover:text-[#356B9A]">
                      {ev.title}
                    </h3>
                  </Link>
                  <div className="mt-2 space-y-1 text-sm text-[#64748B]">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#356B9A]" />
                      <span className="font-mono text-xs">{new Date(ev.starts_at).toLocaleString()}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#356B9A]" />
                      <span>{ev.location}</span>
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      to={`${prefix}/events/${ev.id}`}
                      className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#172B45] hover:bg-white"
                    >
                      View Details
                    </Link>
                    {(role === 'student' || role === 'faculty') && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => register(ev.id)}
                        disabled={pendingEventId === ev.id}
                      >
                        <Users className="h-3.5 w-3.5" />
                        Register
                      </Button>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* Event Directory */}
      <section className="space-y-3">
        <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          Event Directory ({events.length})
        </h2>

        {events.length === 0 ? (
          <EmptyState
            title={`No ${tab} events found`}
            description="When faculty or administrators schedule campus events, they will appear in this register."
          />
        ) : (
          <div className="divide-y divide-[#E2E8F0] rounded-md border border-[#E2E8F0] bg-white">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#356B9A]">
                      {ev.category}
                    </span>
                    <span className="font-mono text-xs text-[#64748B]">
                      {new Date(ev.starts_at).toLocaleString()}
                    </span>
                  </div>
                  <Link
                    to={`${prefix}/events/${ev.id}`}
                    className="mt-1.5 block text-base font-semibold text-[#172B45] hover:text-[#356B9A]"
                  >
                    {ev.title}
                  </Link>
                  {ev.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-[#64748B]">
                      {ev.description}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {ev.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Users className="h-3.5 w-3.5" />
                      {ev.registration_count ?? 0} registered
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    to={`${prefix}/events/${ev.id}`}
                    className="rounded border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#172B45] hover:bg-[#F8FAFC]"
                  >
                    Details
                  </Link>
                  {(role === 'student' || role === 'faculty') && (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => register(ev.id)}
                        disabled={pendingEventId === ev.id}
                      >
                        Register
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => unregister(ev.id)}
                        disabled={pendingEventId === ev.id}
                      >
                        Unregister
                      </Button>
                    </>
                  )}
                  {(role === 'admin' || role === 'faculty') && (
                    <button
                      type="button"
                      onClick={() => removeEvent(ev.id)}
                      disabled={pendingEventId === ev.id}
                      className="inline-flex items-center gap-1 rounded border border-[#C74646]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#C74646] transition-colors hover:bg-[#C74646]/10 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Publish Campus Event"
        size="lg"
      >
        <form className="space-y-4" onSubmit={submitCreate}>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Event Title
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Annual Technical Symposium"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Outline agenda, speakers, or participation instructions"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {['general', 'academic', 'cultural', 'sports', 'career'].map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Target Audience
              </label>
              <select
                value={form.targetRole}
                onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))}
              >
                <option value="all">Everyone</option>
                <option value="student">Students</option>
                <option value="faculty">Faculty</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Location / Venue
            </label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="e.g. Main Auditorium, Block A"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Starts At
              </label>
              <input
                type="datetime-local"
                required
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Ends At
              </label>
              <input
                type="datetime-local"
                required
                value={form.endsAt}
                onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Max Attendees <span className="font-normal normal-case">(optional)</span>
              </label>
              <input
                type="number"
                min={1}
                value={form.maxAttendees}
                onChange={(e) => setForm((f) => ({ ...f, maxAttendees: e.target.value }))}
                className="font-mono"
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id="feat"
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
              />
              <label htmlFor="feat" className="text-sm font-medium text-[#172B45]">
                Mark as featured banner
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Banner Image (PNG, JPG, WebP)
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E2E8F0] pt-4">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? 'Publishing...' : 'Publish Event'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
