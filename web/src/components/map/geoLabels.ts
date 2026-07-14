export interface GeoLabel {
  lat: number;
  lng: number;
  name: string;
  type: "continent" | "ocean" | "sea" | "river";
}

export const GEO_LABELS: GeoLabel[] = [
  // Continentes
  { lat: 54, lng: 15, name: "EUROPA", type: "continent" },
  { lat: 10, lng: 25, name: "ÁFRICA", type: "continent" },
  { lat: 45, lng: 90, name: "ASIA", type: "continent" },
  { lat: 40, lng: -100, name: "AMÉRICA DEL NORTE", type: "continent" },
  { lat: -15, lng: -60, name: "AMÉRICA DEL SUR", type: "continent" },
  { lat: -25, lng: 135, name: "OCEANÍA", type: "continent" },
  { lat: -80, lng: 0, name: "ANTÁRTIDA", type: "continent" },

  // Océanos
  { lat: 30, lng: -40, name: "Océano Atlántico", type: "ocean" },
  { lat: 0, lng: -150, name: "Océano Pacífico", type: "ocean" },
  { lat: -30, lng: 80, name: "Océano Índico", type: "ocean" },
  { lat: 75, lng: -10, name: "Océano Ártico", type: "ocean" },

  // Mares
  { lat: 35, lng: 18, name: "Mar Mediterráneo", type: "sea" },
  { lat: 20, lng: 40, name: "Mar Rojo", type: "sea" },
  { lat: 42, lng: 35, name: "Mar Negro", type: "sea" },
  { lat: 27, lng: 50, name: "Golfo Pérsico", type: "sea" },
  { lat: 15, lng: 115, name: "Mar de China", type: "sea" },
  { lat: 60, lng: 20, name: "Mar Báltico", type: "sea" },
  { lat: -5, lng: 120, name: "Mar de Java", type: "sea" },
  { lat: 10, lng: -80, name: "Mar Caribe", type: "sea" },

  // Ríos / zonas
  { lat: 30, lng: 31, name: "Río Nilo", type: "river" },
  { lat: 31, lng: 47, name: "Mesopotamia", type: "river" },
  { lat: 27, lng: 78, name: "Río Ganges", type: "river" },
  { lat: 32, lng: 112, name: "Río Yangtsé", type: "river" },
  { lat: -3, lng: -60, name: "Río Amazonas", type: "river" },
];
