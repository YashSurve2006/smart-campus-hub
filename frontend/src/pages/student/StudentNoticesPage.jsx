import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Bookmark, CheckCircle2, Circle, Filter, Search, Megaphone } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { NoticeAttachmentManager } from '../../components/notices/NoticeAttachmentManager';

const categories = [
  { id: '', label: 'All Categories' },
  { id: 'general', label: 'General' },
  { id: 'academic', label: 'Academic' },
  { id: 'exam', label: 'Exam' },
  { id: 'hostel', label: 'Hostel' },
  { id: 'other', label: 'Other' },
];

const priorities = [
  { id: '', label: 'Any Priority' },
  { id: 'normal', label: 'Normal' },
  { id: 'high', label: 'High' },
  { id: 'urgent', label: 'Urgent' },
];

function priorityBadge(p) {
  const map = {
    urgent: 'status-danger',
    high: 'status-warning',
    normal: 'status-muted',
  };
  return map[p] || map.normal;
}

export default function StudentNoticesPage() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, unreadRes] = await Promise.all([
        api.get('/notices', {
          params: {
            search: search || undefined,
            noticeCategory: category || undefined,
            priority: priority || undefined,
            favoritesOnly: favoritesOnly ? 1 : undefined,
            unreadOnly: unreadOnly ? 1 : undefined,
            limit: 60,
          },
        }),
        api.get('/notices/meta/unread-count'),
      ]);
      setNotices(listRes.data.notices || []);
      setUnreadCount(unreadRes.data.unreadCount ?? 0);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load notices');
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, favoritesOnly, unreadOnly]);

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    const onDash = () => load();
    window.addEventListener('sch:dashboard-refresh', onDash);
    return () => window.removeEventListener('sch:dashboard-refresh', onDash);
  }, [load]);

  async function openDetail(n) {
    setDetail(n);
    try {
      await api.post(`/notices/${n.id}/read`);
      load();
    } catch {
      /* ignore */
    }
  }

  async function toggleFavorite(n, e) {
    e?.stopPropagation();
    try {
      if (Number(n.is_favorite)) {
        await api.delete(`/notices/${n.id}/favorite`);
        toast.success('Removed from saved notices');
      } else {
        await api.post(`/notices/${n.id}/favorite`);
        toast.success('Notice saved');
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update bookmark');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Student · Communications"
        title="Notice Center"
        subtitle="Official circulars, academic announcements, and department updates."
        badge={{ label: `${unreadCount} Unread`, color: 'blue' }}
      />

      <div className="flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notice titles and contents…"
            className="ent-input pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#64748B]" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="ent-select w-40">
            {categories.map((c) => (
              <option key={c.id || 'all'} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="ent-select w-36">
            {priorities.map((p) => (
              <option key={p.id || 'any'} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <Button
            type="button"
            size="sm"
            variant={unreadOnly ? 'primary' : 'outline'}
            onClick={() => setUnreadOnly((v) => !v)}
          >
            Unread Only
          </Button>
          <Button
            type="button"
            size="sm"
            variant={favoritesOnly ? 'primary' : 'outline'}
            icon={Bookmark}
            onClick={() => setFavoritesOnly((v) => !v)}
          >
            Saved
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : notices.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {notices.map((n) => (
            <GlassCard
              key={n.id}
              variant="interactive"
              role="button"
              tabIndex={0}
              onClick={() => openDetail(n)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') openDetail(n);
              }}
              className="p-5 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!Number(n.is_read) ? (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-[#356B9A]" title="Unread" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#27845D]" title="Read" />
                    )}
                    <span className={`${priorityBadge(n.priority)} uppercase`}>
                      {n.priority || 'normal'}
                    </span>
                    <span className="status-muted uppercase">{n.notice_category || 'general'}</span>
                  </div>
                  <h2 className="mt-2.5 text-base font-semibold text-[#172B45]">{n.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-[#475569]">{n.body}</p>
                  <p className="mt-3 font-mono text-xs text-[#64748B]">
                    {n.author_first_name} {n.author_last_name} · {new Date(n.created_at).toLocaleString()}
                    {Number(n.attachment_count) > 0 && ` · ${n.attachment_count} attachment(s)`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => toggleFavorite(n, e)}
                  className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172B45]"
                  aria-label="Toggle bookmark"
                >
                  <Bookmark
                    className={`h-4 w-4 ${Number(n.is_favorite) ? 'fill-[#356B9A] text-[#356B9A]' : ''}`}
                  />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Megaphone}
          title="No notices match your filters"
          description="Try resetting your category, priority, or search criteria."
        />
      )}

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.title || ''} size="lg">
        {detail && (
          <div className="space-y-4">
            <p className="font-mono text-xs text-[#64748B]">
              {detail.author_first_name} {detail.author_last_name} ·{' '}
              {new Date(detail.created_at).toLocaleString()}
            </p>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#172B45]">{detail.body}</p>
            <div className="border-t border-[#E2E8F0] pt-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Attachments
              </p>
              <NoticeAttachmentManager noticeId={detail.id} readOnly />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-[#E2E8F0] pt-3">
              <Button type="button" variant="outline" onClick={() => setDetail(null)}>
                Close
              </Button>
              <Button type="button" icon={Bookmark} onClick={() => toggleFavorite(detail)}>
                {Number(detail.is_favorite) ? 'Remove Bookmark' : 'Save Notice'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
