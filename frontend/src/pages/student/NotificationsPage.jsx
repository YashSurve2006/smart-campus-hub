import { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Bell, BellOff, Check, CheckCheck, Clock } from 'lucide-react';
import api from '../../services/api';
import { GlassCard } from '../../components/ui/GlassCard';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function typeBadge(type) {
  const map = {
    notice: 'status-info',
    attendance: 'status-success',
    result: 'status-info',
    event: 'status-warning',
    alert: 'status-danger',
  };
  return map[type] || 'status-muted';
}

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/notifications');
      setItems(data.notifications || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onRefresh = () => load();
    window.addEventListener('sch:notify-refresh', onRefresh);
    return () => window.removeEventListener('sch:notify-refresh', onRefresh);
  }, [load]);

  async function markRead(id) {
    try {
      await api.post(`/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      );
    } catch {
      toast.error('Could not mark notification as read');
    }
  }

  async function readAll() {
    try {
      setMarkingAll(true);
      await api.post('/notifications/read-all');
      setItems((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      );
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Could not mark all as read');
    } finally {
      setMarkingAll(false);
    }
  }

  const unreadCount = items.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Account · Notifications"
        title="Notification Center"
        subtitle="Persisted campus alerts, assignment updates, and real-time broadcasts."
        badges={unreadCount > 0 ? [{ label: `${unreadCount} Unread`, color: 'blue', icon: Bell }] : []}
        actions={
          unreadCount > 0 && (
            <Button variant="outline" size="sm" loading={markingAll} icon={CheckCheck} onClick={readAll}>
              Mark All Read
            </Button>
          )
        }
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <GlassCard className="divide-y divide-[#E2E8F0] overflow-hidden">
          {items.map((n) => {
            const isUnread = !n.read_at;
            return (
              <div
                key={n.id}
                className={`flex items-start gap-4 px-5 py-4 transition-colors ${
                  isUnread ? 'bg-[#EFF4F9]/60' : 'bg-white hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white">
                  <Bell className={`h-4 w-4 ${isUnread ? 'text-[#356B9A]' : 'text-[#64748B]'}`} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm ${isUnread ? 'font-semibold text-[#172B45]' : 'font-medium text-[#475569]'}`}>
                      {n.title}
                    </p>
                    {n.type && <span className={`${typeBadge(n.type)} uppercase`}>{n.type}</span>}
                  </div>
                  <p className="mt-1 text-sm text-[#475569]">{n.message}</p>
                  <p className="mt-1.5 inline-flex items-center gap-1 font-mono text-xs text-[#64748B]">
                    <Clock className="h-3 w-3" />
                    {timeAgo(n.created_at)}
                  </p>
                </div>

                {isUnread && (
                  <Button
                    variant="outline"
                    size="xs"
                    icon={Check}
                    onClick={() => markRead(n.id)}
                    aria-label="Mark as read"
                  >
                    Mark read
                  </Button>
                )}
              </div>
            );
          })}
        </GlassCard>
      ) : (
        <EmptyState
          icon={BellOff}
          title="No notifications"
          description="You're caught up. New campus alerts and updates will appear here."
        />
      )}
    </div>
  );
}
