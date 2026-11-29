import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Bell, Search, Trash2, User, Clock, MessageSquare } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

const getCategoryBadge = (notice) => {
  const t = `${notice.title || ''} ${notice.priority || ''} ${notice.notice_category || ''}`.toLowerCase();
  if (t.includes('urgent') || t.includes('alert') || t.includes('warning')) {
    return { classes: 'status-danger', label: 'Urgent', bar: 'border-l-[#C74646]' };
  }
  if (t.includes('exam') || t.includes('test') || t.includes('result') || t.includes('academic')) {
    return { classes: 'status-warning', label: 'Academic', bar: 'border-l-[#D69E36]' };
  }
  if (t.includes('event') || t.includes('fest') || t.includes('cultural')) {
    return { classes: 'status-info', label: 'Event', bar: 'border-l-[#356B9A]' };
  }
  return { classes: 'status-muted', label: 'General', bar: 'border-l-[#172B45]' };
};

function NoticeCard({ notice, onRemove }) {
  const [expanded, setExpanded] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const badge = getCategoryBadge(notice);

  const handleDelete = async () => {
    if (!confirm('Delete this notice permanently?')) return;
    setDeleting(true);
    await onRemove(notice.id);
    setDeleting(false);
  };

  return (
    <div
      className={`rounded-lg border border-[#E2E8F0] border-l-4 ${badge.bar} bg-white p-5 shadow-card`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={badge.classes}>{badge.label}</span>
            {notice.target_role && (
              <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] uppercase text-[#64748B]">
                Audience: {notice.target_role}
              </span>
            )}
            <h3 className="text-base font-semibold text-[#172B45]">{notice.title}</h3>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {notice.author_first_name} {notice.author_last_name}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Clock className="h-3.5 w-3.5" />
              {new Date(notice.created_at).toLocaleString()}
            </span>
          </div>

          <p className={`mt-3 text-sm leading-relaxed text-[#475569] ${!expanded ? 'line-clamp-2' : ''}`}>
            {notice.body}
          </p>

          {notice.body?.length > 140 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1.5 text-xs font-semibold text-[#356B9A] hover:text-[#172B45]"
            >
              {expanded ? 'Show less' : 'Read full notice'}
            </button>
          )}
        </div>

        <Button
          size="xs"
          variant="danger"
          icon={Trash2}
          loading={deleting}
          onClick={handleDelete}
          className="shrink-0 self-start"
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

export default function ManageNotices() {
  const [notices, setNotices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/notices', { params: { search: search || undefined } });
      setNotices(data.notices || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load notices');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, search ? 200 : 0);
    return () => clearTimeout(t);
  }, [search]);

  async function remove(id) {
    try {
      await api.delete(`/notices/${id}`);
      toast.success('Notice removed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete notice');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Communications"
        title="Notice Board Moderation"
        subtitle="Review, filter, and moderate campus-wide notices issued by faculty and administration."
        badge={{ label: `${notices.length} Notices`, icon: Bell, color: 'indigo' }}
      />

      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notice titles or contents…"
            className="ent-input pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-28 rounded-lg border border-[#E2E8F0] bg-white" />
          ))}
        </div>
      ) : notices.length ? (
        <div className="space-y-3">
          {notices.map((n) => (
            <NoticeCard key={n.id} notice={n} onRemove={remove} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={MessageSquare}
          title="No notices found"
          description="No institutional notices match your current search filter."
        />
      )}
    </div>
  );
}
