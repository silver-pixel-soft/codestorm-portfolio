import { useState, useRef, useEffect } from "react";
import useScrollToSection from "../../hooks/useScrollToSection";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "../ui/Button";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const NAV_ITEMS = [
  { name: "Home", id: "home" },
  { name: "About", id: "about" },
  { name: "Services", id: "service" },
  { name: "Process", id: "process" },
  { name: "Work", id: "work" },
  { name: "Reviews", id: "testimonials" },
  { name: "Pricing", id: "pricing" },
];

const Header = () => {
  const scrollToSection = useScrollToSection();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const navItemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const isMobileMenuOpenRef = useRef(isMobileMenuOpen);
  const showAnimRef = useRef<gsap.core.Tween | null>(null);
  const clickLockUntilRef = useRef<number>(0);

  useEffect(() => {
    isMobileMenuOpenRef.current = isMobileMenuOpen;
  }, [isMobileMenuOpen]);

  // Scroll-spy: detect which section is currently in front of the viewport
  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 20);

      // Guarantee: when at top of page, always ensure header is fully visible
      if (scrollY <= 10 && headerRef.current) {
        gsap.to(headerRef.current, { yPercent: 0, duration: 0.2, overwrite: "auto" });
      }

      // Briefly respect manual click target while smooth scroll travels
      if (Date.now() < clickLockUntilRef.current) return;

      // If scrolled to the very top, always highlight Home
      if (scrollY < 120) {
        setActiveSection("home");
        return;
      }

      const probeY = window.innerHeight * 0.35;
      let current = "home";

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.id;
        }
      }

      // If user is in the Contact section at bottom, clear pill highlight
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const cRect = contactEl.getBoundingClientRect();
        if (cRect.top <= probeY) {
          current = "contact";
        }
      }

      setActiveSection(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateActiveSection();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Animate sliding active pill indicator on desktop nav bar
  useEffect(() => {
    const moveIndicator = (instant = false) => {
      const indicator = indicatorRef.current;
      const list = navListRef.current;
      if (!indicator || !list) return;

      const activeEl = navItemRefs.current[activeSection];
      if (!activeEl) {
        gsap.to(indicator, { opacity: 0, scale: 0.9, duration: 0.25, ease: "power2.out" });
        return;
      }

      const listRect = list.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const x = itemRect.left - listRect.left;
      const width = itemRect.width;

      if (instant) {
        gsap.set(indicator, { x, width, opacity: 1, scale: 1 });
      } else {
        gsap.to(indicator, {
          x,
          width,
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    moveIndicator();
    const onResize = () => moveIndicator(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeSection]);

  const handleNavClick = (id: string) => {
    if (headerRef.current) {
      gsap.to(headerRef.current, { yPercent: 0, duration: 0.25, overwrite: "auto" });
    }
    setActiveSection(id);
    clickLockUntilRef.current = Date.now() + 900;
    scrollToSection(id);
    setIsMobileMenuOpen(false);
  };

  useGSAP(() => {
    if (!menuRef.current) return;

    gsap.set(menuRef.current, { xPercent: 100, opacity: 0 });

    tl.current = gsap.timeline({ paused: true })
      .to(menuRef.current, {
        xPercent: 0,
        opacity: 1,
        duration: 0.45,
        ease: "power4.out",
        display: "flex",
      })
      .from(
        gsap.utils.toArray('.mobile-nav-link', menuRef.current),
        { y: 25, opacity: 0, duration: 0.35, stagger: 0.08, ease: "power3.out" },
        "-=0.2"
      );
  }, { scope: menuRef });

  // Handle Lenis stop/start and body lock when mobile menu toggles
  useGSAP(() => {
    const lenis = (window as any).lenis;
    if (isMobileMenuOpen) {
      tl.current?.play();
      document.body.style.overflow = "hidden";
      if (typeof lenis?.stop === "function") {
        lenis.stop();
      }
    } else {
      tl.current?.reverse();
      document.body.style.overflow = "";
      if (typeof lenis?.start === "function") {
        lenis.start();
      }
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
      const lenis = (window as any).lenis;
      if (typeof lenis?.start === "function") {
        lenis.start();
      }
    };
  }, []);

  // Header hide-on-scroll-down, show-on-scroll-up with guarantee at page top
  useGSAP(() => {
    if (!headerRef.current) return;

    gsap.set(headerRef.current, { yPercent: 0 });

    const showAnim = gsap.to(headerRef.current, {
      yPercent: -100,
      paused: true,
      duration: 0.3,
      ease: "power2.out",
    });
    showAnimRef.current = showAnim;

    const trigger = ScrollTrigger.create({
      start: "top top-=80",
      end: 99999,
      onUpdate: (self) => {
        if (isMobileMenuOpenRef.current) return;

        // When at top or near top, always keep header visible
        if (self.scroll() <= 60) {
          showAnim.reverse(); // reverse to yPercent 0
          return;
        }

        // Scroll down -> hide header
        if (self.direction === 1) {
          showAnim.play(); // play to yPercent -100
        }
        // Scroll up -> show header
        else if (self.direction === -1) {
          showAnim.reverse(); // reverse to yPercent 0
        }
      },
      onLeaveBack: () => {
        // Crucial fix: when scrolling back past start to the top of the page
        showAnim.reverse();
      },
      onRefresh: () => {
        if (window.scrollY <= 60) {
          showAnim.reverse();
        }
      },
    });

    return () => {
      trigger.kill();
      showAnim.kill();
    };
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "border-b border-cyan-400/[0.1] bg-[#040711]/78 backdrop-blur-2xl shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-20">
          {/* Brand Logo */}
          <div
            className="flex cursor-pointer items-center gap-3.5 group"
            onClick={() => handleNavClick("home")}
          >
            <div className="relative flex h-10 w-10 items-center justify-center">
              <div className="absolute inset-0 bg-sky-500/25 rounded-full blur-md opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300" />
              <img
                src="/codestorm-logo.png"
                alt="CodeStorm Logo"
                className="relative h-10 w-10 object-contain drop-shadow-[0_0_12px_rgba(56,189,248,0.45)] transition-transform group-hover:scale-110 duration-300"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-white group-hover:text-sky-300 transition-colors leading-tight">
                CodeStorm
              </span>
              <span className="text-[10px] uppercase tracking-widest text-sky-400/80 font-mono font-semibold">
                Digital Agency
              </span>
            </div>
          </div>

          {/* Desktop Nav Pills with Sliding Active Indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1.5 backdrop-blur-md md:flex shadow-inner"
          >
            <ul ref={navListRef} className="relative flex items-center gap-0.5 text-sm font-medium text-neutral-300">
              {/* Sliding Lavender Pill Indicator */}
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-[#c4b5fd]/25 via-[#a78bfa]/30 to-[#d8b4fe]/25 border border-[#c4b5fd]/55 shadow-[0_0_20px_rgba(167,139,250,0.35)] opacity-0"
              />
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li
                    key={item.id}
                    ref={(el) => {
                      navItemRefs.current[item.id] = el;
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative z-10 cursor-pointer rounded-full px-4 py-1.5 transition-colors duration-200 active:scale-95 ${
                      isActive
                        ? "text-[#e9d5ff] font-semibold"
                        : "text-slate-300 hover:text-[#ddd6fe]"
                    }`}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.name}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Area: Status Badge & CTA */}
          <div className="hidden md:flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Available for Q2
            </div>

            <Button
              onClick={() => handleNavClick("contact")}
              size="sm"
              className="gap-1.5 shadow-lg shadow-sky-500/20"
            >
              <span>Start Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Menu Hamburger */}
          <button
            aria-label="Toggle Navigation Menu"
            aria-expanded={isMobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-neutral-300 transition-all hover:bg-white/10 hover:text-white md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop Overlay */}
      {isMobileMenuOpen && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Slide-in Drawer */}
      <div
        ref={menuRef}
        data-lenis-prevent="true"
        style={{ display: "none", opacity: 0 }}
        className="fixed top-0 right-0 z-[100] h-[100dvh] w-full max-w-[100vw] sm:w-[420px] border-l border-white/10 bg-[#060a12]/95 backdrop-blur-2xl md:hidden flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="flex h-20 items-center justify-between px-6 sm:px-8 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white/[0.06] border border-white/10 p-1 flex items-center justify-center overflow-hidden shadow-inner">
              <img src="/codestorm-logo.png" alt="CodeStorm Logo" className="h-full w-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white">CodeStorm</span>
              <span className="text-[10px] text-sky-400 font-mono">Digital Agency</span>
            </div>
          </div>
          <button
            aria-label="Close Navigation Menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Scrollable Links Container */}
        <div
          data-lenis-prevent="true"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 sm:px-8 py-6 sm:py-8 [webkit-overflow-scrolling:touch]"
        >
          <div className="min-h-full flex flex-col justify-between gap-8">
            <ul className="flex flex-col gap-4 text-xl sm:text-2xl font-bold tracking-tight text-white">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li
                    key={item.id}
                    aria-current={isActive ? "true" : undefined}
                    className={`mobile-nav-link group flex items-center justify-between cursor-pointer py-2.5 border-b transition-colors ${
                      isActive
                        ? "border-[#c4b5fd]/50 text-[#d8b4fe]"
                        : "border-white/[0.04] text-white hover:text-[#d8b4fe]"
                    }`}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <span className="flex items-center gap-3">
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#c4b5fd] shadow-[0_0_12px_rgba(196,181,253,0.95)] animate-pulse" />
                      )}
                      <span>{item.name}</span>
                    </span>
                    <ArrowUpRight
                      className={`h-5 w-5 transition-all text-[#c4b5fd] ${
                        isActive
                          ? "opacity-100 translate-x-0"
                          : "opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
                      }`}
                    />
                  </li>
                );
              })}
            </ul>

            <div className="mobile-nav-link flex flex-col gap-4 pt-4 shrink-0">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] text-xs text-neutral-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span>Accepting new projects worldwide</span>
              </div>
              <Button
                className="w-full text-base py-3.5"
                onClick={() => handleNavClick("contact")}
              >
                Start Project
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;