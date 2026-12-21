import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

export default function Modal({ isOpen, onClose, title, children, busy = false }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const closeHandler = useRef(onClose);
  const busyRef = useRef(busy);
  closeHandler.current = onClose;
  busyRef.current = busy;
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const onKey = (event) => {
      if (event.key === "Escape" && !busyRef.current) {
        event.preventDefault();
        closeHandler.current?.();
      }
      if (event.key !== "Tab") return;
      const focusable = [...(dialogRef.current?.querySelectorAll("button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex='0']") || [])]
        .filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (!dialogRef.current?.contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div key="admin-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }} className="fixed inset-0 z-[100] flex items-center justify-center bg-[#142219]/65 p-2 backdrop-blur-sm sm:p-5">
          <motion.section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} initial={reducedMotion ? false : { opacity: 0, y: 10, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .22 }} className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#FDFEFC] shadow-2xl sm:rounded-3xl" style={{ maxHeight: "calc(100dvh - 16px)" }}>
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-brand-border bg-white px-4 py-4 sm:px-6 sm:py-5">
              <h2 id={titleId} className="font-serif text-xl font-semibold tracking-tight text-brand-dark sm:text-2xl">{title}</h2>
              <button ref={closeRef} type="button" onClick={onClose} disabled={busy} aria-label="Cerrar formulario" className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-dark hover:bg-brand-light/40 disabled:opacity-40"><X size={20} /></button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>, document.body
  );
}
