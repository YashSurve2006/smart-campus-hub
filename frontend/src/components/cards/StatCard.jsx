import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

/* ─────────────────────── COLOUR PRESETS ─────────────────────── */

const PRESETS = {
  indigo: {
    stripe:   '#5965B8',
    iconBg:   '#F0F0FC',
    iconText: '#5965B8',
    iconBorder:'#C0C4E8',
    valueTint: '#F0F0FC',
  },
  blue: {
    stripe:   '#356B9A',
    iconBg:   '#EAF3FB',
    iconText: '#356B9A',
    iconBorder:'#C5D9EB',
    valueTint: '#EAF3FB',
  },
  teal: {
    stripe:   '#279B91',
    iconBg:   '#EAF6F4',
    iconText: '#279B91',
    iconBorder:'#A8D9D5',
    valueTint: '#EAF6F4',
  },
  cyan: {
    stripe:   '#279B91',
    iconBg:   '#EAF6F4',
    iconText: '#279B91',
    iconBorder:'#A8D9D5',
    valueTint: '#EAF6F4',
  },
  emerald: {
    stripe:   '#27845D',
    iconBg:   '#EBF5F0',
    iconText: '#27845D',
    iconBorder:'#B7DFCC',
    valueTint: '#EBF5F0',
  },
  amber: {
    stripe:   '#D69E36',
    iconBg:   '#FDF6E9',
    iconText: '#9A6B16',
    iconBorder:'#F0D9A8',
    valueTint: '#FDF6E9',
  },
  rose: {
    stripe:   '#C74646',
    iconBg:   '#FBEFEF',
    iconText: '#C74646',
    iconBorder:'#EBBDBD',
    valueTint: '#FBEFEF',
  },
  violet: {
    stripe:   '#8067B8',
    iconBg:   '#F3EFFA',
    iconText: '#8067B8',
    iconBorder:'#C8BCE0',
    valueTint: '#F3EFFA',
  },
};

/* ─────────────────────── TREND BADGE ─────────────────────── */

function TrendBadge({ trend }) {
  if (!trend) return null;
  const up = String(trend).startsWith('+') || trend === 'up';
  return (
    <span className={[
      'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium tabular-nums',
      up
        ? 'border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]'
        : 'border-[#EBBDBD] bg-[#FBEFEF] text-[#C74646]',
    ].join(' ')}>
      {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {typeof trend === 'string' ? trend : ''}
    </span>
  );
}

/* ─────────────────────── COUNT-UP HOOK ─────────────────────── */

function useCountUp(target, decimals = 0, duration = 1200) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  useEffect(() => {
    if (!inView || typeof target !== 'number' || !Number.isFinite(target)) return;
    let startTime = null;
    const start = 0;
    const diff = target - start;

    function step(ts) {
      if (!startTime) startTime = ts;
      const prog = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - prog, 3); // ease-out cubic
      setValue(start + diff * eased);
      if (prog < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, [inView, target, duration]);

  return { ref, value };
}

/* ─────────────────────── STAT CARD ─────────────────────── */

export function StatCard({
  label,
  value = 0,
  sub,
  icon: Icon,
  color = 'indigo',
  variant = 'default',
  trend,
  prefix = '',
  suffix = '',
  decimals = 0,
  loading = false,
  progress,     // 0-100 for 'progress' variant
  index = 0,    // stagger delay
}) {
  const p = PRESETS[color] || PRESETS.indigo;
  const isNumeric = typeof value === 'number' && Number.isFinite(value);
  const { ref: countRef, value: countVal } = useCountUp(isNumeric ? value : 0, decimals, 1000);

  /* Loading skeleton */
  if (loading) {
    return (
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-5" style={{ boxShadow: 'var(--shadow-card)' }}>
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2.5">
            <div className="shimmer h-3 w-20 rounded" />
            <div className="shimmer h-8 w-28 rounded" />
            <div className="shimmer h-3 w-16 rounded" />
          </div>
          <div className="shimmer h-10 w-10 shrink-0 rounded-lg" />
        </div>
      </div>
    );
  }

  /* Formatted display value */
  const formatted = isNumeric
    ? decimals > 0
      ? countVal.toFixed(decimals)
      : Math.round(countVal).toLocaleString()
    : value ?? '—';

  const isFeatured = variant === 'featured';
  const isCompact  = variant === 'compact';
  const isProgress = variant === 'progress';

  /* Container classes */
  const containerBase = [
    'rounded-lg border overflow-hidden transition-all duration-200',
    isFeatured ? 'border-[#CDDDF0]' : 'border-[#E2E8F0]',
  ].join(' ');

  const cardBg = isFeatured
    ? 'linear-gradient(135deg, #EAF3FB 0%, #F0F0FC 100%)'
    : '#FFFFFF';

  return (
    <motion.div
      ref={countRef}
      variants={{
        hidden:  { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0,  transition: { duration: 0.42, delay: index * 0.07, ease: [0.22,1,0.36,1] } },
      }}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(23,43,69,0.11)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={containerBase}
      style={{ background: cardBg, boxShadow: isFeatured ? 'var(--shadow-elevated)' : 'var(--shadow-card)' }}
    >
      {/* Top accent stripe */}
      <div style={{ height: 3, backgroundColor: p.stripe }} />

      <div className={isCompact ? 'p-3.5' : 'p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              {label}
            </p>
            <p
              className={[
                'mt-1.5 font-mono font-bold tracking-tight text-[#172B45] tabular-nums',
                isFeatured ? 'text-3xl' : isCompact ? 'text-xl' : 'text-2xl',
              ].join(' ')}
            >
              {prefix}{formatted}{suffix}
            </p>
          </div>
          {Icon && (
            <div
              className="flex shrink-0 items-center justify-center rounded-lg border"
              style={{
                width: isFeatured ? 44 : 38,
                height: isFeatured ? 44 : 38,
                backgroundColor: p.iconBg,
                borderColor: p.iconBorder,
              }}
            >
              <Icon
                style={{ color: p.iconText }}
                className={isFeatured ? 'h-5 w-5' : 'h-4 w-4'}
              />
            </div>
          )}
        </div>

        {/* Progress bar variant */}
        {isProgress && progress != null && (
          <div className="mt-3">
            <div className="progress-track">
              <motion.div
                className="progress-fill"
                style={{ backgroundColor: p.stripe }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 0.9, ease: [0.22,1,0.36,1], delay: index * 0.07 + 0.3 }}
              />
            </div>
          </div>
        )}

        {/* Sub + trend */}
        {(sub || trend) && (
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-2.5">
            {sub
              ? <p className="truncate text-xs text-[#64748B]">{sub}</p>
              : <span />
            }
            <TrendBadge trend={trend} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
