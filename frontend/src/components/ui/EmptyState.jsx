import { Inbox } from 'lucide-react';

export function EmptyState({
  title = 'No Data Found',
  description = 'There is currently nothing available here.',
  icon: Icon = Inbox,
  action,
}) {
  return (
    <div
      className="rounded-lg border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center"
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C5D9EB] bg-[#EAF3FB]">
        <Icon className="h-6 w-6 text-[#356B9A]" />
      </div>

      <h3 className="text-base font-semibold text-[#172B45]">{title}</h3>

      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[#64748B]">
          {description}
        </p>
      )}

      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
