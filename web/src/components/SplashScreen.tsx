import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2900);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="splash-screen fixed inset-0 z-[100] bg-void flex flex-col items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#1a150d_0%,#0a0a0a_70%)]" />
      <h1 className="splash-title font-heading text-gold text-4xl sm:text-6xl tracking-[0.3em] uppercase relative z-10">
        Mythos
      </h1>
      <p className="splash-subtitle font-body text-parchment-dim text-sm sm:text-base italic relative z-10 mt-4">
        Mapa de Mitología Comparada
      </p>
      <div className="splash-subtitle absolute bottom-12 flex gap-1.5 relative z-10">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gold/40"
            style={{ animation: `pulse-gold 1.5s ease-in-out ${i * 0.3}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}
