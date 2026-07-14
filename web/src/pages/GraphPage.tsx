import NavBar from "../components/NavBar";
import { useGraphData } from "../hooks/useGraphData";
import GraphFilters from "../components/graph/GraphFilters";
import GraphCanvas from "../components/graph/GraphCanvas";

export default function GraphPage() {
  const { graphData, filters, setFilters, loading, error } = useGraphData();

  return (
    <>
      <NavBar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-border-vintage">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-heading text-lg text-gold tracking-[0.15em] uppercase">
              Grafo de Mitología
            </h1>
            <div className="flex items-center gap-4 text-xs text-parchment-dim">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-gold inline-block" />
                Culturas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-amber-muted rotate-45 inline-block" />
                Mitos
              </span>
            </div>
          </div>
          <GraphFilters filters={filters} setFilters={setFilters} />
        </div>

        <div className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="w-8 h-8 border border-gold/50 border-t-gold rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <p className="text-crimson vintage-border rounded-lg p-4 bg-obsidian/90">{error}</p>
            </div>
          )}

          {graphData && !loading && (
            <GraphCanvas data={graphData} />
          )}

          {graphData && graphData.nodes.length === 0 && !loading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-parchment-faint italic">Sin datos para los filtros seleccionados.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
