import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Search, Plus, X, Clock, Send, AlertTriangle, Info, Bell } from 'lucide-react';
import api from '../../services/api';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

const PRIORITY_CONFIG = {
  urgent: {
    cls: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
    dot: '#C74646',
    stripe: 'border-l-[#C74646]',
    icon: AlertTriangle,
  },
  high: {
    cls: 'bg-[#FDF6E9] text-[#9A6B16] border-[#F0D9A8]',
    dot: '#D69E36',
    stripe: 'border-l-[#D69E36]',
    icon: Bell,
  },
  normal: {
    cls: 'bg-[#EAF6F4] text-[#279B91] border-[#A7DDD9]',
    dot: '#279B91',
    stripe: 'border-l-[#279B91]',
    icon: Info,
  },
};

function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.normal;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${cfg.cls}`}>
      <Icon className="h-3 w-3" />
      {priority}
    </span>
  );
}

function TargetBadge({ role }) {
  return (
    <span className="inline-flex rounded border border-[#C5D9EB] bg-[#EAF3FB] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#356B9A]">
      {role === 'all' ? 'Everyone' : role}
    </span>
  );
}

function NoticeCard({ notice, index }) {
  const cfg = PRIORITY_CONFIG[notice.priority] || PRIORITY_CONFIG.normal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <GlassCard
        className={`border-l-4 p-4 transition-all hover:shadow-elevated ${cfg.stripe}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: `${cfg.dot}20`, color: cfg.dot }}
            >
              {(() => { const Icon = cfg.icon; return <Icon className="h-3.5 w-3.5" />; })()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#172B45] leading-snug">{notice.title}</p>
              <p className="mt-1.5 text-sm text-[#475569] line-clamp-2">{notice.body}</p>
            </div>
          </div>
          <PriorityBadge priority={notice.priority} />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-2.5">
          <TargetBadge role={notice.target_role} />
          {notice.notice_category && (
            <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#64748B]">
              {notice.notice_category}
            </span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 font-mono text-xs text-[#94A3B8]">
            <Clock className="h-3.5 w-3.5" />
            {new Date(notice.created_at).toLocaleDateString()}
          </span>
        </div>
      </GlassCard>
    </motion.div>
  );
}

const EMPTY = { title: '', body: '', targetRole: 'all', noticeCategory: 'general', priority: 'normal' };

export default function FacultyNotices() {
  const [notices, setNotices] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notices', { params: { search: search || undefined } });
      setNotices(data.notices || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load]);

  const field = (key) => ({
    value: form[key],
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  async function submit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/notices', form);
      toast.success('Notice published successfully');
      setForm(EMPTY);
      setShowForm(false);
      setLoading(true);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish notice');
    } finally {
      setSubmitting(false);
    }
  }

  const urgentCount = notices.filter((n) => n.priority === 'urgent').length;
  const highCount = notices.filter((n) => n.priority === 'high').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <PageHeader
        breadcrumb="Faculty · Communications"
        title="Department & Campus Notices"
        subtitle="Publish official announcements targeted to students, faculty, or the entire campus."
        actions={
          <Button
            variant={showForm ? 'outline' : 'primary'}
            size="sm"
            icon={showForm ? X : Plus}
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? 'Cancel' : 'Compose Notice'}
          </Button>
        }
      />

      {/* Stats strip */}
      {!loading && notices.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <span className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-semibold text-[#172B45] shadow-card">
            <Megaphone className="h-4 w-4 text-[#356B9A]" />
            {notices.length} Notices
          </span>
          {urgentCount > 0 && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#EBBDBD] bg-[#FBEFEF] px-3 py-2 text-sm font-semibold text-[#C74646]">
              <AlertTriangle className="h-4 w-4" />
              {urgentCount} Urgent
            </span>
          )}
          {highCount > 0 && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-[#F0D9A8] bg-[#FDF6E9] px-3 py-2 text-sm font-semibold text-[#9A6B16]">
              <Bell className="h-4 w-4" />
              {highCount} High Priority
            </span>
          )}
        </div>
      )}

      {/* Compose Form */}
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
                  <Megaphone className="h-4 w-4 text-[#356B9A]" /> Compose New Notice
                </h2>
              </div>

              <form className="space-y-4 p-5" onSubmit={submit}>
                <div>
                  <label className="ent-label">Notice Title *</label>
                  <input
                    required
                    {...field('title')}
                    placeholder="e.g., Mid-Semester Practical Examination Schedule"
                    className="ent-input"
                    maxLength={255}
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#172B45]">Announcement Details *</label>
                    <span className="font-mono text-xs text-[#64748B]">{form.body.length}/2000</span>
                  </div>
                  <textarea
                    required
                    rows={4}
                    {...field('body')}
                    placeholder="Enter detailed notice instructions…"
                    className="ent-textarea"
                    maxLength={2000}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="ent-label">Target Audience</label>
                    <select {...field('targetRole')} className="ent-select">
                      <option value="all">Everyone</option>
                      <option value="student">Students Only</option>
                      <option value="faculty">Faculty Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="ent-label">Category</label>
                    <select {...field('noticeCategory')} className="ent-select">
                      <option value="general">General</option>
                      <option value="academic">Academic</option>
                      <option value="exam">Exam</option>
                      <option value="hostel">Hostel</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="ent-label">Priority</label>
                    <select {...field('priority')} className="ent-select">
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                {/* Priority Preview */}
                {form.priority !== 'normal' && (
                  <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                    PRIORITY_CONFIG[form.priority]?.cls || ''
                  }`}>
                    {(() => { const Icon = PRIORITY_CONFIG[form.priority]?.icon; return Icon ? <Icon className="h-4 w-4" /> : null; })()}
                    This notice will be marked as <strong className="ml-1 capitalize">{form.priority} priority</strong>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button type="submit" loading={submitting} icon={Send}>
                    Publish Notice
                  </Button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-card">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notices by title or content…"
            className="ent-input pl-9 pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-2.5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : notices.length > 0 ? (
        <div className="space-y-3">
          {notices.map((n, i) => (
            <NoticeCard key={n.id} notice={n} index={i} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Megaphone}
          title={search ? 'No notices match your search' : 'No notices published yet'}
          description={search ? 'Try different keywords.' : 'Click Compose Notice to broadcast an announcement.'}
        />
      )}
    </motion.div>
  );
}
