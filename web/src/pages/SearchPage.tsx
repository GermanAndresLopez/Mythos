import { useSearch } from "../hooks/useSearch";
import SearchInput from "../components/search/SearchInput";
import SearchResults from "../components/search/SearchResults";
import ResearchStatus from "../components/search/ResearchStatus";

export default function SearchPage() {
  const { results, loading, error, researchJob, search } = useSearch();

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Mapa de Mitología Comparada
        </h1>
        <p className="text-gray-400">
          Explora eventos míticos compartidos entre civilizaciones sin contacto
          directo
        </p>
      </div>

      <SearchInput onSearch={search} loading={loading} />

      {error && (
        <div className="mt-4 p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-300">
          {error}
        </div>
      )}

      {researchJob && <ResearchStatus job={researchJob} />}

      {results && <SearchResults results={results} />}
    </div>
  );
}
