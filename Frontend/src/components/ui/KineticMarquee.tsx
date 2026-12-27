import React from "react";
import { Zap, Cpu, ShieldCheck, Layers, Sparkles, Globe, Terminal, Rocket } from "lucide-react";

const rowOne = [
  { label: "React 19", icon: <Layers className="w-3.5 h-3.5 text-cyan-400" /> },
  { label: "Next.js 15", icon: <Globe className="w-3.5 h-3.5 text-blue-400" /> },
  { label: "TypeScript", icon: <Terminal className="w-3.5 h-3.5 text-indigo-400" /> },
  { label: "GSAP 3 Motion", icon: <Sparkles className="w-3.5 h-3.5 text-cyan-300" /> },
  { label: "Lenis Smooth Scroll", icon: <Zap className="w-3.5 h-3.5 text-blue-300" /> },
  { label: "Tailwind CSS v4", icon: <Layers className="w-3.5 h-3.5 text-cyan-400" /> },
  { label: "Node.js & Express", icon: <Cpu className="w-3.5 h-3.5 text-indigo-300" /> },
  { label: "Python & FastAPI", icon: <Terminal className="w-3.5 h-3.5 text-emerald-400" /> },
];

const rowTwo = [
  { label: "AI & Autonomous Agents", icon: <Sparkles className="w-3.5 h-3.5 text-violet-400" /> },
  { label: "99+ Lighthouse Speed", icon: <Zap className="w-3.5 h-3.5 text-cyan-400" /> },
  { label: "Zero-Downtime Deploys", icon: <Rocket className="w-3.5 h-3.5 text-blue-400" /> },
  { label: "Enterprise Security", icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> },
  { label: "React Native & Flutter", icon: <Layers className="w-3.5 h-3.5 text-indigo-400" /> },
  { label: "MongoDB & PostgreSQL", icon: <Cpu className="w-3.5 h-3.5 text-cyan-300" /> },
  { label: "Three.js & Shaders", icon: <Sparkles className="w-3.5 h-3.5 text-violet-300" /> },
  { label: "100% IP Ownership", icon: <ShieldCheck className="w-3.5 h-3.5 text-blue-300" /> },
];

export const KineticMarquee: React.FC = () => {
  return (
    <div
      aria-label="Technologies and Capabilities"
      className="marquee-wrapper relative w-full py-10 overflow-hidden select-none"
      style={{
        maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
      }}
    >
      {/* Top beam */}
      <div className="section-beam mb-7" />

      {/* Row 1: left */}
      <div className="animate-marquee-left gap-4 mb-3.5">
        {[...rowOne, ...rowOne].map((item, idx) => (
          <div
            key={`r1-${idx}`}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-cyan-400/40 hover:bg-cyan-500/10 transition-colors backdrop-blur-md whitespace-nowrap"
          >
            {item.icon}
            <span className="text-xs sm:text-sm font-semibold text-slate-200 tracking-wide">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Row 2: right */}
      <div className="animate-marquee-right gap-4">
        {[...rowTwo, ...rowTwo].map((item, idx) => (
          <div
            key={`r2-${idx}`}
            className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/[0.025] border border-white/[0.07] hover:border-indigo-400/40 hover:bg-indigo-500/10 transition-colors backdrop-blur-md whitespace-nowrap"
          >
            {item.icon}
            <span className="text-xs sm:text-sm font-medium text-slate-300 font-mono">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom beam */}
      <div className="section-beam mt-7" />
    </div>
  );
};
