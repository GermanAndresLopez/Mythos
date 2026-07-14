import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

interface Props {
  onSearch?: (query: string) => void;
  searching?: boolean;
  settingsSlot?: React.ReactNode;
}

export default function NavBar({ onSearch, searching, settingsSlot }: Props) {
  const { pathname } = useLocation();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2 && onSearch) {
      onSearch(query.trim());
    }
  };

  const navLink = (path: string, label: string) => (
    <Link
      to={path}
      aria-current={pathname === path ? "page" : undefined}
      className={`px-4 py-2 rounded text-sm font-heading tracking-[0.15em] uppercase transition-all duration-300 ${
        pathname === path
          ? "text-gold bg-gold/10 border border-gold/40"
          : "text-parchment-dim hover:text-parchment border border-transparent hover:border-border-vintage"
      }`}
      onClick={() => setMobileOpen(false)}
    >
      {label}
    </Link>
  );

  return (
    <nav className="bg-obsidian/95 backdrop-blur-md border-b border-border-vintage sticky top-0 z-50">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-4">
          <Link
            to="/"
            className="font-heading text-gold text-lg sm:text-xl tracking-[0.25em] uppercase shrink-0 hover:text-gold/80 transition-colors"
          >
            Mythos
          </Link>

          {onSearch && (
            <form
              onSubmit={handleSubmit}
              className="hidden sm:flex flex-1 max-w-xl mx-4"
            >
              <div className="relative w-full group">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar un mito o evento mítico..."
                  aria-label="Buscar mitos"
                  disabled={searching}
                  className="w-full px-4 py-2.5 pl-10 bg-charcoal border border-border-vintage rounded-lg font-body text-sm text-parchment placeholder:text-parchment-faint focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all duration-300 disabled:opacity-50"
                />
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-parchment-faint group-focus-within:text-gold/70 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                {searching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-gold/40 border-t-gold rounded-full animate-spin" />
                )}
              </div>
            </form>
          )}

          <div className="hidden sm:flex items-center gap-2">
            {navLink("/", "Mapa")}
            {navLink("/graph", "Grafo")}
            {settingsSlot}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="sm:hidden p-2 text-parchment-dim hover:text-parchment transition-colors"
            aria-label="Menú"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 9h16.5m-16.5 6.75h16.5" />
              )}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="sm:hidden pb-4 border-t border-border-vintage pt-3 animate-fade-in">
            {onSearch && (
              <form onSubmit={handleSubmit} className="mb-3">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar un mito..."
                  aria-label="Buscar mitos"
                  className="w-full px-4 py-2.5 bg-charcoal border border-border-vintage rounded-lg font-body text-sm text-parchment placeholder:text-parchment-faint focus:outline-none focus:border-gold/50"
                />
              </form>
            )}
            <div className="flex flex-col gap-1">
              {navLink("/", "Mapa")}
              {navLink("/graph", "Grafo")}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
