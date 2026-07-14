import { useState } from "react";

export interface MapConfig {
  globeStyle: "dark" | "blue-marble" | "night";
  showGeoLabels: boolean;
  showRings: boolean;
  autoRotate: boolean;
}

interface Props {
  config: MapConfig;
  onChange: (config: MapConfig) => void;
}

const GLOBE_STYLES = {
  dark: { label: "Oscuro", url: "//unpkg.com/three-globe/example/img/earth-dark.jpg" },
  "blue-marble": { label: "Satélite", url: "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg" },
  night: { label: "Nocturno", url: "//unpkg.com/three-globe/example/img/earth-night.jpg" },
};

export function getGlobeImageUrl(style: MapConfig["globeStyle"]): string {
  return GLOBE_STYLES[style].url;
}

export default function MapSettings({ config, onChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 text-parchment-faint hover:text-parchment border border-transparent hover:border-border-vintage rounded transition-all"
        aria-label="Configuración del mapa"
        title="Configuración del mapa"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.212-1.281c-.063-.374-.313-.686-.645-.87a6.47 6.47 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a7.723 7.723 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-64 vintage-border rounded-xl bg-obsidian/95 backdrop-blur-md p-4 z-50 animate-fade-in-scale">
            <h4 className="font-heading text-xs text-gold tracking-[0.2em] uppercase mb-3">
              Configuración
            </h4>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-parchment-dim mb-1.5 block">Estilo del globo</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(Object.entries(GLOBE_STYLES) as [MapConfig["globeStyle"], typeof GLOBE_STYLES.dark][]).map(
                    ([key, { label }]) => (
                      <button
                        key={key}
                        onClick={() => onChange({ ...config, globeStyle: key })}
                        className={`text-xs px-2 py-1.5 rounded border transition-all ${
                          config.globeStyle === key
                            ? "border-gold/50 bg-gold/10 text-gold"
                            : "border-border-vintage text-parchment-faint hover:text-parchment hover:border-border-subtle"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-parchment-dim group-hover:text-parchment transition-colors">
                    Nombres geográficos
                  </span>
                  <input
                    type="checkbox"
                    checked={config.showGeoLabels}
                    onChange={(e) => onChange({ ...config, showGeoLabels: e.target.checked })}
                    className="accent-gold w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-parchment-dim group-hover:text-parchment transition-colors">
                    Anillos de radar
                  </span>
                  <input
                    type="checkbox"
                    checked={config.showRings}
                    onChange={(e) => onChange({ ...config, showRings: e.target.checked })}
                    className="accent-gold w-4 h-4"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-parchment-dim group-hover:text-parchment transition-colors">
                    Rotación automática
                  </span>
                  <input
                    type="checkbox"
                    checked={config.autoRotate}
                    onChange={(e) => onChange({ ...config, autoRotate: e.target.checked })}
                    className="accent-gold w-4 h-4"
                  />
                </label>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
