import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, AlertTriangle, ArrowUpRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import LogoImg from "../../img/logo.jpg"; 

const NAV_LINKS = [
  { name: "Inicio", href: "#inicio" },
  { name: "Nosotros", href: "#about" },
  { name: "Donaciones", href: "#donations" },
  { name: "Contacto", href: "#contact" },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onResize = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [isMobileMenuOpen]);

  const scrollToSection = (e, href) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    const section = document.querySelector(href);
    if (section) {
      requestAnimationFrame(() =>
        section.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
        })
      );
    }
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
                Rescate & Adopción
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
          className="xl:hidden flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-white/80 text-brand-dark transition-colors hover:bg-brand-light/50"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.4 }}
            id="mobile-navigation"
            className="fixed inset-0 w-full h-dvh bg-brand-bg xl:hidden z-60 flex flex-col"
          >
            <div className="flex shrink-0 justify-between items-center px-6 h-20 border-b border-brand-border bg-white/70">
               <span className="font-serif font-semibold text-2xl text-brand-dark">Menú</span>
               <button onClick={() => setIsMobileMenuOpen(false)} type="button" aria-label="Cerrar menú" className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-white text-brand-dark">
                <X size={28} />
               </button>
            </div>

            <div className="flex min-h-0 flex-col gap-3 p-5 sm:p-8 overflow-y-auto overscroll-contain">
              {NAV_LINKS.map((link, index) => (
                <motion.a
                  key={link.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  href={link.href}
                  onClick={(e) => scrollToSection(e, link.href)}
                  className="text-xl font-semibold text-brand-dark p-4 rounded-2xl border border-brand-border bg-white/75 flex justify-between items-center group"
                >
                  {link.name}
                  <ArrowRight size={19} className="text-brand-primary" />
                </motion.a>
              ))}

              <motion.a
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                href="#denuncias"
                onClick={(e) => scrollToSection(e, "#denuncias")}
                className="text-xl font-semibold text-red-700 p-4 rounded-2xl border border-red-200/70 bg-red-50 flex justify-between items-center group"
              >
                <span className="flex items-center gap-3">
                  <AlertTriangle className="w-7 h-7" />
                  Denuncias
                </span>
                <ArrowUpRight size={19} className="text-red-600" />
              </motion.a>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-6 space-y-4"
              >
                <Button
                  onClick={(e) => scrollToSection(e, "#animals")}
                  className="w-full py-4 text-base rounded-2xl"
                >
                  Adoptar ahora
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}