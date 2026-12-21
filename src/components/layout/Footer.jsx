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
        <p className="text-[11px] sm:text-xs">
          Desarrollado por <span className="font-semibold text-brand-dark">G. Pasquinelli</span>
        </p>
      </div>
    </footer>
  );
}
