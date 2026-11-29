import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Shield, ChevronLeft, ChevronRight, RefreshCw, Activity } from 'lucide-react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';

function getActionBadge(action = '') {
  const a = action.toLowerCase();
  if (a.includes('delete') || a.includes('remove') || a.includes('fail')) return 'status-danger';
  if (a.includes('login') || a.includes('sign') || a.includes('publish')) return 'status-success';
  if (a.includes('update') || a.includes('edit') || a.includes('patch') || a.includes('warn')) return 'status-warning';
  if (a.includes('create') || a.includes('add') || a.includes('register')) return 'status-info';
  return 'status-muted';
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load(p = page, silent = false) {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      const { data } = await api.get('/admin/audit-logs', { params: { page: p, limit: 25 } });
      setLogs(data.logs || []);
      setPages(data.pagination?.pages || 1);
      setPage(data.pagination?.page || 1);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load(1);
  }, []);

  const pageNums = Array.from({ length: Math.min(pages, 7) }, (_, i) => {
    if (pages <= 7) return i + 1;
    if (page <= 4) return i + 1;
    if (page >= pages - 3) return pages - 6 + i;
    return page - 3 + i;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Administration · Governance"
        title="Security Audit Logs"
        subtitle="Chronological, tamper-evident log of authentication events, CRUD mutations, and administrative actions."
        badge={{ label: `Page ${page} of ${pages}`, icon: Activity, color: 'indigo' }}
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={RefreshCw}
            loading={refreshing}
            onClick={() => load(page, true)}
          >
            Refresh
          </Button>
        }
      />

      {loading ? (
        <TableSkeleton rows={8} cols={4} />
      ) : logs.length ? (
        <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#356B9A]" />
              <span className="text-sm font-semibold text-[#172B45]">Activity Trail</span>
              <span className="rounded border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-xs text-[#64748B]">
                {logs.length} entries
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Action
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Target Entity
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Actor
                  </th>
                  <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="ent-table-row">
                    <td className="px-4 py-3">
                      <span className={`${getActionBadge(l.action)} font-mono`}>
                        {l.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#475569]">
                      {l.entity_type ? `${l.entity_type}${l.entity_id ? ` #${l.entity_id}` : ''}` : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#172B45]">
                      {l.actor_email || 'System'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#64748B]">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <p className="font-mono text-xs text-[#64748B]">
                Page {page} of {pages}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => load(page - 1)}
                  disabled={page <= 1}
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {pageNums.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => load(n)}
                    className={`flex h-7 min-w-[28px] items-center justify-center rounded border px-1.5 font-mono text-xs font-medium ${
                      n === page
                        ? 'border-[#172B45] bg-[#172B45] text-white'
                        : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => load(page + 1)}
                  disabled={page >= pages}
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={Shield}
          title="No audit records found"
          description="Security and administrative logs will appear here as actions occur."
        />
      )}
    </div>
  );
}
