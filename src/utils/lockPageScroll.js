// Bloquea la página detrás del visor, incluso en Safari móvil, y conserva su posición.
let activeLocks = 0;
let restorePage = null;

export function lockPageScroll() {
  if (activeLocks++ === 0) {
    const root = document.documentElement;
    const body = document.body;
    const x = window.scrollX;
    const y = window.scrollY;
    const rootStyles = { overflow: root.style.overflow, overscrollBehavior: root.style.overscrollBehavior, scrollBehavior: root.style.scrollBehavior };
    const bodyStyles = { position: body.style.position, top: body.style.top, left: body.style.left, width: body.style.width, overflow: body.style.overflow, overscrollBehavior: body.style.overscrollBehavior };

    Object.assign(root.style, { overflow: "hidden", overscrollBehavior: "none", scrollBehavior: "auto" });
    Object.assign(body.style, { position: "fixed", top: `-${y}px`, left: `-${x}px`, width: "100%", overflow: "hidden", overscrollBehavior: "none" });

    restorePage = () => {
      Object.assign(body.style, bodyStyles);
      Object.assign(root.style, { ...rootStyles, scrollBehavior: "auto" });
      window.scrollTo(x, y);
      root.style.scrollBehavior = rootStyles.scrollBehavior;
    };
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--activeLocks === 0) {
      restorePage?.();
      restorePage = null;
    }
  };
}
