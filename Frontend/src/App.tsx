import { useEffect, useRef, useState } from "react";
import { Home } from "./pages/index.ts";
import { Header, Footer } from "./components/layouts/index.ts";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CustomCursor } from "./components/ui/CustomCursor.tsx";
import { AIAssistant } from "./components/ui/AIAssistant.tsx";
import { Preloader } from "./components/ui/Preloader.tsx";
import { StormCanvas } from "./components/ui/StormCanvas.tsx";
import { ScrollProgress } from "./components/ui/ScrollProgress.tsx";
import { useSEO } from "./hooks/useSEO.ts";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const App = () => {
  useSEO({
    title: "CodeStorm | Next-Gen Web, Mobile & AI Software Agency",
    description:
      "CodeStorm is a digital engineering agency in Ranchi, India crafting fast React & Next.js web apps, mobile apps, AI agents, UI/UX design systems, and scalable enterprise software.",
    canonicalPath: "/",
  });
  const lenisRef = useRef<Lenis | null>(null);
  const [isLoading, setIsLoading] = useState(() => {
    try {
      return sessionStorage.getItem("sps_has_loaded") !== "true";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
    }
  }, [isLoading]);

  useEffect(() => {
    // Initialize smooth scrolling with Lenis
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    lenisRef.current = lenis;
    (window as any).lenis = lenis;

    // Connect Lenis to ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger after DOM is ready
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      clearTimeout(timer);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      (window as any).lenis = null;
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#040711] text-white w-full max-w-[100vw] overflow-x-hidden">
      {isLoading && (
        <Preloader
          onComplete={() => {
            try {
              sessionStorage.setItem("sps_has_loaded", "true");
            } catch {}
            setIsLoading(false);
          }}
        />
      )}
      <StormCanvas />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] storm-noise opacity-80" />
      <ScrollProgress />
      <CustomCursor />
      <Header />
      <main className="relative z-10 w-full max-w-[100vw] overflow-x-hidden">
        <Home />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <AIAssistant />
    </div>
  );
};

export default App;