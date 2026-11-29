import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';

const BADGE_COLORS = {
  blue:    'border-[#C5D9EB] bg-[#EAF3FB] text-[#356B9A]',
  indigo:  'border-[#C0C4E8] bg-[#F0F0FC] text-[#5965B8]',
  teal:    'border-[#A8D9D5] bg-[#EAF6F4] text-[#279B91]',
  violet:  'border-[#C8BCE0] bg-[#F3EFFA] text-[#8067B8]',
  cyan:    'border-[#A8D9D5] bg-[#EAF6F4] text-[#279B91]',
  emerald: 'border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]',
  amber:   'border-[#F0D9A8] bg-[#FDF6E9] text-[#9A6B16]',
  rose:    'border-[#EBBDBD] bg-[#FBEFEF] text-[#C74646]',
};

function BackButton({ label = 'Back' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const pathParts = location.pathname.replace(/\/$/, '').split('/').filter(Boolean);
  if (pathParts.length <= 2) return null;

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="back-btn mb-3"
      aria-label="Go back"
    >
      <ChevronLeft className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

export function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  subtitle,
  description,
  actions,
  badges = [],
  badge,
  accent = 'blue',
  className = '',
  showBack = true,
  backLabel = 'Back',
}) {
  const crumbText = breadcrumb || eyebrow;
  const subText = subtitle || description;
  const allBadges = badge ? [badge, ...badges] : badges;
  const accentColors = {
    blue:   '#356B9A',
    indigo: '#5965B8',
    teal:   '#279B91',
    violet: '#8067B8',
    amber:  '#D69E36',
    navy:   '#172B45',
  };
  const stripeColor = accentColors[accent] || accentColors.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`relative border-b border-[#E2E8F0] pb-5 ${className}`}
    >
      {showBack && <BackButton label={backLabel} />}

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="min-w-0">
          {crumbText && (
            <div className="mb-1.5 flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: stripeColor }}
              />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {crumbText}
              </p>
            </div>
          )}
          <h1 className="page-title">{title}</h1>
          {subText && (
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#64748B]">
              {subText}
            </p>
          )}
        </div>

        {(allBadges.length > 0 || actions) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {allBadges.map((b, i) => {
              const colorClass = BADGE_COLORS[b.color] || BADGE_COLORS.indigo;
              const Icon = b.icon;
              return (
                <div
                  key={i}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold ${colorClass}`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {b.label}
                </div>
              );
            })}
            {actions}
          </div>
        )}
      </div>
    </motion.div>
  );
}
