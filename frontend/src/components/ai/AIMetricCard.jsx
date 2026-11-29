import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const TREND_CONFIG = {
  improving: { icon: TrendingUp, color: 'text-[#27845D]', label: 'Improving' },
  declining: { icon: TrendingDown, color: 'text-[#C74646]', label: 'Declining' },
  stable:    { icon: Minus, color: 'text-[#64748B]', label: 'Stable' },
  unknown:   { icon: Minus, color: 'text-[#94A3B8]', label: '—' },
};

const CARD_COLORS = {
  cyan: {
    stripe: '#279B91',
    iconBg: 'bg-[#EAF6F4] text-[#279B91] border-[#A8D9D5]',
  },
  indigo: {
    stripe: '#5965B8',
    iconBg: 'bg-[#F0F0FC] text-[#5965B8] border-[#C0C4E8]',
  },
  emerald: {
    stripe: '#27845D',
    iconBg: 'bg-[#EBF5F0] text-[#27845D] border-[#B7DFCC]',
  },
  amber: {
    stripe: '#D69E36',
    iconBg: 'bg-[#FDF6E9] text-[#9A6B16] border-[#F0D9A8]',
  },
  rose: {
    stripe: '#C74646',
    iconBg: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
  },
  purple: {
    stripe: '#8067B8',
    iconBg: 'bg-[#F3EFFA] text-[#8067B8] border-[#C8BCE0]',
  },
  violet: {
    stripe: '#8067B8',
    iconBg: 'bg-[#F3EFFA] text-[#8067B8] border-[#C8BCE0]',
  },
};

export function AIMetricCard({
  label,
  value,
  suffix = '',
  prefix = '',
  icon: Icon,
  color = 'purple',
  trend,
  sub,
  decimals = 0,
  loading = false,
}) {
  const cfg = CARD_COLORS[color] || CARD_COLORS.purple;
  const trendCfg = trend ? TREND_CONFIG[trend] : null;
  const TrendIcon = trendCfg?.icon;

  if (loading) {
    return (
      <div className="h-32 rounded-lg border border-[#E2E8F0] bg-white p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="shimmer h-3 w-24 rounded" />
        <div className="shimmer mt-3 h-7 w-28 rounded" />
        <div className="shimmer mt-3 h-3 w-20 rounded" />
      </div>
    );
  }

  const num = parseFloat(value);
  const displayValue =
    value === null || value === undefined || Number.isNaN(num)
      ? '—'
      : decimals > 0
        ? num.toFixed(decimals)
        : Math.round(num).toLocaleString();

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(23,43,69,0.10)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <div style={{ height: 3, backgroundColor: cfg.stripe }} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            {label}
          </p>
          {Icon && (
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${cfg.iconBg}`}>
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-1">
          {prefix && <span className="text-base font-medium text-[#64748B]">{prefix}</span>}
          <p className="font-mono text-2xl font-bold tracking-tight text-[#172B45] tabular-nums">
            {displayValue}
          </p>
          {suffix && <span className="text-sm font-medium text-[#64748B]">{suffix}</span>}
        </div>

        {(trendCfg || sub) && (
          <div className="mt-2.5 flex items-center gap-2 border-t border-[#F1F5F9] pt-2">
            {trendCfg && TrendIcon && (
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${trendCfg.color}`}>
                <TrendIcon className="h-3.5 w-3.5" />
                {trendCfg.label}
              </span>
            )}
            {sub && <p className="truncate text-xs text-[#64748B]">{sub}</p>}
          </div>
        )}
      </div>
    </motion.div>
  );
}
