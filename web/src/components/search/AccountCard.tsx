import type { Account } from "../../types/database";

interface Props {
  account: Account;
}

const TRADITION_LABELS: Record<string, string> = {
  academica: "Académica",
  "religiosa-tradicional": "Religiosa-Tradicional",
  "especulativa-paleocontacto": "Especulativa (Paleocontacto)",
};

const CERTAINTY_COLORS: Record<string, string> = {
  alto: "bg-green-900/50 text-green-300",
  medio: "bg-yellow-900/50 text-yellow-300",
  bajo: "bg-red-900/50 text-red-300",
};

function formatYear(year: number | null): string {
  if (year === null) return "?";
  return year < 0 ? `${Math.abs(year)} a.C.` : `${year} d.C.`;
}

export default function AccountCard({ account }: Props) {
  return (
    <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h4 className="font-semibold text-indigo-300">
          {account.cultures.name}
        </h4>
        <span
          className={`text-xs px-2 py-0.5 rounded ${
            CERTAINTY_COLORS[account.year_certainty]
          }`}
        >
          Certeza: {account.year_certainty}
        </span>
      </div>

      {account.cultures.language_family && (
        <p className="text-xs text-gray-500 mb-2">
          Familia lingüística: {account.cultures.language_family}
        </p>
      )}

      {(account.year_min !== null || account.year_max !== null) && (
        <p className="text-xs text-gray-500 mb-2">
          Periodo: {formatYear(account.year_min)} – {formatYear(account.year_max)}
        </p>
      )}

      <p className="text-sm text-gray-300 mb-3">{account.summary}</p>

      <div className="text-xs text-gray-500 mb-2">
        <span className="font-medium">Tradición:</span>{" "}
        {TRADITION_LABELS[account.interpretive_tradition] ||
          account.interpretive_tradition}
      </div>

      {account.motifs && account.motifs.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {account.motifs.map((motif) => (
            <span
              key={motif.id || motif.name}
              className="text-xs px-2 py-0.5 bg-amber-900/30 text-amber-300 rounded"
            >
              {motif.name}
            </span>
          ))}
        </div>
      )}

      {account.sources && account.sources.length > 0 && (
        <div className="border-t border-gray-700 pt-2 mt-2">
          <p className="text-xs font-medium text-gray-400 mb-1">Fuentes:</p>
          {account.sources.map((source) => (
            <p key={source.id} className="text-xs text-gray-500">
              <span className="text-gray-600">[{source.source_type}]</span>{" "}
              {source.citation}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
