import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from "react";
import Globe from "globe.gl";
import { GEO_LABELS } from "./geoLabels";
import type { MapConfig } from "./MapSettings";
import { getGlobeImageUrl } from "./MapSettings";

interface MarkerData {
  id: string;
  name: string;
  lat: number;
  lng: number;
  languageFamily: string | null;
}

interface CultureInfo {
  name: string;
  language_family?: string | null;
  period_start?: number | null;
  period_end?: number | null;
  description?: string | null;
  characteristics?: string | null;
  religion?: string | null;
  notable_achievements?: string | null;
  lat: number;
  lng: number;
}

interface Props {
  markers: MarkerData[];
  cultureDetails?: Record<string, CultureInfo>;
  mapConfig: MapConfig;
  onCultureClick?: (cultureId: string) => void;
}

export interface MapViewRef {
  flyTo: (lng: number, lat: number, zoom?: number) => void;
}

function formatYear(year: number | null | undefined): string {
  if (year == null) return "?";
  return year < 0 ? `${Math.abs(year)} a.C.` : `${year} d.C.`;
}

const LABEL_COLORS: Record<string, string> = {
  continent: "rgba(218, 185, 79, 0.6)",
  ocean: "rgba(100, 160, 220, 0.4)",
  sea: "rgba(100, 160, 220, 0.3)",
  river: "rgba(140, 180, 140, 0.3)",
};

const LABEL_SIZES: Record<string, number> = {
  continent: 1.8,
  ocean: 1.4,
  sea: 0.9,
  river: 0.7,
};

const MapView = forwardRef<MapViewRef, Props>(
  ({ markers, cultureDetails, mapConfig, onCultureClick }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const globeRef = useRef<any>(null);
    const [selectedCulture, setSelectedCulture] = useState<CultureInfo | null>(null);
    const visibleMarkersRef = useRef<MarkerData[]>([]);
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    useImperativeHandle(ref, () => ({
      flyTo: (lng: number, lat: number) => {
        globeRef.current?.pointOfView({ lat, lng, altitude: 1.8 }, 1200);
      },
    }));

    useEffect(() => {
      if (!containerRef.current || globeRef.current) return;

      const globe = Globe()(containerRef.current)
        .globeImageUrl(getGlobeImageUrl(mapConfig.globeStyle))
        .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
        .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png")
        .showAtmosphere(true)
        .atmosphereColor("#c9944e")
        .atmosphereAltitude(0.18)
        .pointOfView({ lat: 20, lng: 20, altitude: 2.5 })
        // Markers
        .pointsData([])
        .pointLat("lat")
        .pointLng("lng")
        .pointAltitude(0.025)
        .pointRadius(1)
        .pointColor(() => "#dab94f")
        .pointLabel((d: any) => `
          <div style="
            background: #0a0a0af0;
            color: #ece0c8;
            font-family: Cinzel, serif;
            font-size: 13px;
            letter-spacing: 0.12em;
            padding: 8px 14px;
            border-radius: 8px;
            border: 1px solid #dab94f40;
            box-shadow: 0 4px 20px #00000080, 0 0 20px #dab94f20;
          ">
            <b style="color: #dab94f;">${d.name}</b>
            ${d.languageFamily ? `<br><span style="font-family: Lora, serif; font-size: 11px; color: #b0a48e; font-style: italic;">${d.languageFamily}</span>` : ""}
          </div>
        `)
        .onPointClick(() => {})
        // Rings
        .ringsData([])
        .ringLat("lat")
        .ringLng("lng")
        .ringColor(() => (t: number) => `rgba(218, 185, 79, ${Math.max(0, 1 - t)})`)
        .ringMaxRadius(8)
        .ringPropagationSpeed(2.5)
        .ringRepeatPeriod(1200)
        // HTML labels for geo names
        .htmlElementsData([])
        .htmlLat("lat")
        .htmlLng("lng")
        .htmlAltitude(0.01)
        .htmlElement((d: any) => {
          const el = document.createElement("div");
          el.style.cssText = `
            color: ${LABEL_COLORS[d.type] || "rgba(218,185,79,0.4)"};
            font-family: ${d.type === "continent" ? "Cinzel, serif" : "Lora, serif"};
            font-size: ${d.type === "continent" ? "11px" : d.type === "ocean" ? "10px" : "8px"};
            letter-spacing: ${d.type === "continent" ? "0.3em" : "0.15em"};
            font-style: ${d.type === "continent" ? "normal" : "italic"};
            text-transform: ${d.type === "continent" ? "uppercase" : "none"};
            white-space: nowrap;
            pointer-events: none;
            text-shadow: 0 0 8px rgba(0,0,0,0.8);
            transform: translate(-50%, -50%);
          `;
          el.textContent = d.name;
          return el;
        });

      globeRef.current = globe;

      const handleResize = () => {
        if (containerRef.current && globeRef.current) {
          globeRef.current
            .width(containerRef.current.clientWidth)
            .height(containerRef.current.clientHeight);
        }
      };

      const observer = new ResizeObserver(handleResize);
      observer.observe(containerRef.current);
      handleResize();

      return () => {
        observer.disconnect();
        timersRef.current.forEach(clearTimeout);
      };
    }, []);

    // Update globe style
    useEffect(() => {
      if (!globeRef.current) return;
      globeRef.current.globeImageUrl(getGlobeImageUrl(mapConfig.globeStyle));
    }, [mapConfig.globeStyle]);

    // Update geo labels
    useEffect(() => {
      if (!globeRef.current) return;
      globeRef.current.htmlElementsData(mapConfig.showGeoLabels ? GEO_LABELS : []);
    }, [mapConfig.showGeoLabels]);

    // Update rings
    useEffect(() => {
      if (!globeRef.current) return;
      if (!mapConfig.showRings) {
        globeRef.current.ringsData([]);
      } else {
        globeRef.current.ringsData(visibleMarkersRef.current);
      }
    }, [mapConfig.showRings]);

    // Auto rotate
    useEffect(() => {
      if (!globeRef.current) return;
      const controls = globeRef.current.controls();
      if (controls) {
        controls.autoRotate = mapConfig.autoRotate;
        controls.autoRotateSpeed = 0.3;
      }
    }, [mapConfig.autoRotate]);

    // Update click handler
    useEffect(() => {
      if (!globeRef.current) return;
      globeRef.current.onPointClick((point: any) => {
        const info = cultureDetails?.[point.id];
        const culture = info || {
          name: point.name,
          language_family: point.languageFamily,
          lat: point.lat,
          lng: point.lng,
        };
        setSelectedCulture(culture);
        globeRef.current.pointOfView({ lat: point.lat, lng: point.lng, altitude: 1.5 }, 1000);
        onCultureClick?.(point.id);
      });
    }, [cultureDetails, onCultureClick]);

    // Update markers with stagger animation
    useEffect(() => {
      if (!globeRef.current) return;

      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      setSelectedCulture(null);
      visibleMarkersRef.current = [];

      if (markers.length === 0) {
        globeRef.current.pointsData([]).ringsData([]).htmlElementsData(
          mapConfig.showGeoLabels ? GEO_LABELS : []
        );
        return;
      }

      markers.forEach((marker, index) => {
        const timer = setTimeout(() => {
          visibleMarkersRef.current = [...visibleMarkersRef.current, marker];
          if (globeRef.current) {
            globeRef.current.pointsData([...visibleMarkersRef.current]);
            if (mapConfig.showRings) {
              globeRef.current.ringsData([...visibleMarkersRef.current]);
            }
          }
        }, index * 450);
        timersRef.current.push(timer);
      });

      const fitTimer = setTimeout(() => {
        if (globeRef.current && markers.length > 0) {
          const avgLat = markers.reduce((s, m) => s + m.lat, 0) / markers.length;
          const avgLng = markers.reduce((s, m) => s + m.lng, 0) / markers.length;
          globeRef.current.pointOfView(
            { lat: avgLat, lng: avgLng, altitude: markers.length > 5 ? 2.5 : 2.0 },
            1500
          );
        }
      }, markers.length * 450 + 400);
      timersRef.current.push(fitTimer);
    }, [markers, mapConfig.showGeoLabels, mapConfig.showRings]);

    return (
      <div className="w-full h-full relative bg-void">
        <div ref={containerRef} className="w-full h-full" />

        {selectedCulture && (
          <div className="absolute top-3 right-3 w-80 vintage-border rounded-xl bg-obsidian/95 backdrop-blur-md p-5 z-10 animate-fade-in-scale max-h-[70vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-heading text-base text-gold tracking-wide leading-tight">
                {selectedCulture.name}
              </h3>
              <button
                onClick={() => setSelectedCulture(null)}
                className="text-parchment-faint hover:text-parchment transition-colors p-1 rounded hover:bg-charcoal shrink-0 ml-2"
                aria-label="Cerrar"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {selectedCulture.language_family && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Familia lingüística</span>
                  <p className="text-parchment-dim">{selectedCulture.language_family}</p>
                </div>
              )}

              {(selectedCulture.period_start != null || selectedCulture.period_end != null) && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Periodo</span>
                  <p className="text-parchment-dim font-mono text-xs">
                    {formatYear(selectedCulture.period_start)} – {formatYear(selectedCulture.period_end)}
                  </p>
                </div>
              )}

              {selectedCulture.description && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Descripción</span>
                  <p className="text-parchment leading-relaxed">{selectedCulture.description}</p>
                </div>
              )}

              {selectedCulture.characteristics && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Características</span>
                  <p className="text-parchment-dim leading-relaxed">{selectedCulture.characteristics}</p>
                </div>
              )}

              {selectedCulture.religion && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Religión</span>
                  <p className="text-parchment-dim leading-relaxed">{selectedCulture.religion}</p>
                </div>
              )}

              {selectedCulture.notable_achievements && (
                <div>
                  <span className="text-xs text-parchment-faint font-heading tracking-widest uppercase">Logros destacados</span>
                  <p className="text-parchment-dim leading-relaxed">{selectedCulture.notable_achievements}</p>
                </div>
              )}

              <div className="pt-2 border-t border-border-vintage/40">
                <p className="text-xs text-parchment-faint font-mono">
                  {selectedCulture.lat.toFixed(2)}° lat, {selectedCulture.lng.toFixed(2)}° lng
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

MapView.displayName = "MapView";
export default MapView;
