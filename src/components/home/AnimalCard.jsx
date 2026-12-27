import { memo, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { getAnimalImages } from "../../utils/animalImages";
import {
  ArrowUpRight,
  PawPrint,
  CalendarDays,
  Ruler,
  VenusAndMars,
  MessageCircle,
  X,
  Maximize2,
  Images,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

// Mostramos solamente fotos reales de la ficha. Si falta una, usamos un estado neutro.
function AnimalPhoto({ src, alt, className, loading }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#E8EEE4] text-[#617763]">
      <PawPrint size={36} strokeWidth={1.3} aria-hidden="true" />
      <span className="text-xs font-medium">Foto no disponible</span>
    </span>
  );
  return <img src={src} alt={alt} loading={loading} decoding="async" onError={() => setFailed(true)} className={className} />;
}

function AnimalCard({ animal }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const openButtonRef = useRef(null);
  const imageButtonRef = useRef(null);
  const imageViewerRef = useRef(null);
  const closeImageRef = useRef(null);

  const nombre = animal?.nombre || "Sin nombre";
  const descripcion =
    animal?.descripcion ||
    "Muy pronto compartiremos más información sobre este animalito.";

  const storedImages = getAnimalImages(animal);
  const images = storedImages.length ? storedImages : [null];
  const activeIndex = Math.min(imageIndex, images.length - 1);
  const currentImage = images[activeIndex];
  const stepImage = (step) => setImageIndex((index) => (index + step + images.length) % images.length);

  const whatsappLink = `https://wa.me/5493471347911?text=${encodeURIComponent(
    `¡Hola! Me interesa adoptar a "${nombre}".\n\n` +
      `FORMULARIO DE ADOPCIÓN RESPONSABLE\n` +
      `Necesitamos que nos envíes estos datos:\n\n` +
      `Nombre y apellido:\n` +
      `Dirección y localidad:\n` +
      `Celular o redes de contacto:\n\n` +
      `Sobre el cuidado del animal:\n` +
      `¿Tenés otros animales? Indicá cuántos, de qué especie y si están castrados.\n` +
      `¿Tu patio está cerrado?\n` +
      `En días de frío o calor, ¿los tendrías dentro de casa o en un lugar adecuado y protegido?\n` +
      `¿Brindarías atención veterinaria cuando lo necesite?`
  )}`;

  const characteristics = [
    {
      label: "Edad",
      value: animal?.edad,
      icon: CalendarDays,
    },
    {
      label: "Sexo",
      value: animal?.sexo,
      icon: VenusAndMars,
    },
    {
      label: "Tamaño",
      value: animal?.tamaño,
      icon: Ruler,
    },
  ].filter((item) => item.value);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (imageViewerRef.current) {
          closeImage();
        } else {
          setIsModalOpen(false);
        }
        return;
      }

      if (images.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        stepImage(event.key === "ArrowLeft" ? -1 : 1);
        return;
      }

      if (event.key === "Tab") {
        const activeDialog = imageViewerRef.current || dialogRef.current;
        const focusableElements = activeDialog?.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements?.length) return;

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (!activeDialog.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (first === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      openButtonRef.current?.focus();
    };
  }, [isModalOpen, images.length]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (isImageOpen) {
      closeImageRef.current?.focus();
    }
  }, [isImageOpen, isModalOpen]);

  const closeImage = () => {
    setIsImageOpen(false);
    requestAnimationFrame(() => imageButtonRef.current?.focus({ preventScroll: true }));
  };

  const openDetails = (event) => {
    openButtonRef.current = event.currentTarget;
    setImageIndex(0);
    setIsImageOpen(false);
    setIsModalOpen(true);
  };


  return (
    <>
      <article className="group/card flex h-full min-w-0 flex-col rounded-[24px] border border-[#E3E8DF] bg-white p-2 shadow-[0_6px_22px_rgba(52,78,65,.05)] transition-[border-color,box-shadow] duration-300 hover:border-[#A3B18A] hover:shadow-[0_12px_30px_rgba(52,78,65,.12)]">
        <button type="button" onClick={openDetails} aria-label={`Ver detalles de ${nombre}`} aria-haspopup="dialog" className="relative block aspect-[5/5] w-full overflow-hidden rounded-[18px] bg-[#E8EEE4] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#588157]">
          <AnimalPhoto key={images[0]} src={images[0]} alt={`Foto de ${nombre}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover/card:scale-[1.045]" />
          {storedImages.length > 1 && (
            <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-[#25392C]/80 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <Images size={14} aria-hidden="true" /> {images.length} fotos
            </span>
          )}
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 flex size-10 items-center justify-center rounded-full border border-white/60 bg-white/90 text-[#344E41] shadow-sm backdrop-blur-md transition-colors group-hover/card:bg-white">
            <ArrowUpRight size={19} strokeWidth={1.8} aria-hidden="true" />
          </span>
        </button>
        <div className="flex flex-1 flex-col px-3 pb-3 pt-4 sm:px-4 sm:pb-4">
          <h3 className="mb-2 min-w-0 break-words font-serif text-[26px] font-semibold leading-tight tracking-tight text-[#344E41]">{nombre}</h3>
          {characteristics.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-medium text-[#526B55]">
              {characteristics.map(({label,value,icon:Icon}) => (
                <span key={label} className="inline-flex min-w-0 items-center gap-1.5"><Icon size={14} strokeWidth={1.8} className="shrink-0" aria-hidden="true" /><span className="break-words">{value}</span></span>
              ))}
            </div>
          )}
          <p className="mb-4 line-clamp-2 min-h-[2.8em] text-center text-[13px] leading-[1.5] text-[#637367]">{descripcion}</p>
          <button type="button" onClick={openDetails} aria-label={`Conocer más a ${nombre}`} aria-haspopup="dialog" className="group/btn mt-auto flex min-h-12 w-full items-center justify-between gap-2 rounded-[14px] bg-[#EDF2E9] px-3.5 text-left text-[13px] font-semibold text-[#344E41] transition-colors hover:bg-[#344E41] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#588157] active:bg-[#344E41] active:text-white">
            Conocer más
            <ArrowRight size={18} strokeWidth={1.8} className="shrink-0 transition-transform motion-safe:group-hover/btn:translate-x-0.5" aria-hidden="true" />
          </button>
        </div>
      </article>

      {/* MODAL */}
      {isModalOpen &&
        createPortal(
          <div
            className="
              fixed inset-0 z-[9999] flex items-center justify-center
              bg-[#142219]/75 p-2 backdrop-blur-[5px] sm:p-5
            "
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setIsModalOpen(false);
              }
            }}
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10, scale: .99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: .22, ease: "easeOut" }}
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-hidden={isImageOpen ? true : undefined}
              className="relative flex w-full max-w-[900px] flex-col overflow-hidden rounded-[24px] bg-[#FDFEFC] shadow-[0_25px_90px_rgba(0,0,0,.24)] sm:rounded-[28px]"
              style={{ maxHeight: "calc(100dvh - 16px)", display: isImageOpen ? "none" : undefined }}
            >
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E7ECE3] bg-white px-4 py-3 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <h2 id={titleId} className="break-words font-serif text-[26px] font-semibold leading-tight text-[#344E41] sm:text-[32px]">{nombre}</h2>
                </div>
                <button ref={closeButtonRef} type="button" onClick={() => setIsModalOpen(false)} aria-label="Cerrar detalles" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#EEF2EA] text-[#344E41] transition-colors hover:bg-[#DFE9D9]"><X size={21} /></button>
              </header>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <div className="grid gap-5 p-3 sm:gap-6 sm:p-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-start">
                  <div className="min-w-0">
                    <div className="relative flex h-[clamp(250px,62vw,390px)] w-full items-center justify-center overflow-hidden rounded-[19px] bg-[#E8EEE4] md:h-[390px]">
                      {currentImage && <div className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-40 blur-3xl" style={{ backgroundImage: `url("${currentImage}")` }} />}
                      <button ref={imageButtonRef} type="button" disabled={!currentImage} onClick={() => setIsImageOpen(true)} aria-label={`Ver foto completa de ${nombre}`} aria-haspopup="dialog" className="relative z-10 flex h-full w-full cursor-zoom-in items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white disabled:cursor-default">
                        <AnimalPhoto key={currentImage} src={currentImage} alt={`Foto ${activeIndex + 1} de ${nombre}`} className="h-full w-full object-contain" />
                        {currentImage && <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#25392C]/90 px-3 py-2.5 text-xs font-semibold text-white backdrop-blur-md"><Maximize2 size={15} aria-hidden="true" /> Ver foto completa</span>}
                      </button>
                      {images.length > 1 && <>
                        <button type="button" aria-label="Foto anterior" onClick={() => stepImage(-1)} className="absolute left-2 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#344E41] shadow-md hover:bg-white"><ChevronLeft size={23} /></button>
                        <button type="button" aria-label="Foto siguiente" onClick={() => stepImage(1)} className="absolute right-2 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#344E41] shadow-md hover:bg-white"><ChevronRight size={23} /></button>
                      </>}
                    </div>
                    {images.length > 1 && <div className="mt-3 flex items-center justify-center gap-2" aria-label="Galería de fotos">
                      {images.map((url,index) => <button key={url} type="button" onClick={() => setImageIndex(index)} aria-label={`Ver foto ${index+1} de ${images.length}`} aria-pressed={activeIndex === index} className={`h-16 w-[78px] overflow-hidden rounded-xl border-2 p-0.5 transition-colors ${activeIndex === index ? "border-[#588157]" : "border-transparent hover:border-[#A3B18A]"}`}><AnimalPhoto src={url} alt="" loading="lazy" className="h-full w-full rounded-lg object-cover" /></button>)}
                      <span className="text-xs font-semibold tabular-nums text-[#617265]" aria-live="polite">{activeIndex+1}/{images.length}</span>
                    </div>}
                  </div>
                  <div className="min-w-0 px-1 pb-3 sm:px-0">
                    {characteristics.length > 0 && <div className="mb-5 flex flex-wrap gap-2">
                      {characteristics.map(({label,value,icon:Icon}) => <div key={label} className="flex min-w-0 flex-1 basis-[88px] items-center gap-2 rounded-[14px] border border-[#E4EAE0] bg-[#F4F7F1] px-3 py-3">
                        <Icon size={19} strokeWidth={1.7} className="shrink-0 text-[#588157]" />
                        <div className="min-w-0"><p className="text-[10px] font-medium text-[#647568]">{label}</p><p className="break-words text-xs font-semibold leading-tight text-[#344E41]">{value}</p></div>
                      </div>)}
                    </div>}
                    <section className="mb-5">
                      <h3 className="mb-2 font-serif text-[23px] font-semibold leading-tight text-[#344E41]">Conocé a {nombre}</h3>
                      <p className="whitespace-pre-line break-words text-sm leading-[1.8] text-[#56695B]">{descripcion}</p>
                    </section>
                    <div className="rounded-[18px] bg-[#EEF3E9] p-4 sm:p-5">
                      <h3 className="mb-1.5 font-serif text-xl font-semibold text-[#344E41]">¿Querés darle un hogar?</h3>
                      <p className="text-sm leading-relaxed text-[#56695B]">Contactanos para iniciar una adopción responsable.</p>
                    </div>
                  </div>
                </div>
              </div>
              <footer className="flex shrink-0 items-center justify-end border-t border-[#E7ECE3] bg-white/95 px-3 py-3 backdrop-blur-md sm:px-6 sm:py-4" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#344E41] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#588157] sm:w-auto"><MessageCircle size={19} /> Solicitar adopción <ArrowUpRight size={17} /></a>
              </footer>
            </motion.div>

            {isImageOpen && (
              <div
                ref={imageViewerRef}
                role="dialog"
                aria-modal="true"
                aria-label={`Foto completa de ${nombre}`}
                className="absolute inset-0 z-40 flex h-dvh w-full flex-col bg-[#101913] text-white"
              >
                <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-7 sm:py-4" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="min-w-0 truncate text-base font-semibold sm:text-lg">{nombre}</span>
                    {images.length > 1 && <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs tabular-nums" aria-live="polite">{activeIndex + 1}/{images.length}</span>}
                  </div>
                  <button
                    ref={closeImageRef}
                    type="button"
                    aria-label="Cerrar foto completa"
                    onClick={closeImage}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <X size={22} />
                  </button>
                </div>
                <div
                  className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-3 sm:px-5 sm:pb-5"
                  style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
                  onMouseDown={(event) => {
                    if (event.target === event.currentTarget) closeImage();
                  }}
                >
                  <AnimalPhoto key={currentImage} src={currentImage} alt={`Foto completa ${activeIndex + 1} de ${nombre}`} className="block h-full w-full object-contain" />
                  {images.length > 1 && (
                    <>
                      <button type="button" aria-label="Foto anterior" onClick={() => stepImage(-1)} className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#101913]/85 text-white shadow-md hover:bg-[#101913] sm:left-6">
                        <ChevronLeft size={24} />
                      </button>
                      <button type="button" aria-label="Foto siguiente" onClick={() => stepImage(1)} className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#101913]/85 text-white shadow-md hover:bg-[#101913] sm:right-6">
                        <ChevronRight size={24} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

export default memo(AnimalCard);