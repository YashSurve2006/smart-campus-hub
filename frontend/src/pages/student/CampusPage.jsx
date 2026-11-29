import { useEffect, useMemo, useState, useCallback } from 'react';
import { MapPin, Search, X, Building2, Dumbbell, Home, Zap, Layers } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { GlassCard } from '../../components/ui/GlassCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';

const CATEGORIES = [
  { id: '', label: 'All Locations', icon: Layers },
  { id: 'building', label: 'Buildings', icon: Building2 },
  { id: 'facility', label: 'Facilities', icon: Zap },
  { id: 'sports', label: 'Sports', icon: Dumbbell },
  { id: 'hostel', label: 'Hostels', icon: Home },
];

const CAT_PIN = {
  building: 'bg-[#172B45]',
  facility: 'bg-[#356B9A]',
  sports: 'bg-[#27845D]',
  hostel: 'bg-[#D69E36]',
  landmark: 'bg-[#C74646]',
  default: 'bg-[#64748B]',
};

export default function CampusPage() {
  const [places, setPlaces] = useState([]);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/campus/places', {
        params: { search: search || undefined, category: cat || undefined },
      });
      setPlaces(data.places || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not load campus places');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  }, [search, cat]);

  useEffect(() => {
    const t = setTimeout(load, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [load]);

  const bounds = useMemo(() => {
    const xs = places.map((p) => Number(p.map_x || 0));
    const ys = places.map((p) => Number(p.map_y || 0));
    return { maxX: Math.max(80, ...xs, 1), maxY: Math.max(80, ...ys, 1) };
  }, [places]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Campus · Directory"
        title="Campus Directory & Schematic Map"
        subtitle="Locate academic buildings, laboratories, hostels, and student facilities across the campus layout."
        accent="teal"
      />

      <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-card">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library, block, lab, hostel…"
            className="ent-input pl-9 pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172B45]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const active = cat === c.id;
            return (
              <button
                key={c.id || 'all'}
                type="button"
                onClick={() => {
                  setCat(c.id);
                  setSelected(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#172B45] bg-[#172B45] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172B45]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              2D Campus Coordinate Grid
            </p>
            <span className="font-mono text-xs text-[#64748B]">{places.length} markers</span>
          </div>

          <div
            className="relative aspect-[4/3] overflow-hidden bg-[#F8FAFC]"
            style={{
              backgroundImage:
                'linear-gradient(#E2E8F0 1px, transparent 1px), linear-gradient(90deg, #E2E8F0 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          >
            {places.map((p) => {
              const isSelected = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  title={p.name}
                  onClick={() => setSelected(isSelected ? null : p)}
                  className={[
                    'absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-white shadow-elevated transition-transform',
                    CAT_PIN[p.category] || CAT_PIN.default,
                    isSelected ? 'scale-125 ring-2 ring-[#356B9A]' : 'hover:scale-110',
                  ].join(' ')}
                  style={{
                    left: `${(Number(p.map_x || 0) / bounds.maxX) * 86 + 7}%`,
                    top: `${(Number(p.map_y || 0) / bounds.maxY) * 86 + 7}%`,
                    zIndex: isSelected ? 10 : 1,
                  }}
                >
                  <MapPin className="h-4 w-4" />
                </button>
              );
            })}

            {selected && (
              <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-center shadow-elevated">
                <p className="text-xs font-semibold text-[#172B45]">{selected.name}</p>
                <p className="text-[11px] capitalize text-[#64748B]">
                  {selected.category}
                  {selected.building ? ` · ${selected.building}` : ''}
                </p>
              </div>
            )}

            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#172B45]" />
              </div>
            )}
          </div>
        </GlassCard>

        <div className="flex max-h-[520px] flex-col">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              {places.length} Location{places.length !== 1 ? 's' : ''}
            </p>
            {selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-xs font-semibold text-[#356B9A] hover:text-[#172B45]"
              >
                Clear selection
              </button>
            )}
          </div>

          <div className="scrollbar-thin flex-1 space-y-2.5 overflow-y-auto pr-1">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))
            ) : places.length > 0 ? (
              places.map((p) => {
                const isSelected = selected?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelected(p)}
                    className={`w-full rounded-lg border p-4 text-left transition-colors ${
                      isSelected
                        ? 'border-[#356B9A] bg-[#EFF4F9]'
                        : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white ${
                          CAT_PIN[p.category] || CAT_PIN.default
                        }`}
                      >
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#172B45]">{p.name}</p>
                        <p className="text-xs capitalize text-[#64748B]">{p.category}</p>
                        {p.description && (
                          <p className="mt-1.5 text-xs text-[#475569] line-clamp-2">
                            {p.description}
                          </p>
                        )}
                        {p.building && (
                          <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                            {p.building}
                            {p.floor ? ` · Floor ${p.floor}` : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <EmptyState
                title="No campus locations found"
                description="Try clearing your search query or selecting All Locations."
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
