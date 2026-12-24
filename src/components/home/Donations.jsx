import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Wallet, ShoppingBag, Ticket, Star, Calendar, Package, Copy, Check, ArrowUpRight, ChevronLeft, ChevronRight, X, Pause, Play } from "lucide-react";

const DONATION_DATA = {
  alias: "comoperrosygatosarms",
  cvu: "0000003100062549564900",
  titular: "Eliana Belen Bufarino"
};

const ACTIVITIES = [
  { icon: ShoppingBag, title: "Ferias americanas", desc: "Ropa, calzado y objetos donados en excelente estado." },
  { icon: Ticket, title: "Rifas solidarias", desc: "Campañas para cubrir cirugías y gastos urgentes." },
  { icon: Star, title: "Productos solidarios", desc: "Stickers y productos propios para llevar la causa." },
  { icon: Calendar, title: "Eventos", desc: "Platos caseros y fiestas retro solidarias." }
];

const CAROUSEL_IMAGES = [
  {
    url: "feria1.jpeg",
    title: "Ferias locales",
    desc: "Cada compra ayuda a cubrir los gastos de alimentación, atención veterinaria y cuidados de los animales rescatados."
  },
  { url: "feria.jpeg" },
  {
    url: "feria2.jpeg",
    title: "Productos solidarios",
    desc: "Productos con propósito que colaboran directamente con el sostenimiento del refugio."
  },
  { url: "feria3.jpeg" },
  { url: "feria4.jpeg" },
  { url: "merch.jpeg" },
  {
    url: "feria5.jpeg",
    title: "Eventos benéficos",
    desc: "Espacios de encuentro donde la comunidad se une para ayudar a nuestros rescatados."
  },
  {
    url: "feriaamericana.jpeg",
    title: "Feria americana",
    desc: "Ropa y artículos con una segunda oportunidad que generan recursos para seguir rescatando vidas."
  },
  { url: "feriaamericana1.jpeg" },
  {
    url: "retro.jpeg",
    title: "Fiesta retro",
    desc: "Una noche de música, diversión y solidaridad para apoyar nuestra misión."
  }
];


export default function Donations() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [copyFeedback, setCopyFeedback] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const timerRef = useRef(null);
  const copyRequest = useRef(0);
  const galleryButton = useRef(null);
  const viewerRef = useRef(null);
  const closeButton = useRef(null);
  const reduceMotion = useReducedMotion();
  const slide = CAROUSEL_IMAGES[activeSlide];
  const slideTitle = slide.title || "Actividades solidarias";
  const changeSlide = (direction) => setActiveSlide(index => (index + direction + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);

  useEffect(() => () => { clearTimeout(timerRef.current); copyRequest.current++; }, []);

  // El carrusel vuelve a avanzar automáticamente cada cuatro segundos.
  // Se detiene mientras se interactúa con él o se visualiza una imagen.
  useEffect(() => {
    if (paused || hovered || focused || viewerOpen || reduceMotion) return;
    const timer = setTimeout(() => setActiveSlide(index => (index + 1) % CAROUSEL_IMAGES.length), 4000);
    return () => clearTimeout(timer);
  }, [activeSlide, paused, hovered, focused, viewerOpen, reduceMotion]);

  const handleCopy = async (text, type) => {
    const request = ++copyRequest.current;
    clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      if (request !== copyRequest.current) return;
      setCopyFeedback({ type, ok: true });
    } catch {
      if (request !== copyRequest.current) return;
      setCopyFeedback({ type, ok: false });
    }
    timerRef.current = setTimeout(() => setCopyFeedback(null), 4000);
  };

  useEffect(() => {
    if (!viewerOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const handleKey = (event) => {
      if (event.key === "Escape") { event.preventDefault(); setViewerOpen(false); }
      else if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); changeSlide(event.key === "ArrowLeft" ? -1 : 1); }
      else if (event.key === "Tab") {
        const buttons = viewerRef.current?.querySelectorAll("button");
        if (!buttons?.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (!viewerRef.current.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener("keydown",handleKey);
    return () => { document.body.style.overflow = overflow; window.removeEventListener("keydown",handleKey); galleryButton.current?.focus({ preventScroll: true }); };
  }, [viewerOpen]);

  const reveal = reduceMotion ? {} : { initial: { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .12 }, transition: { duration: .4 } };

  return (
    <section id="donations" aria-labelledby="donations-title" className="relative w-full overflow-x-hidden">
      <div className="bg-brand-olive py-14 md:py-20">
        <div className="relative z-10 mx-auto max-w-5xl px-6 text-brand-bg">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 space-y-4 text-center md:mb-16"
          >
            <div className="inline-block rounded-full bg-white/10 p-4 backdrop-blur-md">
              <Heart className="h-10 w-10 fill-brand-bg" />
            </div>
            <h2 id="donations-title" className="font-serif text-3xl font-bold md:text-5xl">¿Cómo sostenemos los rescates?</h2>
            <p className="mx-auto max-w-2xl text-lg text-brand-bg/80 md:text-xl">Nuestro trabajo es voluntario. Todo lo recaudado se destina a la atención veterinaria y a la alimentación de los animales durante todo el año.</p>
          </motion.div>

          <div className="grid grid-cols-1 items-center gap-6 md:gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              {ACTIVITIES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-xs">
                  <div className="shrink-0 rounded-xl bg-white/20 p-2.5 text-brand-bg"><Icon className="h-5 w-5" /></div>
                  <div>
                    <h4 className="font-bold text-white">{title}</h4>
                    <p className="text-xs leading-relaxed text-brand-bg/80">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div
              role="region"
              aria-label="Carrusel de actividades solidarias"
              className="group relative h-[270px] w-full overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl sm:h-[340px] lg:col-span-7 lg:h-[400px]"
              onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
              onFocusCapture={() => setFocused(true)}
              onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
            >
              <button ref={galleryButton} type="button" onClick={() => setViewerOpen(true)} aria-label={`Ver foto completa: ${slideTitle}`} aria-haspopup="dialog" className="absolute inset-0 block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white">
                {CAROUSEL_IMAGES.map((img, index) => (
                  <motion.div key={img.url} aria-hidden={index !== activeSlide} initial={false} animate={{ opacity: index === activeSlide ? 1 : 0 }} transition={{ duration: reduceMotion ? 0 : .5 }} className="pointer-events-none absolute inset-0">
                    <img src={`/${img.url}`} alt={img.title || "Actividades solidarias"} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                    {img.title && <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 to-transparent p-6">
                      <h4 className="text-xl font-bold text-white">{img.title}</h4>
                      <p className="text-sm text-white/80">{img.desc}</p>
                    </div>}
                  </motion.div>
                ))}
              </button>
              <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                <button type="button" aria-label="Foto anterior de actividades" onClick={() => changeSlide(-1)} className="flex size-10 items-center justify-center rounded-full hover:bg-white/20"><ChevronLeft size={20} /></button>
                {!reduceMotion && <button type="button" aria-label={paused ? "Reproducir carrusel" : "Pausar carrusel"} onClick={() => setPaused(value => !value)} className="flex size-10 items-center justify-center rounded-full hover:bg-white/20">{paused ? <Play size={17} /> : <Pause size={17} />}</button>}
                <button type="button" aria-label="Foto siguiente de actividades" onClick={() => changeSlide(1)} className="flex size-10 items-center justify-center rounded-full hover:bg-white/20"><ChevronRight size={20} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative bg-[#F2F3E9] py-14 text-brand-dark sm:py-20">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div {...reveal} className="">
          <h3 className="mb-4 font-serif text-[25px] font-semibold sm:mb-6 sm:text-[30px]">Formas de colaborar</h3>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <article className="flex min-w-0 flex-col rounded-[24px] border border-[#E0E7DC] bg-white p-5 shadow-[0_6px_22px_rgba(52,78,65,.05)] sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-[15px] bg-[#EDF2E8] text-[#588157]"><Package size={24} strokeWidth={1.7} aria-hidden="true" /></span>
                <h4 className="font-serif text-[24px] font-semibold leading-tight sm:text-[27px]">Donaciones materiales</h4>
              </div>
              <p className="mb-4 text-sm leading-relaxed text-[#596C5D]">Podés colaborar con elementos para los animales y artículos en buen estado para nuestras ferias.</p>
              <div className="mb-5 grid grid-cols-2 gap-2">
                {["Chalecos y frazadas", "Alimento", "Cuchas", "Ropa para ferias"].map(item => <div key={item} className="flex min-w-0 items-center gap-2 rounded-[12px] border border-[#E7ECE3] bg-[#F7F9F5] px-3 py-3 text-xs font-medium text-[#465E49] sm:text-sm"><Check size={15} strokeWidth={2} className="shrink-0 text-[#588157]" /><span>{item}</span></div>)}
              </div>
              <a href="#contact" className="mt-auto flex min-h-12 items-center justify-between gap-2 rounded-[14px] bg-[#EDF2E9] px-4 py-3 text-sm font-semibold text-[#344E41] transition-colors hover:bg-[#344E41] hover:text-white">Coordinar una donación <ArrowUpRight size={18} strokeWidth={1.8} /></a>
            </article>

            <article className="min-w-0 rounded-[24px] border border-[#344E41] bg-[#344E41] p-5 text-white shadow-[0_8px_26px_rgba(52,78,65,.13)] sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-[15px] border border-white/15 bg-white/10 text-[#E9EDC9]"><Wallet size={24} strokeWidth={1.7} aria-hidden="true" /></span>
                <div><h4 className="font-serif text-[24px] font-semibold leading-tight text-white sm:text-[27px]">Aportes económicos</h4><p className="mt-1 text-xs text-white/80">Datos para transferencias</p></div>
              </div>
              <div className="space-y-2.5">
                {[{type:"alias",label:"Alias",value:DONATION_DATA.alias},{type:"cvu",label:"CVU",value:DONATION_DATA.cvu}].map(({type,label,value}) => {
                  const copied = copyFeedback?.type === type && copyFeedback.ok;
                  return <div key={type} className="flex min-w-0 items-center gap-2 rounded-[14px] border border-white/15 bg-white/[.08] p-2.5 pl-3.5 sm:gap-3">
                    <div className="min-w-0 flex-1 select-text">
                      <p className="mb-1 text-[11px] font-medium text-white/75">{label}</p>
                      <p className="break-all font-mono text-[12px] font-semibold leading-snug tracking-tight text-white min-[400px]:text-sm">{value}</p>
                    </div>
                    <button type="button" aria-label={copied ? `${label} copiado` : `Copiar ${label}`} onClick={() => handleCopy(value,type)} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${copied ? "bg-[#E9EDC9] text-[#344E41]" : "bg-white/10 text-white hover:bg-white/20"}`}>
                      {copied ? <Check size={16} /> : <Copy size={16} />}<span className="hidden min-[380px]:inline">{copied ? "Copiado" : "Copiar"}</span>
                    </button>
                  </div>;
                })}
              </div>
              <p className="mt-4 text-xs text-white/80"><span className="text-white/65">Titular:</span> {DONATION_DATA.titular}</p>
              <p role="status" className="mt-2 min-h-[1em] text-xs text-[#E9EDC9]">{copyFeedback ? copyFeedback.ok ? `${copyFeedback.type === "alias" ? "Alias" : "CVU"} copiado.` : "No se pudo copiar. Seleccioná el dato para copiarlo manualmente." : ""}</p>
            </article>
          </div>
        </motion.div>


        </div>
      </div>

      {viewerOpen && createPortal(
        <div ref={viewerRef} role="dialog" aria-modal="true" aria-label="Galería de actividades solidarias" className="fixed inset-0 z-[9999] flex h-dvh flex-col bg-[#101913] text-white">
          <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-7" style={{paddingTop:"max(0.75rem, env(safe-area-inset-top))"}}>
            <div className="min-w-0"><h2 className="truncate font-sans text-base font-semibold sm:text-lg">{slideTitle}</h2><p className="text-xs text-white/70" aria-live="polite">{activeSlide+1} de {CAROUSEL_IMAGES.length} fotos</p></div>
            <button ref={closeButton} type="button" aria-label="Cerrar galería" onClick={() => setViewerOpen(false)} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 hover:bg-white/20"><X size={22} /></button>
          </header>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 sm:px-5" style={{paddingBottom:"max(1rem, env(safe-area-inset-bottom))"}} onMouseDown={(event) => { if (event.target === event.currentTarget) setViewerOpen(false); }}>
            <img key={slide.url} src={`/${slide.url}`} alt={slideTitle} className="h-full w-full object-contain" />
            <button type="button" aria-label="Foto anterior" onClick={() => changeSlide(-1)} className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#101913]/85 text-white hover:bg-[#101913]"><ChevronLeft size={24} /></button>
            <button type="button" aria-label="Foto siguiente" onClick={() => changeSlide(1)} className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#101913]/85 text-white hover:bg-[#101913]"><ChevronRight size={24} /></button>
          </div>
        </div>, document.body
      )}
    </section>
  );
}
