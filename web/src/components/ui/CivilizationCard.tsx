import { useState, useEffect } from "react";

interface AccountData {
  id: string;
  summary: string;
  year_min: number | null;
  year_max: number | null;
  year_certainty: string;
  interpretive_tradition: string;
  myths: { id: string; title: string };
  motifs?: { id: string; name: string }[];
  sources?: { citation: string; source_type: string }[];
}

interface Props {
  cultureName: string;
  languageFamily?: string | null;
  accounts: AccountData[];
  onFocusMap?: (lat: number, lng: number) => void;
  lat?: number;
  lng?: number;
  onResearchMore?: () => void;
  forceExpanded?: boolean;
}

function formatYear(year: number | null): string {
  if (year === null) return "?";
  return year < 0 ? `${Math.abs(year)} a.C.` : `${year} d.C.`;
}

const TRADITION_LABELS: Record<string, string> = {
  academica: "Académica",
  "religiosa-tradicional": "Religiosa",
  "especulativa-paleocontacto": "Especulativa",
};

const CERTAINTY_STYLES: Record<string, string> = {
  alto: "bg-forest/30 text-forest border-forest/30",
  medio: "bg-amber-muted/20 text-amber-muted border-amber-muted/30",
  bajo: "bg-crimson/20 text-crimson border-crimson/30",
};

export default function CivilizationCard({
  cultureName,
  languageFamily,
  accounts,
  onFocusMap,
  lat,
  lng,
  onResearchMore,
  forceExpanded,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (forceExpanded) {
      setExpanded(true);
    }
  }, [forceExpanded]);

  return (
    <div className="vintage-border rounded-lg bg-charcoal overflow-hidden animate-slide-in-left transition-all duration-300 hover:border-gold/30">
      <button
        onClick={() => {
          setExpanded(!expanded);
          if (!expanded && onFocusMap && lat && lng) {
            onFocusMap(lat, lng);
          }
        }}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-dark transition-colors duration-200"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-300 ${expanded ? "bg-gold shadow-[0_0_8px_#dab94f80]" : "bg-gold/60"}`} />
          <div className="min-w-0">
            <h3 className="font-heading text-sm text-parchment tracking-wide truncate">
              {cultureName}
            </h3>
            {languageFamily && (
              <p className="text-xs text-parchment-dim truncate">{languageFamily}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-gold font-mono bg-gold/10 px-1.5 py-0.5 rounded">
            {accounts.length}
          </span>
          <svg
            className={`w-4 h-4 text-parchment-dim transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </div>
      </button>

      <div className={`transition-all duration-400 ease-in-out overflow-hidden ${expanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="px-4 pb-4 space-y-4 border-t border-border-vintage/50 pt-3">
          {accounts.map((account, idx) => (
            <div key={account.id} className={`space-y-2.5 ${idx > 0 ? "border-t border-border-vintage/30 pt-3" : ""}`}>
              <p className="font-heading text-xs text-gold tracking-[0.15em] uppercase">
                {account.myths.title}
              </p>

              <p className="text-sm text-parchment leading-relaxed">
                {account.summary}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-1 bg-slate-dark rounded border border-border-vintage/50 text-parchment-dim font-mono">
                  {formatYear(account.year_min)} – {formatYear(account.year_max)}
                </span>
                <span className={`px-2 py-1 rounded border font-mono ${CERTAINTY_STYLES[account.year_certainty] || CERTAINTY_STYLES.bajo}`}>
                  {account.year_certainty}
                </span>
                <span className="px-2 py-1 bg-slate-dark rounded border border-border-vintage/30 text-parchment-dim">
                  {TRADITION_LABELS[account.interpretive_tradition] || account.interpretive_tradition}
                </span>
              </div>

              {account.motifs && account.motifs.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {account.motifs.map((motif) => (
                    <span
                      key={motif.id || motif.name}
                      className="text-xs px-2 py-0.5 border border-gold/30 rounded text-gold/80 bg-gold/5"
                    >
                      {motif.name}
                    </span>
                  ))}
                </div>
              )}

              {account.sources && account.sources.length > 0 && (
                <details className="group">
                  <summary className="text-xs text-parchment-faint cursor-pointer hover:text-parchment-dim transition-colors">
                    {account.sources.length} fuente{account.sources.length !== 1 ? "s" : ""}
                  </summary>
                  <div className="mt-1.5 pl-3 border-l border-border-vintage/30">
                    {account.sources.map((source, i) => (
                      <p key={i} className="text-xs text-parchment-dim italic leading-relaxed mb-1">
                        <span className="text-parchment-faint not-italic">[{source.source_type}]</span>{" "}
                        {source.citation}
                      </p>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ))}

          {onResearchMore && accounts.length > 0 && (
            <button
              onClick={() => onResearchMore()}
              className="w-full mt-1 px-3 py-2.5 text-xs font-heading tracking-[0.15em] uppercase text-gold border border-gold/30 rounded-lg hover:bg-gold/10 hover:border-gold/50 transition-all duration-300"
            >
              Investigar más
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
