import { lazy, Suspense, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import Hero from "../components/home/Hero";

// Lazy imports
const About = lazy(() => import("../components/home/About"));
const Animals = lazy(() => import("../components/home/Animals"));
const Donations = lazy(() => import("../components/home/Donations"));
const Contact = lazy(() => import("../components/home/Contact"));
const Denuncias = lazy(() => import("../components/home/Denuncias")); // ← Nuevo

export default function Home() {
  useEffect(() => {
    if (document.documentElement.dataset.startup !== "loading") return;
    let cancelled = false;
    let revealTimer;
    let imageTimeout;
    const heroImage = document.querySelector("#inicio img");
    const imageReady = heroImage?.decode
      ? heroImage.decode().catch(() => {})
      : Promise.resolve();
    // Esperamos la primera imagen, no la base de datos ni las secciones inferiores.
    const maxWait = new Promise((resolve) => {
      imageTimeout = window.setTimeout(resolve, 1800);
    });

    Promise.race([imageReady, maxWait]).then(() => {
      window.clearTimeout(imageTimeout);
      if (cancelled) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delay = reduceMotion ? 0 : Math.max(0, 500 - performance.now());
      revealTimer = window.setTimeout(() => {
        if (!cancelled) window.dispatchEvent(new Event("cpyg:home-ready"));
      }, delay);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(imageTimeout);
      window.clearTimeout(revealTimer);
    };
  }, []);

  return (
    <div className="public-site min-h-screen selection:bg-brand-primary selection:text-white">
      {/* Definimos el título global aquí */}
      <Helmet>
        <title>Como Perros & Gatos | Rescate y Adopción Responsable</title>
        <meta name="description" content="Encuentra a tu compañero ideal. Adoptar es salvar una vida. Conoce a nuestros animalitos rescatados." />
      </Helmet>

      <Header />

      <main id="main-content">
        <Hero />

        <Suspense fallback={<div className="h-40" />}>
          <About />
          <Animals />
          
          {/* Nueva sección de Denuncias */}
          <Denuncias />

          <Donations />
          <Contact />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}