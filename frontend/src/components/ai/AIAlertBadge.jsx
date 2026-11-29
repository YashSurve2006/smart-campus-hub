import { AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useState } from 'react';

const SEVERITY_CONFIG = {
  critical: {
    bg: 'bg-[#FBEFEF]',
    border: 'border-[#EBBDBD]',
    text: 'text-[#C74646]',
    dot: 'bg-[#C74646]',
    label: 'CRITICAL',
  },
  warning: {
    bg: 'bg-[#FDF6E9]',
    border: 'border-[#F0D9A8]',
    text: 'text-[#9A6B16]',
    dot: 'bg-[#D69E36]',
    label: 'WARNING',
  },
  info: {
    bg: 'bg-[#EFF4F9]',
    border: 'border-[#C5D9EB]',
    text: 'text-[#356B9A]',
    dot: 'bg-[#356B9A]',
    label: 'INFO',
  },
};

export function AIAlertBadge({ severity = 'info', label }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.info;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cfg.bg} ${cfg.border} ${cfg.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {label || cfg.label}
    </span>
  );
}

export function AIAlertCard({ severity = 'info', title, message, onDismiss }) {
  const [visible, setVisible] = useState(true);
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.info;
  const Icon = severity === 'critical' ? AlertTriangle : severity === 'warning' ? AlertCircle : Info;

  if (!visible) return null;

  function handleDismiss() {
    setVisible(false);
    onDismiss?.();
  }

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-3.5 ${cfg.bg} ${cfg.border}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.text}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <AIAlertBadge severity={severity} />
              {title && <p className="text-sm font-semibold text-[#172B45]">{title}</p>}
            </div>
            {message && <p className="text-xs leading-relaxed text-[#475569]">{message}</p>}
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss alert"
            className="shrink-0 rounded p-1 text-[#64748B] hover:bg-white/70 hover:text-[#172B45]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
