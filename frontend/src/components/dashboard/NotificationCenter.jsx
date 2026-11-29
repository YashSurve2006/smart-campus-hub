import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellDot, CheckCheck, ExternalLink, Inbox } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

export function NotificationCenter() {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [marking, setMarking] = useState(false);
  const wrapRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.notifications || []);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const on = () => load();
    window.addEventListener('sch:notify-refresh', on);
    return () => window.removeEventListener('sch:notify-refresh', on);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const unread = items.filter((n) => !n.read_at).length;
  const prefix =
    user?.role === 'faculty'
      ? '/faculty'
      : user?.role === 'admin'
        ? '/admin'
        : '/student';

  async function markOne(id, e) {
    e.stopPropagation();
    try {
      await api.post(`/notifications/${id}/read`);
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
      );
    } catch {
      toast.error('Could not mark as read');
    }
  }

  async function markAll() {
    if (!unread || marking) return;
    setMarking(true);
    try {
      await Promise.all(
        items.filter((n) => !n.read_at).map((n) => api.post(`/notifications/${n.id}/read`))
      );
      setItems((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      );
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Could not mark all as read');
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#172B45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#356B9A]"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ''}`}
      >
        {unread > 0 ? (
          <BellDot className="h-4 w-4 text-[#356B9A]" />
        ) : (
          <Bell className="h-4 w-4" />
        )}

        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C74646] px-1 font-mono text-[10px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,22rem)] overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-elevated">
          <div className="flex items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5 text-[#64748B]" />
              <p className="text-xs font-semibold uppercase tracking-wider text-[#172B45]">
                Notifications
              </p>
              {unread > 0 && (
                <span className="rounded border border-[#C5D9EB] bg-[#EFF4F9] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#356B9A]">
                  {unread}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={markAll}
                  disabled={marking}
                  className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#172B45]"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all
                </button>
              )}
              <Link
                to={`${prefix}/notifications`}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#356B9A] hover:text-[#172B45]"
              >
                View all
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="scrollbar-thin max-h-80 overflow-y-auto divide-y divide-[#E2E8F0]">
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <Inbox className="h-6 w-6 text-[#94A3B8]" />
                <p className="text-xs text-[#64748B]">No notifications yet.</p>
              </div>
            ) : (
              items.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 transition-colors ${
                    !n.read_at ? 'bg-[#EFF4F9]/60' : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#172B45]">{n.title}</p>
                    {!n.read_at && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#356B9A]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#475569] line-clamp-2">{n.message}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#64748B]">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                    {!n.read_at && (
                      <button
                        type="button"
                        onClick={(e) => markOne(n.id, e)}
                        className="text-[11px] font-semibold text-[#356B9A] hover:text-[#172B45]"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
