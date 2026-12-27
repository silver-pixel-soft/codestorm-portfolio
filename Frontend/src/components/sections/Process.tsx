import { useRef } from "react";
import { Compass, Palette, Terminal, Rocket, CheckCircle2, ArrowRight } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import { MagneticWrapper } from "../ui/MagneticWrapper";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useScrollToSection from "../../hooks/useScrollToSection";

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    number: "01",
    icon: <Compass className="w-6 h-6 text-cyan-400" />,
    spot: "rgba(34, 211, 238, 0.16)",
    title: "Discovery & Blueprint",
    description:
      "We dissect your product goals, define scalable architecture, analyze competitors, and map out bi-weekly sprint deliverables.",
    points: [
      "Requirements audit & feasibility",
      "System architecture diagram",
      "Defined milestone timeline",
    ],
  },
  {
    number: "02",
    icon: <Palette className="w-6 h-6 text-blue-400" />,
    spot: "rgba(59, 130, 246, 0.16)",
    title: "UI/UX & Prototyping",
    description:
      "Crafting modern, accessible, and high-converting user interfaces with pixel-perfect Figma design systems and clickable prototypes.",
    points: [
      "Design tokens & style guide",
      "Interactive prototype testing",
      "Micro-animations & brand identity",
    ],
  },
  {
    number: "03",
    icon: <Terminal className="w-6 h-6 text-indigo-400" />,
    spot: "rgba(99, 102, 241, 0.18)",
    title: "Agile Development & QA",
    description:
      "Clean, modular code written in modern frameworks with continuous testing, strict linting, and weekly staging previews.",
    points: [
      "Clean TypeScript codebase",
      "Automated unit & E2E tests",
      "Live staging demo previews",
    ],
  },
  {
    number: "04",
    icon: <Rocket className="w-6 h-6 text-violet-400" />,
    spot: "rgba(139, 92, 246, 0.16)",
    title: "Deployment & Scaling",
    description:
      "Zero-downtime deployment to global Edge networks with 95+ Lighthouse speed, complete source code handover, and ongoing support.",
    points: [
      "Edge CDN & Cloud configuration",
      "SEO & Performance hardening",
      "30-day warranty & maintenance",
    ],
  },
];

const Process = () => {
  const containerRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const railProgressRef = useRef<HTMLDivElement>(null);
  const scrollToSection = useScrollToSection();

  useGSAP(
    () => {
      if (railProgressRef.current) {
        gsap.set(railProgressRef.current, { scaleX: 0, transformOrigin: "left center" });
        gsap.to(railProgressRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 82%",
            end: "bottom 65%",
            scrub: 0.6,
          },
        });
      }

      if (gridRef.current) {
        gsap.from(gridRef.current.children, {
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 86%",
            once: true,
          },
          y: 38,
          opacity: 0,
          duration: 0.72,
          stagger: 0.11,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <section
      id="process"
      ref={containerRef}
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-20 mx-auto max-w-7xl relative overflow-hidden"
    >
      <SectionHeading
        subtitle="How We Work"
        title={
          <>
            Our Proven{" "}
            <span className="gradient-text-primary">4-Step Process</span>
          </>
        }
        description="A transparent, battle-tested methodology designed to bring products from raw concepts to market-dominating realities."
      />

      {/* Scroll-Scrubbed Progress Rail (Desktop) */}
      <div className="hidden lg:block relative h-[2px] w-full max-w-[82%] mx-auto mb-8 bg-white/[0.08] rounded-full overflow-hidden">
        <div
          ref={railProgressRef}
          className="h-full w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 shadow-[0_0_16px_rgba(34,211,238,0.8)]"
        />
      </div>

      <div ref={gridRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {steps.map((step, index) => (
          <SpotlightCard
            key={index}
            tilt
            maxTilt={4}
            spotColor={step.spot}
            className="group p-8 flex flex-col justify-between"
          >
            <div className="relative z-10">
              {/* Step Number & Icon */}
              <div className="flex items-center justify-between mb-6">
                <div className="h-12 w-12 rounded-2xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  {step.icon}
                </div>
                <span className="font-mono text-3xl font-black text-white/12 group-hover:text-cyan-400/50 transition-colors duration-300">
                  {step.number}
                </span>
              </div>

              <h4 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-200 transition-colors">
                {step.title}
              </h4>

              <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed mb-6">
                {step.description}
              </p>
            </div>

            {/* Checklist */}
            <div className="relative z-10 space-y-2 pt-4 border-t border-white/[0.08]">
              {step.points.map((pt, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* Magnetic CTA */}
      <div className="mt-14 text-center">
        <MagneticWrapper>
          <button
            onClick={() => scrollToSection("contact")}
            className="btn-shimmer inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold text-sm shadow-[0_0_28px_rgba(34,211,238,0.28)] hover:shadow-[0_0_40px_rgba(34,211,238,0.48)] transition-all hover:scale-105 active:scale-95 group border border-cyan-300/30"
          >
            <span>Kickstart Your Discovery Phase</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </MagneticWrapper>
      </div>
    </section>
  );
};

export default Process;
