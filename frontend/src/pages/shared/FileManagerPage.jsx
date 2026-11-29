import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Clock,
  File,
  FileStack,
  FileText,
  FileVideo,
  FolderOpen,
  HardDrive,
  Image,
  LayoutGrid,
  List,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';

const SCOPE_META = {
  avatar: {
    icon: Image,
    badge: 'border-[#356B9A]/30 bg-[#356B9A]/10 text-[#356B9A]',
    label: 'Avatar',
  },
  notice: {
    icon: FileText,
    badge: 'border-[#172B45]/25 bg-[#172B45]/5 text-[#172B45]',
    label: 'Notice',
  },
  banner: {
    icon: Image,
    badge: 'border-[#D69E36]/35 bg-[#D69E36]/10 text-[#9A6E14]',
    label: 'Banner',
  },
  attachment: {
    icon: File,
    badge: 'border-[#27845D]/30 bg-[#27845D]/10 text-[#27845D]',
    label: 'Attachment',
  },
  video: {
    icon: FileVideo,
    badge: 'border-[#C74646]/30 bg-[#C74646]/10 text-[#C74646]',
    label: 'Video',
  },
};

function getScopeMeta(scope = '') {
  return (
    SCOPE_META[scope.toLowerCase()] || {
      icon: File,
      badge: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]',
      label: scope || 'File',
    }
  );
}

function getMimeIcon(mime = '') {
  if (mime.startsWith('image/')) return Image;
  if (mime.startsWith('video/')) return FileVideo;
  if (mime.includes('pdf') || mime.includes('text')) return FileText;
  return File;
}

function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  if (b >= 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${b} B`;
}

export default function FileManagerPage() {
  const role = useAuthStore((s) => s.user?.role);
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [viewMode, setViewMode] = useState('list');
  const [refreshing, setRefreshing] = useState(false);

  async function load(silent = false) {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      const [f, s] = await Promise.all([
        api.get('/file-registry/me'),
        api.get('/file-registry/me/stats'),
      ]);
      setFiles(f.data.files || []);
      setStats(s.data.stats || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load files');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    try {
      setDeletingId(id);
      await api.delete(`/file-registry/me/${id}`);
      toast.success('File removed');
      await load(true);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  }

  const totalFiles = stats.reduce((s, r) => s + Number(r.cnt || 0), 0);
  const totalBytes = stats.reduce((s, r) => s + Number(r.bytes || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${role === 'admin' ? 'Admin' : 'My Account'} · File Registry`}
        title="File Manager"
        description="Manage uploaded attachments, event banners, and academic documents linked to your account."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#172B45] tabular-nums">
              <HardDrive className="h-3.5 w-3.5 text-[#356B9A]" />
              {totalFiles} {totalFiles === 1 ? 'file' : 'files'} · {formatBytes(totalBytes)}
            </div>

            <div className="flex overflow-hidden rounded border border-[#E2E8F0] bg-white">
              {[
                ['list', List, 'List view'],
                ['grid', LayoutGrid, 'Grid view'],
              ].map(([mode, Icon, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-label={label}
                  onClick={() => setViewMode(mode)}
                  className={`px-2.5 py-2 transition-colors ${
                    viewMode === mode
                      ? 'bg-[#172B45] text-white'
                      : 'text-[#64748B] hover:text-[#172B45]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => load(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#172B45] hover:bg-[#F8FAFC] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        }
      />

      {/* Storage Breakdown */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <FileStack className="h-4 w-4 text-[#356B9A]" />
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Storage Summary by Type
          </h2>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : stats.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => {
              const meta = getScopeMeta(s.scope);
              const Icon = meta.icon;
              const cnt = Number(s.cnt || 0);
              return (
                <div
                  key={s.scope}
                  className="rounded-md border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.badge}`}>
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-[#172B45] tabular-nums">{cnt}</p>
                  <p className="mt-0.5 font-mono text-xs text-[#64748B] tabular-nums">
                    {cnt === 1 ? 'file' : 'files'} · {formatBytes(s.bytes)}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-md border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#64748B]">
            No storage metrics recorded yet.
          </div>
        )}
      </section>

      {/* File List / Grid */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-[#356B9A]" />
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Uploaded Files ({files.length})
          </h2>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : !files.length ? (
          <EmptyState
            title="No tracked uploads yet"
            description="Attachments, banners, and submitted documents will appear here once uploaded."
          />
        ) : viewMode === 'list' ? (
          <div className="divide-y divide-[#E2E8F0] rounded-md border border-[#E2E8F0] bg-white">
            {files.map((file) => {
              const meta = getScopeMeta(file.scope);
              const MimeIcon = getMimeIcon(file.mime_type);
              const isDeleting = deletingId === file.id;

              return (
                <div
                  key={file.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
                      <MimeIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172B45]">
                        {file.original_name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B]">
                        <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.badge}`}>
                          {meta.label}
                        </span>
                        <span className="font-mono text-[11px]">{file.mime_type}</span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="h-3 w-3" />
                          {new Date(file.created_at).toLocaleString()}
                        </span>
                        {file.bytes != null && (
                          <span className="font-mono text-[11px] tabular-nums">
                            {formatBytes(file.bytes)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {file.scope !== 'avatar' ? (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => {
                        if (confirm('Delete this file record and stored file?')) remove(file.id);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#C74646]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#C74646] transition-colors hover:bg-[#C74646]/10 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isDeleting ? 'Removing...' : 'Delete'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#64748B]">
                      <Shield className="h-3 w-3" />
                      Protected
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {files.map((file) => {
              const meta = getScopeMeta(file.scope);
              const MimeIcon = getMimeIcon(file.mime_type);
              const isDeleting = deletingId === file.id;

              return (
                <div
                  key={file.id}
                  className="flex flex-col justify-between rounded-md border border-[#E2E8F0] bg-white p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]">
                        <MimeIcon className="h-5 w-5" />
                      </div>
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${meta.badge}`}>
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-3 truncate text-sm font-semibold text-[#172B45]">
                      {file.original_name}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-[#64748B]">
                      {file.mime_type}
                    </p>
                    <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#64748B] tabular-nums">
                      <span>{file.bytes != null ? formatBytes(file.bytes) : '—'}</span>
                      <span>{new Date(file.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-[#E2E8F0] pt-3">
                    {file.scope !== 'avatar' ? (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          if (confirm('Delete this file?')) remove(file.id);
                        }}
                        className="flex w-full items-center justify-center gap-1.5 rounded border border-[#C74646]/30 bg-white py-1.5 text-xs font-semibold text-[#C74646] hover:bg-[#C74646]/10 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {isDeleting ? 'Removing...' : 'Delete'}
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 font-mono text-[10px] font-semibold uppercase text-[#64748B]">
                        <Shield className="h-3 w-3" />
                        Protected Avatar
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
