import type { GraphFilters as GraphFiltersType } from "../../hooks/useGraphData";

interface Props {
  filters: GraphFiltersType;
  setFilters: React.Dispatch<React.SetStateAction<GraphFiltersType>>;
}

export default function GraphFilters({ filters, setFilters }: Props) {
  const hasFilters = filters.period_start != null || filters.period_end != null || filters.tradition;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <label className="text-xs text-parchment-faint font-heading tracking-wider uppercase">Desde</label>
        <input
          type="number"
          placeholder="-3500"
          value={filters.period_start ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              period_start: e.target.value ? Number(e.target.value) : undefined,
            }))
          }
          className="w-24 px-2 py-1.5 bg-charcoal border border-border-vintage rounded text-sm text-parchment font-mono focus:outline-none focus:border-gold/40"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs text-parchment-faint font-heading tracking-wider uppercase">Hasta</label>
        <input
          type="number"
          placeholder="2000"
          value={filters.period_end ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              period_end: e.target.value ? Number(e.target.value) : undefined,
            }))
          }
          className="w-24 px-2 py-1.5 bg-charcoal border border-border-vintage rounded text-sm text-parchment font-mono focus:outline-none focus:border-gold/40"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs text-parchment-faint font-heading tracking-wider uppercase">Tradición</label>
        <select
          value={filters.tradition ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              tradition: e.target.value || undefined,
            }))
          }
          className="px-2 py-1.5 bg-charcoal border border-border-vintage rounded text-sm text-parchment focus:outline-none focus:border-gold/40"
        >
          <option value="">Todas</option>
          <option value="academica">Académica</option>
          <option value="religiosa-tradicional">Religiosa</option>
          <option value="especulativa-paleocontacto">Especulativa</option>
        </select>
      </div>
      {hasFilters && (
        <button
          onClick={() => setFilters({})}
          className="text-xs text-gold/60 hover:text-gold border border-gold/20 hover:border-gold/40 px-2 py-1.5 rounded transition-colors font-heading tracking-wider uppercase"
        >
          Reset
        </button>
      )}
    </div>
  );
}
