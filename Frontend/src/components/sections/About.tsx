import { useRef } from "react";
import {
  CheckCircle2,
  Layers,
  Code2,
  Smartphone,
  Cpu,
  Gamepad2,
  Rocket,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import { AnimatedCounter } from "../ui/AnimatedCounter";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const techStacks = [
  {
    category: "Web & Frontend",
    icon: <Layers className="w-4 h-4 text-cyan-400" />,
    items: ["React 19", "Next.js 15", "TypeScript", "Tailwind CSS", "Three.js"],
  },
  {
    category: "Mobile Apps",
    icon: <Smartphone className="w-4 h-4 text-blue-400" />,
    items: ["React Native", "Flutter", "iOS & Android", "Expo"],
  },
  {
    category: "Backend & AI",
    icon: <Cpu className="w-4 h-4 text-indigo-400" />,
    items: ["Python", "Node.js", "FastAPI", "Gemini & OpenAI", "PostgreSQL"],
  },
  {
    category: "Gaming & 3D",
    icon: <Gamepad2 className="w-4 h-4 text-violet-400" />,
    items: ["Unreal Engine 5", "C++", "Shaders", "Interactive 3D"],
  },
];

const coreValues = [
  {
    icon: <Rocket className="w-5 h-5 text-cyan-400" />,
    spot: "rgba(34, 211, 238, 0.16)",
    title: "High-Velocity Sprints",
    desc: "Rapid agile delivery with bi-weekly testable builds so you get to market months ahead.",
  },
  {
    icon: <Sparkles className="w-5 h-5 text-blue-400" />,
    spot: "rgba(59, 130, 246, 0.16)",
    title: "Obsession with Detail",
    desc: "From 60fps micro-animations to typographic rhythm, we obsess over every single pixel.",
  },
  {
    icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
    spot: "rgba(52, 211, 153, 0.14)",
    title: "Battle-Tested Scale",
    desc: "Robust cloud architecture designed to handle peak loads without breaking a sweat.",
  },
  {
    icon: <Users className="w-5 h-5 text-indigo-400" />,
    spot: "rgba(99, 102, 241, 0.18)",
    title: "True Co-Founders",
    desc: "We don't just execute tickets; we challenge assumptions and co-create high-ROI products.",
  },
];

const About = () => {
  const containerRef = useRef<HTMLElement>(null);
  const bentoRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(bentoRef.current?.children || [], {
        scrollTrigger: {
          trigger: bentoRef.current,
          start: "top 88%",
          once: true,
        },
        y: 36,
        scale: 0.96,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      id="about"
      ref={containerRef}
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-20 mx-auto max-w-7xl relative overflow-hidden"
    >
      <SectionHeading
        subtitle="Who We Are"
        title={
          <>
            Engineering Meets{" "}
            <span className="gradient-text-primary">Artistry</span>
          </>
        }
        description="CodeStorm is a premier technology and digital design collective. We turn ambitious visions into high-performing, revenue-generating software."
      />

      {/* Interactive Bento Grid */}
      <div ref={bentoRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Studio Vision */}
        <SpotlightCard
          tilt
          maxTilt={2.5}
          spotColor="rgba(34, 211, 238, 0.14)"
          className="lg:col-span-2 p-8 sm:p-10 group"
        >
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-cyan-500/18 transition-colors duration-500" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-semibold text-cyan-300 mb-6">
              <Code2 className="w-3.5 h-3.5" />
              Our Vision
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4 leading-snug">
              Bridging the gap between cutting-edge technology and breathtaking human experiences.
            </h3>

            <p className="text-slate-300/90 leading-relaxed text-sm sm:text-base mb-8 max-w-2xl">
              Founded with a passion for software craftsmanship, CodeStorm provides full-cycle
              engineering from product roadmap to cloud infrastructure. We eliminate clunky
              software and deliver frictionless platforms users love to use every day.
            </p>

            {/* Animated Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/[0.08]">
              <div>
                <div className="text-3xl font-black text-white">
                  <AnimatedCounter value={5} suffix="+" />
                </div>
                <div className="text-xs text-slate-400 mt-1 font-medium">Years in Business</div>
              </div>
              <div>
                <div className="text-3xl font-black text-cyan-400">
                  <AnimatedCounter value={50} suffix="+" />
                </div>
                <div className="text-xs text-slate-400 mt-1 font-medium">Products Shipped</div>
              </div>
              <div>
                <div className="text-3xl font-black text-blue-400">
                  <AnimatedCounter value={99} suffix="%" />
                </div>
                <div className="text-xs text-slate-400 mt-1 font-medium">Client Retention</div>
              </div>
              <div>
                <div className="text-3xl font-black text-indigo-400">24/7</div>
                <div className="text-xs text-slate-400 mt-1 font-medium">SLA Support</div>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Card 2: Tech Stack */}
        <SpotlightCard
          tilt
          maxTilt={3}
          spotColor="rgba(99, 102, 241, 0.16)"
          className="p-8 group flex flex-col justify-between"
        >
          <div className="absolute top-0 right-0 w-60 h-60 bg-indigo-500/12 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/12 border border-indigo-400/25 text-xs font-semibold text-indigo-300 mb-6">
              <Cpu className="w-3.5 h-3.5" />
              Technology Stack
            </div>

            <h4 className="text-xl font-bold text-white mb-2">Modern & Future-Proof</h4>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              We leverage modern enterprise frameworks ensuring maximum speed, SEO visibility, and security.
            </p>

            <div className="space-y-3.5">
              {techStacks.map((stack, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-cyan-400/25 transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-200 mb-2">
                    {stack.icon}
                    <span>{stack.category}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stack.items.map((item, itemIdx) => (
                      <span
                        key={itemIdx}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-300 font-mono border border-white/[0.06]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>

        {/* Cards 3-6: Core Pillars */}
        {coreValues.map((val, index) => (
          <SpotlightCard
            key={index}
            tilt
            maxTilt={4}
            spotColor={val.spot}
            className="p-8 group"
          >
            <div className="relative z-10">
              <div className="h-12 w-12 rounded-2xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                {val.icon}
              </div>
              <h4 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                {val.title}
              </h4>
              <p className="text-sm text-slate-300/90 leading-relaxed">{val.desc}</p>
            </div>
          </SpotlightCard>
        ))}

        {/* Card 7: Quality Guarantee Banner */}
        <SpotlightCard
          spotColor="rgba(34, 211, 238, 0.16)"
          className="lg:col-span-2 border-cyan-500/25 bg-gradient-to-r from-cyan-500/10 via-blue-500/8 to-indigo-500/10 p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="relative z-10 space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-cyan-300 font-semibold text-sm">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
              <span>Full Code Ownership & Documentation</span>
            </div>
            <p className="text-sm text-slate-300 max-w-md">
              Every line of code belongs 100% to you. Clean commits, automated tests, Docker
              containers, and complete architectural documentation included.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 shrink-0">
            <span className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-200 text-xs font-mono font-semibold uppercase tracking-wider">
              Zero Vendor Lock-in
            </span>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};

export default About;
