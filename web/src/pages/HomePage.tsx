import { useRef, useCallback, useMemo, useState } from "react";
import NavBar from "../components/NavBar";
import MapView from "../components/map/MapView";
import MapSettings from "../components/map/MapSettings";
import type { MapConfig } from "../components/map/MapSettings";
import CivilizationCard from "../components/ui/CivilizationCard";
import { useHomeData } from "../hooks/useHomeData";
import type { MapViewRef } from "../components/map/MapView";

interface CultureMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  languageFamily: string | null;
}

export default function HomePage() {
  const {
    searchResults,
    loading,
    error,
    researchJob,
    hasSearched,
    search,
    expandCultureMyth,
  } = useHomeData();

  const mapRef = useRef<MapViewRef | null>(null);
  const [expandedCultureId, setExpandedCultureId] = useState<string | null>(null);
  const [mapConfig, setMapConfig] = useState<MapConfig>({
    globeStyle: "dark",
    showGeoLabels: true,
    showRings: true,
    autoRotate: false,
  });

  const handleFocusMap = useCallback((lat: number, lng: number) => {
    mapRef.current?.flyTo(lng, lat, 5);
  }, []);

  const handleCultureClickOnMap = useCallback((cultureId: string) => {
    setExpandedCultureId(cultureId);
  }, []);

  const { cultureGroups, markers, cultureDetails } = useMemo(() => {
    if (!searchResults || searchResults.length === 0) {
      return { cultureGroups: [], markers: [], cultureDetails: {} };
    }

    const grouped = new Map<string, any>();
    const markerList: CultureMarker[] = [];
    const details: Record<string, any> = {};

    for (const myth of searchResults) {
      for (const account of myth.accounts || []) {
        const culture = account.cultures || {};
        const cultureId = culture.id || account.culture_id;

        if (!grouped.has(cultureId)) {
          grouped.set(cultureId, {
            cultureId,
            cultureName: culture.name || "Desconocida",
            languageFamily: culture.language_family,
            lat: culture.lat,
            lng: culture.lng,
            accounts: [],
          });

          if (culture.lat && culture.lng) {
            markerList.push({
              id: cultureId,
              name: culture.name || "Desconocida",
              lat: culture.lat,
              lng: culture.lng,
              languageFamily: culture.language_family,
            });

            details[cultureId] = {
              name: culture.name || "Desconocida",
              language_family: culture.language_family,
              period_start: culture.period_start,
              period_end: culture.period_end,
              description: culture.description,
              characteristics: culture.characteristics,
              religion: culture.religion,
              notable_achievements: culture.notable_achievements,
              lat: culture.lat,
              lng: culture.lng,
            };
          }
        }

        grouped.get(cultureId)!.accounts.push({
          id: account.id,
          summary: account.summary,
          year_min: account.year_min,
          year_max: account.year_max,
          year_certainty: account.year_certainty,
          interpretive_tradition: account.interpretive_tradition,
          myths: { id: myth.id, title: myth.title },
          motifs: account.motifs || [],
          sources: account.sources || [],
        });
      }
    }

    return {
      cultureGroups: Array.from(grouped.values()),
      markers: markerList,
      cultureDetails: details,
    };
  }, [searchResults]);

  return (
    <>
      <NavBar
        onSearch={search}
        searching={loading}
        settingsSlot={<MapSettings config={mapConfig} onChange={setMapConfig} />}
      />

      <div className="flex-1 flex overflow-hidden gap-3 p-3">
        {/* Sidebar */}
        <aside className="w-80 lg:w-96 shrink-0 vintage-border rounded-[15px] bg-obsidian flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-border-vintage/60">
            <h2 className="font-heading text-xs text-gold tracking-[0.25em] uppercase">
              Civilizaciones
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
            {loading && !researchJob && (
              <div className="flex flex-col items-center py-16 gap-4 animate-fade-in">
                <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
                <p className="text-sm text-parchment-dim font-body italic">
                  Buscando en las crónicas antiguas...
                </p>
              </div>
            )}

            {researchJob && (
              <div className="vintage-border rounded-lg p-5 text-center animate-fade-in-scale">
                <div className="relative w-12 h-12 mx-auto mb-4">
                  <div className="absolute inset-0 border-2 border-gold/20 rounded-full" />
                  <div className="absolute inset-0 border-2 border-transparent border-t-gold rounded-full animate-spin" />
                  <div className="absolute inset-2 border border-gold/10 rounded-full" />
                  <div className="absolute inset-2 border border-transparent border-b-gold/60 rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                </div>
                <p className="text-sm text-parchment font-body mb-1">
                  {researchJob.status === "pending"
                    ? "Preparando investigación..."
                    : researchJob.status === "researching"
                    ? "Investigando civilizaciones..."
                    : researchJob.status === "needs_review"
                    ? "Requiere revisión manual"
                    : "Investigación completada"}
                </p>
                <p className="text-xs text-parchment-dim italic">
                  «{researchJob.myth_topic}»
                </p>
                {researchJob.status === "needs_review" && researchJob.error_message && (
                  <p className="mt-3 text-xs text-crimson bg-crimson/10 p-2 rounded-lg border border-crimson/20">
                    {researchJob.error_message}
                  </p>
                )}
              </div>
            )}

            {error && (
              <div className="vintage-border rounded-lg p-4 text-center animate-fade-in">
                <p className="text-sm text-crimson">{error}</p>
              </div>
            )}

            {!loading && !researchJob && hasSearched && cultureGroups.length === 0 && (
              <div className="text-center py-16 animate-fade-in">
                <p className="text-sm text-parchment-dim italic">No se encontraron registros</p>
              </div>
            )}

            {!hasSearched && (
              <div className="text-center py-20 px-6 animate-fade-in">
                <div className="text-5xl mb-5 opacity-20">⚱</div>
                <p className="text-base text-parchment-dim italic leading-relaxed mb-2">
                  Busca un evento mítico
                </p>
                <p className="text-xs text-parchment-faint leading-relaxed">
                  Explora relatos compartidos entre civilizaciones que nunca tuvieron contacto directo
                </p>
              </div>
            )}

            {cultureGroups.length > 0 && (
              <div className="stagger-children space-y-2">
                <p className="text-xs text-parchment-faint mb-1 px-1">
                  {cultureGroups.length} civilización{cultureGroups.length !== 1 ? "es" : ""} encontrada{cultureGroups.length !== 1 ? "s" : ""}
                </p>
                {cultureGroups.map((group) => (
                  <CivilizationCard
                    key={group.cultureId}
                    cultureName={group.cultureName}
                    languageFamily={group.languageFamily}
                    accounts={group.accounts}
                    lat={group.lat}
                    lng={group.lng}
                    onFocusMap={handleFocusMap}
                    onResearchMore={() => {
                      if (searchResults && searchResults.length > 0) {
                        expandCultureMyth(searchResults[0].id, group.cultureName);
                      }
                    }}
                    forceExpanded={expandedCultureId === group.cultureId}
                  />
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Mapa */}
        <div className="flex-1 relative vintage-border rounded-[15px] overflow-hidden">
          <MapView
            ref={mapRef}
            markers={markers}
            cultureDetails={cultureDetails}
            mapConfig={mapConfig}
            onCultureClick={handleCultureClickOnMap}
          />

          {!hasSearched && (
            <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-6">
              <div className="bg-void/70 backdrop-blur-sm px-6 py-3 rounded-full border border-border-vintage/50 animate-slide-up">
                <p className="text-xs text-parchment-dim font-heading tracking-widest uppercase">
                  Escribe una búsqueda para explorar el mapa
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
