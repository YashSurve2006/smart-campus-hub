const STATUS_CONFIG = {
  draft: { label: 'Draft', classes: 'border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]' },
  published: { label: 'Published', classes: 'border-[#F0D9A8] bg-[#FDF6E9] text-[#9A6B16]' },
  active: { label: 'Active', classes: 'border-[#B7DFCC] bg-[#EBF5F0] text-[#27845D]' },
  expired: { label: 'Expired', classes: 'border-[#EBBDBD] bg-[#FBEFEF] text-[#C74646]' },
  closed: { label: 'Closed', classes: 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]' },
};

export function AssignmentStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.draft;

  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
