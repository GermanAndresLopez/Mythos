import { useEffect } from "react";
import type { MapCulture } from "../../types/database";

interface Props {
  culture: MapCulture;
  onClose: () => void;
}

function formatYear(year: number | null): string {
  if (year === null) return "?";
  return year < 0 ? `${Math.abs(year)} a.C.` : `${year} d.C.`;
}

export default function CulturePopup({ culture, onClose }: Props) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <div className="absolute top-4 right-4 w-80 sm:w-96 max-h-[70vh] overflow-y-auto vintage-border rounded-xl bg-obsidian/95 backdrop-blur-md p-5 z-10 animate-fade-in-scale">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-heading text-lg text-gold tracking-wide">{culture.name}</h3>
          {culture.language_family && (
            <p className="text-sm text-parchment-dim italic mt-0.5">{culture.language_family}</p>
          )}
          <p className="text-xs text-parchment-dim font-mono mt-1">
            {formatYear(culture.period_start)} – {formatYear(culture.period_end)}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-parchment-faint hover:text-parchment transition-colors p-1 rounded hover:bg-charcoal"
          aria-label="Cerrar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {culture.accounts.length === 0 ? (
        <p className="text-sm text-parchment-dim italic">Sin relatos registrados.</p>
      ) : (
        <div className="space-y-4">
          {culture.accounts.map((account) => (
            <div key={account.id} className="border-t border-border-vintage/40 pt-3 animate-fade-in">
              <p className="font-heading text-xs text-gold tracking-[0.15em] uppercase mb-1.5">
                {account.myths.title}
              </p>
              <p className="text-xs text-parchment-dim font-mono mb-2">
                {formatYear(account.year_min)} – {formatYear(account.year_max)}
                <span className="ml-2 text-parchment-faint">
                  · certeza {account.year_certainty}
                </span>
              </p>
              <p className="text-sm text-parchment leading-relaxed">{account.summary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
