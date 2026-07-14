import type { MapFilters } from "../../hooks/useMapData";

interface Props {
  filters: MapFilters;
  setFilters: React.Dispatch<React.SetStateAction<MapFilters>>;
}

export default function TimelineSlider({ filters, setFilters }: Props) {
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-400">Desde (año):</label>
        <input
          type="number"
          placeholder="-5000"
          value={filters.year_start ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              year_start: e.target.value ? Number(e.target.value) : undefined,
            }))
          }
          className="w-24 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-sm text-gray-400">Hasta (año):</label>
        <input
          type="number"
          placeholder="2000"
          value={filters.year_end ?? ""}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              year_end: e.target.value ? Number(e.target.value) : undefined,
            }))
          }
          className="w-24 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
        />
      </div>
      <p className="text-xs text-gray-500 self-center">
        Años negativos = a.C.
      </p>
    </div>
  );
}
