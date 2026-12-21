import { ArrowDown, HeartPulse, Users, PawPrint } from "lucide-react";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <>
      <section
        id="inicio"
        className="relative isolate min-h-[min(850px,100svh)] flex items-center pt-28 md:pt-36 pb-10 md:pb-16 bg-brand-bg overflow-hidden"
      >
        {/* Fondo decorativo */}
        <div className="pointer-events-none absolute -right-[15%] -top-[20%] h-[90%] w-[65%] rounded-full bg-brand-secondary/15 blur-[100px] -z-10 hidden lg:block" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* COLUMNA DE TEXTO */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/75 border border-brand-secondary/35 rounded-full text-brand-dark text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] mb-5">
              <HeartPulse className="w-4 h-4" />
              <span>Protectora de animales de Armstrong</span>
            </div>

            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-serif text-brand-dark leading-[1.12] mb-5">
              Cambiando vidas,
              <br />
              <span className="italic text-brand-primary relative">
                una pata a la vez.
                <svg
                  className="absolute -bottom-2 left-0 w-full h-2 text-brand-secondary/30"
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 5 Q 50 0 100 5"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-base md:text-lg text-brand-dark/80 mb-7 max-w-lg leading-relaxed">
              Rescatamos, rehabilitamos y buscamos hogares responsables para cada
              animal de nuestra ciudad.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Button
                onClick={() =>
                  document.getElementById("animals")?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                aria-label="Ver animales disponibles para adopción"
                className="bg-brand-primary hover:bg-brand-dark text-white min-h-12 py-3.5 px-6 flex items-center justify-center gap-3 transition-all shadow-[0_6px_18px_rgba(52,78,65,0.15)] rounded-xl font-semibold"
              >
                Conocer animales
                <ArrowDown className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* COLUMNA DE IMAGEN */}
          <div className="lg:col-span-6 relative flex justify-center w-full">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-primary/15 rounded-full blur-3xl -z-10" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-brand-secondary/15 rounded-full blur-3xl -z-10" />

            <div className="relative w-full max-w-[640px] aspect-[3/2] rounded-[1.75rem] md:rounded-[2.25rem] border-[5px] md:border-[7px] border-white shadow-[0_18px_50px_rgba(52,78,65,0.16)] overflow-hidden bg-slate-100 flex items-center justify-center">
              <img
                src="/hero.jpeg"
                fetchPriority="high"
                decoding="async"
                alt="Equipo de voluntarios de la protectora de animales"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="absolute bottom-3 right-3 md:bottom-5 md:right-5 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md flex items-center gap-2 border border-brand-border/60 z-20">
              <div className="p-1.5 bg-brand-secondary/20 text-brand-primary rounded-lg">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-700">Nuestro equipo</span>
            </div>
          </div>
        </div>
      </section>

      {/* SEPARADOR ESTÉTICO CENTRADO */}
      <div className="w-full flex justify-center items-center py-5 md:py-8 px-6">
        <div className="flex items-center gap-4 w-full max-w-sm">
          {/* Línea izquierda */}
          <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent to-brand-primary/50" />
          
          {/* Icono central (puedes cambiarlo por un círculo si prefieres) */}
          <PawPrint className="w-5 h-5 text-brand-primary opacity-80" />
          
          {/* Línea derecha */}
          <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent to-brand-primary/50" />
        </div>
      </div>
    </>
  );
}