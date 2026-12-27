import { useRef } from "react";
import { Laptop, Code2, Paintbrush, Smartphone, Check, ArrowRight, Sparkles } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";
import { SpotlightCard } from "../ui/SpotlightCard";
import { MagneticWrapper } from "../ui/MagneticWrapper";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import useScrollToSection from "../../hooks/useScrollToSection";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    icon: <Laptop className="h-6 w-6 text-cyan-400" />,
    badge: "Most Popular",
    badgeColor: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
    spot: "rgba(34, 211, 238, 0.16)",
    title: "Web App Development",
    description:
      "Lightning-fast, search-engine optimized web applications engineered with React 19, Next.js, and TypeScript.",
    tags: ["React 19", "Next.js", "TypeScript", "Tailwind CSS"],
    deliverables: [
      "Custom responsive design (Mobile + Desktop)",
      "Lighthouse 95+ speed & SEO architecture",
      "API integrations & Database modeling",
      "Free 30-day post-launch support",
    ],
    price: "INR 9,999",
  },
  {
    icon: <Smartphone className="h-6 w-6 text-blue-400" />,
    badge: "High Demand",
    badgeColor: "bg-blue-500/15 text-blue-300 border-blue-400/30",
    spot: "rgba(59, 130, 246, 0.16)",
    title: "Mobile App Development",
    description:
      "Intuitive iOS and Android applications built with React Native and Flutter with native performance.",
    tags: ["React Native", "Flutter", "iOS", "Android"],
    deliverables: [
      "Cross-platform iOS & Android build",
      "Push notifications & offline caching",
      "App Store & Google Play submission assistance",
      "Biometric login & Secure data storage",
    ],
    price: "INR 12,999",
  },
  {
    icon: <Code2 className="h-6 w-6 text-indigo-400" />,
    badge: "Enterprise",
    badgeColor: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
    spot: "rgba(99, 102, 241, 0.18)",
    title: "Custom Software & AI",
    description:
      "Tailored enterprise SaaS solutions, AI agent workflows, and automated microservices that scale.",
    tags: ["Python", "FastAPI", "OpenAI / Gemini", "PostgreSQL"],
    deliverables: [
      "Custom architecture & database schemas",
      "AI chatbots & automated workflow pipelines",
      "Role-based access control (RBAC)",
      "Comprehensive API documentation",
    ],
    price: "INR 19,999",
  },
  {
    icon: <Paintbrush className="h-6 w-6 text-violet-400" />,
    badge: "Design First",
    badgeColor: "bg-violet-500/15 text-violet-300 border-violet-400/30",
    spot: "rgba(139, 92, 246, 0.16)",
    title: "UI/UX & Product Design",
    description:
      "Engaging user experiences, scalable Figma design systems, and hyper-realistic interactive prototypes.",
    tags: ["Figma", "Design Systems", "Wireframing", "User Testing"],
    deliverables: [
      "Complete Figma design tokens & components",
      "Interactive clickable high-fidelity prototype",
      "User journey maps & wireframes",
      "Developer handoff ready with specs",
    ],
    price: "INR 5,999",
  },
];

const Service = () => {
  const containerRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const scrollToSection = useScrollToSection();

  useGSAP(
    () => {
      if (gridRef.current) {
        gsap.from(gridRef.current.children, {
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 88%",
            once: true,
          },
          y: 40,
          scale: 0.95,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (bannerRef.current) {
        gsap.from(bannerRef.current, {
          scrollTrigger: {
            trigger: bannerRef.current,
            start: "top 92%",
            once: true,
          },
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <section
      id="service"
      ref={containerRef}
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-20 mx-auto max-w-7xl relative overflow-hidden"
    >
      <SectionHeading
        subtitle="Services & Capabilities"
        title={
          <>
            Engineered for{" "}
            <span className="gradient-text-primary">Exponential Growth</span>
          </>
        }
        description="From rapid MVPs to mission-critical enterprise systems, our dedicated teams cover every step of your product lifecycle."
      />

      <div ref={gridRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {services.map((service, index) => (
          <SpotlightCard
            key={index}
            tilt
            maxTilt={4.5}
            spotColor={service.spot}
            className="group flex flex-col p-7"
          >
            {/* Top Row */}
            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="h-12 w-12 rounded-2xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                {service.icon}
              </div>
              <span
                className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full border ${service.badgeColor}`}
              >
                {service.badge}
              </span>
            </div>

            {/* Title & Description */}
            <h4 className="text-xl font-bold text-white mb-2 relative z-10 group-hover:text-cyan-200 transition-colors">
              {service.title}
            </h4>
            <p className="text-slate-300/90 text-xs sm:text-sm leading-relaxed mb-5 relative z-10">
              {service.description}
            </p>

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-1.5 mb-6 relative z-10">
              {service.tags.map((tag, tIdx) => (
                <span
                  key={tIdx}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] text-slate-300 font-mono border border-white/[0.07]"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Deliverables */}
            <div className="space-y-2.5 mb-8 flex-grow relative z-10">
              <p className="text-[10px] font-mono font-semibold uppercase tracking-widest text-slate-400">
                What's included:
              </p>
              {service.deliverables.map((item, dIdx) => (
                <div
                  key={dIdx}
                  className="flex items-start gap-2 text-xs text-slate-200 leading-snug"
                >
                  <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="h-[1px] w-full bg-white/[0.08] mb-5 relative z-10" />

            {/* Pricing & CTA */}
            <div className="flex items-center justify-between mt-auto relative z-10">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">
                  Starting from
                </span>
                <span className="text-lg font-black text-white">{service.price}</span>
              </div>

              <button
                onClick={() => scrollToSection("contact")}
                className="btn-shimmer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-gradient-to-r hover:from-cyan-500 hover:to-blue-600 text-white text-xs font-semibold transition-all duration-300 hover:scale-105 active:scale-95 group/btn border border-white/[0.1] hover:border-cyan-300/40"
              >
                <span>Inquire</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
              </button>
            </div>
          </SpotlightCard>
        ))}
      </div>

      {/* Custom Requirement Banner */}
      <div
        ref={bannerRef}
        className="mt-12 rounded-3xl border border-cyan-400/25 bg-gradient-to-r from-cyan-500/10 via-blue-500/8 to-indigo-500/10 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 backdrop-blur-xl"
      >
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="h-12 w-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0 hidden sm:flex">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <h5 className="text-base font-bold text-white">
              Have a unique or multi-platform requirement?
            </h5>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              We design custom enterprise engagements, dedicated developer pods, and revenue-share models.
            </p>
          </div>
        </div>

        <MagneticWrapper className="w-full sm:w-auto shrink-0">
          <button
            onClick={() => scrollToSection("contact")}
            className="btn-shimmer w-full sm:w-auto px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-sm font-semibold transition-all hover:shadow-[0_0_28px_rgba(34,211,238,0.4)] hover:scale-105 active:scale-95 text-center border border-cyan-300/30"
          >
            Book Custom Consultation
          </button>
        </MagneticWrapper>
      </div>
    </section>
  );
};

export default Service;
