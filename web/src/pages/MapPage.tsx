import { useMapData } from "../hooks/useMapData";
import MapView from "../components/map/MapView";
import TimelineSlider from "../components/map/TimelineSlider";

export default function MapPage() {
  const { cultures, filters, setFilters, loading, error } = useMapData();

  return (
    <div>
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          Mapa de Civilizaciones
        </h1>
        <p className="text-gray-400">
          Explora las culturas y sus relatos mitológicos en el mapa
        </p>
      </div>

      <TimelineSlider filters={filters} setFilters={setFilters} />

      <div className="mt-4">
        {loading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
            {error}
          </div>
        )}

        {!loading && (
          <>
            <p className="text-sm text-gray-500 mb-2">
              {cultures.length} cultura{cultures.length !== 1 ? "s" : ""} con
              ubicación
            </p>
            <MapView cultures={cultures} />
          </>
        )}
      </div>
    </div>
  );
}
