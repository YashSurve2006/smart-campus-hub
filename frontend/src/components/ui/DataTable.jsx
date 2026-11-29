import { useState, useMemo } from 'react';
import { Inbox, Search, X, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { TableSkeleton } from './Skeleton';

function TableEmpty({ icon: Icon = Inbox, message = 'No data found', sub, onClearSearch }) {
  return (
    <tr>
      <td colSpan={99}>
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F6F7FA]">
            <Icon className="h-5 w-5 text-[#64748B]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#172B45]">{message}</p>
            {sub && <p className="mt-1 text-xs text-[#64748B]">{sub}</p>}
          </div>
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#172B45] transition-colors hover:bg-[#F6F7FA]"
            >
              <X className="h-3.5 w-3.5" />
              Clear search
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

function Pagination({ page, totalPages, onPage, total, pageSize }) {
  if (totalPages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F6F7FA] px-4 py-3">
      <span className="font-mono text-xs text-[#64748B] tabular-nums">
        Showing <span className="font-semibold text-[#172B45]">{from}–{to}</span> of {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:bg-[#EAF3FB] hover:text-[#172B45] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          const p = totalPages <= 5 ? i + 1 : page <= 3 ? i + 1 : Math.min(totalPages - 4 + i, page + i - 2);
          if (p < 1 || p > totalPages) return null;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onPage(p)}
              className={[
                'flex h-7 min-w-[28px] items-center justify-center rounded-md border px-1.5 font-mono text-xs font-semibold transition-all',
                p === page
                  ? 'border-[#172B45] bg-[#172B45] text-white shadow-sm'
                  : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#EAF3FB] hover:text-[#172B45]',
              ].join(' ')}
            >
              {p}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:bg-[#EAF3FB] hover:text-[#172B45] disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function DataTable({
  columns = [],
  rows = [],
  loading = false,
  emptyMessage = 'No data found',
  emptyIcon,
  emptySub,
  rowKey = 'id',
  onRowClick,
  className = '',
  tableClassName = '',
  skeletonRows = 5,
  searchable = false,
  searchPlaceholder = 'Search records…',
  pageSize = 20,
  title,
  titleIcon: TitleIcon,
  actions,
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const filtered = useMemo(() => {
    if (!search) return rows;
    const q = search.toLowerCase();
    return rows.filter((row) =>
      columns.some((col) => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(q);
      })
    );
  }, [rows, search, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    return [...filtered].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sortKey];
      const bv = col?.sortValue ? col.sortValue(b) : b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  function handleSearch(val) {
    setSearch(val);
    setPage(1);
  }

  function toggleSort(col) {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      if (sortDir === 'asc') setSortDir('desc');
      else {
        setSortKey(null);
        setSortDir('asc');
      }
    } else {
      setSortKey(col.key);
      setSortDir('asc');
    }
    setPage(1);
  }

  if (loading) return <TableSkeleton rows={skeletonRows} cols={columns.length} />;

  return (
    <div
      className={[
        'overflow-hidden rounded-lg border border-[#E2E8F0] bg-white',
        className,
      ].join(' ')}
      style={{ boxShadow: 'var(--shadow-card)' }}
    >
      {(title || searchable || actions) && (
        <div className="flex flex-col gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3.5 sm:flex-row sm:items-center">
          {title && (
            <div className="flex shrink-0 items-center gap-2.5">
              {TitleIcon && (
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#C5D9EB] bg-[#EAF3FB]">
                  <TitleIcon className="h-3.5 w-3.5 text-[#356B9A]" />
                </div>
              )}
              <span className="text-sm font-bold text-[#172B45]">{title}</span>
            </div>
          )}

          {searchable && (
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
              <input
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="ent-input py-1.5 pl-8 pr-7 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            {filtered.length !== rows.length && (
              <span className="rounded border border-[#E2E8F0] bg-[#F6F7FA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#64748B]">
                {filtered.length} of {rows.length}
              </span>
            )}
            {actions}
          </div>
        </div>
      )}

      <div className="overflow-x-auto scrollbar-thin">
        <table className={`min-w-full border-collapse text-left text-sm ${tableClassName}`}>
          <thead>
            <tr className="ent-table-header">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={col.sortable ? () => toggleSort(col) : undefined}
                  style={{ width: col.width }}
                  className={[
                    'sticky top-0 z-10 bg-[#F6F7FA] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]',
                    col.sortable ? 'cursor-pointer select-none hover:text-[#172B45]' : '',
                    col.headerClass || '',
                  ].join(' ')}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col.label}
                    {col.sortable &&
                      (sortKey === col.key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp className="h-3 w-3 text-[#356B9A]" />
                        ) : (
                          <ArrowDown className="h-3 w-3 text-[#356B9A]" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-40" />
                      ))}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginated.length > 0 ? (
              paginated.map((row, i) => (
                <tr
                  key={row[rowKey] ?? i}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    'ent-table-row',
                    onRowClick ? 'cursor-pointer' : '',
                  ].join(' ')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={[
                        'ent-table-cell',
                        col.cellClass || '',
                      ].join(' ')}
                    >
                      {col.render ? col.render(row, i) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <TableEmpty
                icon={emptyIcon}
                message={search ? `No results for "${search}"` : emptyMessage}
                sub={search ? undefined : emptySub}
                onClearSearch={search ? () => handleSearch('') : undefined}
              />
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPage={setPage}
        total={sorted.length}
        pageSize={pageSize}
      />
    </div>
  );
}
