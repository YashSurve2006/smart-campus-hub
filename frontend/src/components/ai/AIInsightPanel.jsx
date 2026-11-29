import {
  AlertTriangle,
  Info,
  TrendingUp,
  TrendingDown,
  Star,
  Target,
  Award,
  BookOpen,
  Calendar,
  Brain,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  'alert-triangle': AlertTriangle,
  info: Info,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  star: Star,
  target: Target,
  award: Award,
  'book-x': BookOpen,
  calendar: Calendar,
  brain: Brain,
  zap: Zap,
};

const PRIORITY_CONFIG = {
  high: {
    border: 'border-[#EBBDBD] border-l-4 border-l-[#C74646]',
    bg: 'bg-white',
    badge: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
    iconBg: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
  },
  medium: {
    border: 'border-[#E2E8F0] border-l-4 border-l-[#D69E36]',
    bg: 'bg-white',
    badge: 'bg-[#FDF6E9] text-[#9A6B16] border-[#F0D9A8]',
    iconBg: 'bg-[#FDF6E9] text-[#9A6B16] border-[#F0D9A8]',
  },
  low: {
    border: 'border-[#E2E8F0] border-l-4 border-l-[#27845D]',
    bg: 'bg-white',
    badge: 'bg-[#EBF5F0] text-[#27845D] border-[#B7DFCC]',
    iconBg: 'bg-[#EBF5F0] text-[#27845D] border-[#B7DFCC]',
  },
  urgent: {
    border: 'border-[#EBBDBD] border-l-4 border-l-[#C74646]',
    bg: 'bg-[#FBEFEF]/40',
    badge: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
    iconBg: 'bg-[#FBEFEF] text-[#C74646] border-[#EBBDBD]',
  },
};

export function AIInsightPanel({
  title,
  description,
  priority = 'medium',
  icon = 'brain',
  category,
  compact = false,
}) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  const Icon = ICON_MAP[icon] || Brain;

  return (
    <div
      className={`rounded-lg border shadow-card ${cfg.border} ${cfg.bg} ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      <div className="flex gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${cfg.iconBg}`}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#172B45]">{title}</p>
            {category && (
              <span
                className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cfg.badge}`}
              >
                {category}
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#475569]">{description}</p>
        </div>
      </div>
    </div>
  );
}
