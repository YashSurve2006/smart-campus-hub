import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Download, FileText, ImageIcon, Paperclip, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { Button } from '../ui/Button';

function formatBytes(n) {
  if (n == null) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function NoticeAttachmentManager({ noticeId, onUpdated, readOnly = false }) {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = useCallback(async () => {
    if (!noticeId) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/notices/${noticeId}`);
      setAttachments(data.attachments || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load attachments');
    } finally {
      setLoading(false);
    }
  }, [noticeId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function downloadFile(att) {
    try {
      const res = await api.get(`/notices/${noticeId}/attachments/${att.id}/file`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.original_name || 'download';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Download failed');
    }
  }

  async function previewFile(att) {
    const ok =
      att.mime_type?.startsWith('image/') ||
      att.mime_type === 'application/pdf' ||
      att.mime_type?.includes('pdf');
    if (!ok) {
      downloadFile(att);
      return;
    }
    try {
      const res = await api.get(`/notices/${noticeId}/attachments/${att.id}/file`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Preview failed');
    }
  }

  async function onFileChange(e) {
    const input = e.target;
    const files = input.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const f of files) fd.append('files', f);
      await api.post(`/notices/${noticeId}/attachments`, fd);
      toast.success('Files attached');
      await refresh();
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      input.value = '';
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading attachments…
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B45] transition-colors hover:bg-[#F8FAFC]">
            <Paperclip className="h-3.5 w-3.5 text-[#356B9A]" />
            {uploading ? 'Uploading…' : 'Attach files'}
            <input
              type="file"
              className="hidden"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,application/pdf,image/*"
              disabled={uploading}
              onChange={onFileChange}
            />
          </label>
          <span className="text-xs text-[#64748B]">PDF, images, Word documents</span>
        </div>
      )}

      {!attachments.length ? (
        <p className="text-xs text-[#64748B]">No attachments attached to this notice.</p>
      ) : (
        <ul className="space-y-2">
          {attachments.map((att) => (
            <li
              key={att.id}
              className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  {att.mime_type?.startsWith('image/') ? (
                    <ImageIcon className="h-4 w-4 shrink-0 text-[#27845D]" />
                  ) : (
                    <FileText className="h-4 w-4 shrink-0 text-[#356B9A]" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#172B45]">
                      {att.original_name}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748B]">
                      {att.mime_type} · {formatBytes(att.size_bytes)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => previewFile(att)}
                  >
                    Preview
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => downloadFile(att)}
                    aria-label={`Download ${att.original_name}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
