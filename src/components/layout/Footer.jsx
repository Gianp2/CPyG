import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-brand-border bg-white/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 px-5 py-6 text-center text-xs leading-relaxed text-brand-dark/75 sm:gap-2.5 sm:py-7">
        {/* Conservamos el acceso al panel desde el copyright. */}
        <Link
          to="/admin/login"
          className="font-medium transition-colors hover:text-brand-dark"
        >
          © {new Date().getFullYear()} Como Perros &amp; Gatos
        </Link>
        <a
          href="https://www.instagram.com/gian_pasquinelli"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Desarrollado por G. Pasquinelli — Instagram (abre en otra pestaña)"
          className="rounded-lg px-2 py-1 text-[11px] transition-colors hover:bg-brand-dark/5 hover:text-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-dark sm:text-xs"
        >
          Desarrollado por <span className="font-semibold text-brand-dark">G. Pasquinelli</span>
        </a>
      </div>
    </footer>
  );
}
