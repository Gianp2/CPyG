import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, AlertTriangle, ArrowUpRight, ChevronRight, House, HeartHandshake, Info, Mail, PawPrint } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import LogoImg from "../../img/logo.jpg";
import { lockPageScroll } from "../../utils/lockPageScroll";

const NAV_LINKS = [
  { name: "Inicio", href: "#inicio", icon: House },
  { name: "Nosotros", href: "#about", icon: Info },
  { name: "Donaciones", href: "#donations", icon: HeartHandshake },
  { name: "Contacto", href: "#contact", icon: Mail },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const reducedMotion = useReducedMotion();
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const pendingSection = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (document.body.style.position !== "fixed") setIsScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const unlock = lockPageScroll();
    const app = document.getElementById("root");
    const wasInert = app?.inert ?? false;
    if (app) app.inert = true;
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsMobileMenuOpen(false);
      }
      if (event.key === "Tab") {
        const controls = Array.from(panelRef.current?.querySelectorAll("a[href], button:not([disabled])") ?? []);
        if (!controls.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !panelRef.current?.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !panelRef.current?.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onResize = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      if (app) app.inert = wasInert;
      unlock();
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
      const href = pendingSection.current;
      pendingSection.current = null;
      if (href) {
        document.querySelector(href)?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
        });
      } else if (!desktop.matches) {
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isMobileMenuOpen]);

  const scrollToSection = (e, href) => {
    e.preventDefault();
    if (isMobileMenuOpen) {
      pendingSection.current = href;
      setIsMobileMenuOpen(false);
      return;
    }
    document.querySelector(href)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    });
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out ${
        isScrolled ? "h-16 md:h-20 border-b border-brand-border/80 bg-brand-bg/95 shadow-[0_4px_24px_rgba(52,78,65,0.07)] backdrop-blur-xl" : "h-24 md:h-28 bg-brand-bg/90 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto h-full px-5 md:px-10 flex justify-between items-center">
        
        {/* Logo & Brand */}
        <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex min-w-0 items-center gap-2.5 md:gap-3 group">
          <div className={`relative transition-all duration-300 flex items-center justify-center ${
            isScrolled ? "w-11 h-11 shrink-0 md:w-14 md:h-14" : "w-[60px] h-[60px] shrink-0 md:w-20 md:h-20"
          }`}>
            <img src={LogoImg} alt="Logo de Como Perros y Gatos" className="w-full h-full rounded-xl object-contain" />
          </div>
          
          <div className="flex flex-col">
            <h1 className={`font-black tracking-tight text-brand-dark leading-tight transition-all duration-300 ${
              isScrolled ? "text-base md:text-xl" : "text-lg md:text-2xl"
            }`}>
              Como Perros <span className="text-brand-primary">&</span> Gatos
            </h1>
            {!isScrolled && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[9px] md:text-[10px] uppercase tracking-[0.12em] text-brand-primary font-semibold hidden sm:block"
              >
                Rescate y adopción
              </motion.span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden xl:flex items-center gap-5 2xl:gap-7">
          <ul className="flex items-center gap-5 2xl:gap-7">
            {NAV_LINKS.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-sm font-semibold text-brand-dark/85 hover:text-brand-primary transition-colors relative group py-2"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-brand-primary transition-all duration-300 group-hover:w-full" />
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#denuncias"
            onClick={(e) => scrollToSection(e, "#denuncias")}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 bg-red-50 border border-red-200/60 rounded-full hover:bg-red-100 hover:border-red-300 transition-all duration-300 shadow-sm"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Denuncias</span>
          </a>

          <Button
            onClick={(e) => scrollToSection(e, "#animals")}
            className={`px-6 rounded-full font-bold transition-all duration-300 transform active:scale-95 shadow-sm ${
              isScrolled ? "py-2 text-sm" : "py-3 text-base"
            }`}
          >
            Adoptar ahora
          </Button>
        </div>

        {/* Mobile Toggle Button */}
        <button
          type="button"
          ref={toggleRef}
          className="xl:hidden flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-dark/10 bg-white/65 text-brand-dark shadow-sm backdrop-blur-md transition-all hover:bg-brand-light/60 active:scale-95"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMobileMenuOpen}
          aria-controls={isMobileMenuOpen ? "mobile-navigation" : undefined}
          aria-haspopup="dialog"
        >
          {isMobileMenuOpen ? <X size={23} strokeWidth={1.8} /> : <Menu size={24} strokeWidth={1.8} />}
        </button>
      </nav>

      {/* Portal: el glass del header no crea un límite para el menú móvil. */}
      {createPortal(
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              key="mobile-menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, pointerEvents: "none" }}
              transition={{ duration: reducedMotion ? 0 : 0.22 }}
              className="fixed inset-0 z-[100] flex h-dvh w-full items-start justify-end overflow-hidden overscroll-none xl:hidden"
              style={{
                paddingTop: "max(12px, env(safe-area-inset-top))",
                paddingRight: "max(12px, env(safe-area-inset-right))",
                paddingBottom: "max(12px, env(safe-area-inset-bottom))",
                paddingLeft: "max(12px, env(safe-area-inset-left))",
              }}
            >
              <div
                aria-hidden="true"
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute inset-0 bg-brand-olive/35 backdrop-blur-[5px]"
              />

              <motion.div
                ref={panelRef}
                id="mobile-navigation"
                role="dialog"
                aria-modal="true"
                aria-labelledby="mobile-menu-title"
                initial={reducedMotion ? false : { y: -10, scale: 0.98 }}
                animate={{ y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { y: -8, scale: 0.98 }}
                transition={{ duration: reducedMotion ? 0 : 0.25, ease: [0.22, 0.61, 0.36, 1] }}
                className="relative flex max-h-full w-full max-w-[420px] origin-top-right flex-col overflow-y-auto overscroll-contain rounded-[28px] border border-white/75 bg-brand-bg/85 text-brand-dark shadow-[0_20px_70px_rgba(52,78,65,.24)] backdrop-blur-2xl"
              >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-brand-dark/10 px-5 py-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={LogoImg} alt="" className="h-10 w-10 shrink-0 object-contain" />
                    <h2 id="mobile-menu-title" className="text-2xl font-semibold leading-tight tracking-tight">Menú</h2>
                  </div>
                  <button
                    ref={closeRef}
                    onClick={() => setIsMobileMenuOpen(false)}
                    type="button"
                    aria-label="Cerrar menú"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-dark/10 bg-white/65 text-brand-dark transition-colors hover:bg-brand-light/60 focus-visible:outline-2 focus-visible:outline-brand-primary active:scale-95"
                  >
                    <X size={21} strokeWidth={1.8} />
                  </button>
                </div>

                <nav aria-label="Navegación móvil" className="flex flex-col gap-1 p-3 sm:p-4">
                  {NAV_LINKS.map(({ name, href, icon: Icon }) => (
                    <a
                      key={href}
                      href={href}
                      onClick={(e) => scrollToSection(e, href)}
                      className="group flex min-h-[58px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-semibold transition-colors hover:bg-white/65 focus-visible:outline-2 focus-visible:outline-brand-primary active:bg-brand-light/50"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-secondary/20 text-brand-olive">
                        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="flex-1">{name}</span>
                      <ChevronRight size={18} strokeWidth={1.7} className="text-brand-olive/65 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </a>
                  ))}

                  <div className="mx-3 my-2 border-t border-brand-dark/10" />

                  <a
                    href="#denuncias"
                    onClick={(e) => scrollToSection(e, "#denuncias")}
                    className="group flex min-h-[58px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-semibold text-red-700 transition-colors hover:bg-red-50/80 focus-visible:outline-2 focus-visible:outline-red-600 active:bg-red-50/80"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100/75 text-red-700">
                      <AlertTriangle size={20} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="flex-1">Denuncias</span>
                    <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
                  </a>
                </nav>

                <div className="shrink-0 border-t border-brand-dark/10 px-5 pb-5 pt-4 sm:px-6">
                  <a
                    href="#animals"
                    onClick={(e) => scrollToSection(e, "#animals")}
                    className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-brand-olive px-4 py-3 text-base font-semibold text-white shadow-[0_6px_20px_rgba(80,93,69,.2)] transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[.99]"
                  >
                    <PawPrint size={20} strokeWidth={1.8} aria-hidden="true" />
                    Adoptar ahora
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </header>
  );
}