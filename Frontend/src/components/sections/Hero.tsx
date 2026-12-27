import { useRef, useState, useEffect } from "react";
import { ArrowRight, Play, ShieldCheck, Zap, Cpu, Sparkles } from "lucide-react";
import { Button } from "../ui/Button";
import { MagneticWrapper } from "../ui/MagneticWrapper";
import { AnimatedCounter } from "../ui/AnimatedCounter";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useScrollToSection from "../../hooks/useScrollToSection";

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const floatCard1Ref = useRef<HTMLDivElement>(null);
  const floatCard2Ref = useRef<HTMLDivElement>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<"app" | "metrics">("app");
  const [uptimeCount, setUptimeCount] = useState(99.98);
  const scrollToSection = useScrollToSection();

  useEffect(() => {
    const interval = setInterval(() => {
      setUptimeCount((prev) => {
        const delta = (Math.random() - 0.5) * 0.02;
        return Number(Math.min(99.99, Math.max(99.95, prev + delta)).toFixed(2));
      });
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(textRef.current?.children || [], {
        y: 38,
        opacity: 0,
        filter: "blur(6px)",
        duration: 0.85,
        stagger: 0.1,
        clearProps: "filter",
      });

      tl.from(
        visualRef.current,
        {
          scale: 0.9,
          y: 36,
          rotateY: -6,
          opacity: 0,
          duration: 1.05,
          ease: "power3.out",
          clearProps: "rotateY",
        },
        "-=0.65"
      );

      // Gentle perpetual hover drift on floating badges
      if (floatCard1Ref.current) {
        gsap.to(floatCard1Ref.current, {
          y: -12,
          duration: 3.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (floatCard2Ref.current) {
        gsap.to(floatCard2Ref.current, {
          y: 12,
          duration: 3.7,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 0.45,
        });
      }

      // Scroll-scrubbed parallax depth for cinematic motion
      if (orb1Ref.current) {
        gsap.to(orb1Ref.current, {
          y: 120,
          scale: 1.15,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }
      if (orb2Ref.current) {
        gsap.to(orb2Ref.current, {
          y: -90,
          x: 40,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        });
      }
      if (visualRef.current) {
        gsap.to(visualRef.current, {
          y: -36,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.7,
          },
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative flex min-h-[94vh] w-full flex-col justify-center px-4 sm:px-6 lg:px-20 mx-auto max-w-7xl overflow-hidden pt-28 pb-20"
    >
      {/* Background Cyber Grid with Radial Mask */}
      <div
        className="absolute inset-0 bg-grid-cyber pointer-events-none opacity-75"
        style={{
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 78%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,1) 18%, rgba(0,0,0,0) 78%)",
        }}
      />

      {/* Parallax Atmospheric Orbs (CodeStorm Cyan → Cobalt → Indigo) */}
      <div
        ref={orb1Ref}
        className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[360px] md:w-[640px] h-[360px] md:h-[640px] bg-gradient-to-tr from-cyan-500/25 via-blue-600/20 to-transparent rounded-full blur-[130px] pointer-events-none -z-10 animate-glow-breathe"
      />
      <div
        ref={orb2Ref}
        className="absolute top-1/4 right-1/5 w-[320px] md:w-[560px] h-[320px] md:h-[560px] bg-gradient-to-bl from-indigo-600/25 via-violet-500/18 to-transparent rounded-full blur-[120px] pointer-events-none -z-10 animate-float-slow"
      />

      <div className="relative z-10 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center pt-8">
        {/* Left Column: Hero Copy */}
        <div
          ref={textRef}
          className="lg:col-span-7 flex flex-col gap-6 items-center text-center lg:items-start lg:text-left"
        >
          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-400/30 backdrop-blur-xl shadow-[0_0_24px_rgba(34,211,238,0.16)] transition-transform hover:scale-105">
            <img
              src="/codestorm-logo.png"
              alt="CodeStorm Logo"
              className="h-4.5 w-4.5 object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.75)]"
            />
            <span className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] text-cyan-200 uppercase">
              Next-Gen Digital Studio
            </span>
            <span className="text-white/30">•</span>
            <span className="text-[11px] sm:text-xs text-slate-300 font-mono">
              Est. 2021
            </span>
          </div>

          {/* Headline with Animated Shimmer */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[4.4rem] font-black tracking-tight text-white leading-[1.06]">
            Next-Gen Software <br className="hidden sm:inline" />
            <span className="gradient-text-shimmer">Engineered to Scale.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-300/90 max-w-xl leading-relaxed font-normal">
            CodeStorm partners with visionary founders and global enterprises to craft
            lightning-fast web platforms, AI-powered systems, and fluid interactive
            experiences built to dominate.
          </p>

          {/* Magnetic CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 w-full sm:w-auto">
            <MagneticWrapper className="w-full sm:w-auto">
              <Button
                onClick={() => scrollToSection("service")}
                size="lg"
                className="w-full sm:w-auto gap-2 text-base group"
              >
                <span>Explore Services</span>
                <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" />
              </Button>
            </MagneticWrapper>

            <MagneticWrapper strength={0.2} className="w-full sm:w-auto">
              <Button
                onClick={() => scrollToSection("work")}
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto gap-2 text-base group"
              >
                <Play className="h-4 w-4 fill-cyan-400 text-cyan-400 transition-transform group-hover:scale-110" />
                <span>View Portfolio</span>
              </Button>
            </MagneticWrapper>
          </div>

          {/* Animated KPI Strip */}
          <div className="grid grid-cols-3 gap-6 pt-7 border-t border-white/10 w-full max-w-lg">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                <AnimatedCounter value={50} suffix="+" />
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Projects Shipped</p>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-cyan-400">
                <AnimatedCounter value={99.8} decimals={1} suffix="%" />
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Uptime SLA</p>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-indigo-400">
                <AnimatedCounter value={4.9} decimals={1} suffix="★" />
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Client Rating</p>
            </div>
          </div>
        </div>

        {/* Right Column: Electric-Bordered Interactive Code Console */}
        <div
          ref={visualRef}
          className="lg:col-span-5 relative w-full max-w-lg mx-auto lg:max-w-none will-change-transform"
        >
          {/* Ambient Glow */}
          <div className="absolute -inset-2 bg-gradient-to-tr from-cyan-500/25 via-blue-600/20 to-indigo-600/25 rounded-3xl blur-2xl -z-10 animate-glow-breathe" />

          {/* Main IDE Window with Animated Conic Electric Border */}
          <div className="electric-border relative rounded-2xl bg-[#070c18]/92 backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden">
            {/* Subtle Scanline Sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-400/[0.06] to-transparent animate-scanline z-10"
            />

            {/* Top Bar */}
            <div className="relative z-10 flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-black/40">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56] inline-block shadow-sm" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e] inline-block shadow-sm" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f] inline-block shadow-sm" />
                <span className="ml-3 text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                  <img
                    src="/codestorm-logo.png"
                    alt="CodeStorm"
                    className="w-4 h-4 object-contain drop-shadow-[0_0_6px_rgba(34,211,238,0.65)]"
                  />
                  CodeStorm.tsx
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-white/[0.06] p-0.5 text-[11px] font-mono">
                <button
                  onClick={() => setActiveCodeTab("app")}
                  className={`px-2.5 py-0.5 rounded transition-all ${
                    activeCodeTab === "app"
                      ? "bg-cyan-500/25 text-cyan-200 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Code
                </button>
                <button
                  onClick={() => setActiveCodeTab("metrics")}
                  className={`px-2.5 py-0.5 rounded transition-all ${
                    activeCodeTab === "metrics"
                      ? "bg-cyan-500/25 text-cyan-200 font-semibold shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Metrics
                </button>
              </div>
            </div>

            {/* Code / Metrics Body */}
            <div className="relative z-10 p-4 sm:p-5 font-mono text-[11px] sm:text-[13px] leading-relaxed select-none min-h-[265px] overflow-x-auto">
              {activeCodeTab === "app" ? (
                <div className="space-y-1.5">
                  <div className="text-slate-500">// CodeStorm Digital Pipeline</div>
                  <div className="text-indigo-300">
                    <span className="text-cyan-400">import</span> {"{ createMasterpiece }"}{" "}
                    <span className="text-cyan-400">from</span>{" "}
                    <span className="text-emerald-300">'@codestorm/core'</span>;
                  </div>
                  <div className="h-2" />
                  <div>
                    <span className="text-cyan-400">export const</span>{" "}
                    <span className="text-blue-300">studioConfig</span> = {"{"}
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">stack:</span> [
                    <span className="text-emerald-300">'React 19'</span>,{" "}
                    <span className="text-emerald-300">'Next.js'</span>,{" "}
                    <span className="text-emerald-300">'Python'</span>,{" "}
                    <span className="text-emerald-300">'AI'</span>],
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">speedIndex:</span>{" "}
                    <span className="text-cyan-300">0.24</span>,{" "}
                    <span className="text-slate-500">// blazing fast</span>
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">securityGrade:</span>{" "}
                    <span className="text-emerald-300">'A+ Enterprise'</span>,
                  </div>
                  <div className="pl-4">
                    <span className="text-slate-400">deliverable:</span>{" "}
                    <span className="text-indigo-300">() =&gt;</span> createMasterpiece(),
                  </div>
                  <div>{"};"}</div>
                  <div className="pt-3 text-emerald-400 flex items-center gap-2 text-[11px]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span>Build compiled in 142ms • Zero errors</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-2">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-slate-300 flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-cyan-400" /> System Uptime
                    </span>
                    <span className="text-emerald-400 font-bold">{uptimeCount}%</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-slate-300 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" /> Avg. Latency
                    </span>
                    <span className="text-white font-bold">18ms (Edge CDN)</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
                    <span className="text-slate-300 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-indigo-400" /> Code Audit
                    </span>
                    <span className="text-emerald-300 font-bold">100% Passed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400" /> Lighthouse Score
                    </span>
                    <span className="text-cyan-300 font-bold">99 / 100</span>
                  </div>
                </div>
              )}
            </div>

            {/* Status Bar */}
            <div className="relative z-10 flex items-center justify-between px-4 py-2 bg-black/30 border-t border-white/[0.07] text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Ready for Deployment
              </span>
              <span>UTF-8 • TypeScript</span>
            </div>
          </div>

          {/* Floating Badge 1 */}
          <div
            ref={floatCard1Ref}
            className="absolute -top-6 -right-4 sm:-right-6 bg-[#0a1224]/95 border border-cyan-400/35 p-3.5 rounded-2xl shadow-[0_12px_36px_rgba(34,211,238,0.18)] backdrop-blur-xl hidden sm:flex items-center gap-3 z-20"
          >
            <div className="h-10 w-10 rounded-xl bg-cyan-500/20 border border-cyan-400/35 flex items-center justify-center text-cyan-300">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Performance</div>
              <div className="text-sm font-bold text-white flex items-center gap-1">
                10x Speed <span className="text-cyan-400 text-xs font-medium">Boost</span>
              </div>
            </div>
          </div>

          {/* Floating Badge 2 */}
          <div
            ref={floatCard2Ref}
            className="absolute -bottom-6 -left-4 sm:-left-6 bg-[#0a1224]/95 border border-indigo-400/35 p-3.5 rounded-2xl shadow-[0_12px_36px_rgba(99,102,241,0.22)] backdrop-blur-xl hidden sm:flex items-center gap-3 z-20"
          >
            <div className="h-10 w-10 rounded-xl bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center text-indigo-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Architecture</div>
              <div className="text-sm font-bold text-white">Zero Vulnerabilities</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
