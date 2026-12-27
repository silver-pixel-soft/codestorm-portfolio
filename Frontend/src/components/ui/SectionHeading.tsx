import React, { useRef } from "react";
import { cn } from "../../lib/utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

interface SectionHeadingProps {
  subtitle?: string;
  title: React.ReactNode;
  description?: string;
  className?: string;
  align?: "left" | "center" | "right";
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  subtitle,
  title,
  description,
  className,
  align = "center",
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = wrapRef.current;
      if (!el) return;
      const items = el.querySelectorAll("[data-heading-reveal]");
      if (items.length === 0) return;

      gsap.from(items, {
        y: 26,
        opacity: 0,
        filter: "blur(6px)",
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "filter,transform",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      });
    },
    { scope: wrapRef }
  );

  return (
    <div
      ref={wrapRef}
      className={cn(
        "mb-16",
        align === "center" ? "text-center mx-auto" : "text-left",
        align === "right" ? "text-right ml-auto" : "",
        className
      )}
    >
      {subtitle && (
        <div
          data-heading-reveal
          className={cn(
            "inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-semibold text-cyan-300 uppercase tracking-[0.18em] mb-5 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.12)]",
            align === "center" ? "mx-auto" : ""
          )}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-400" />
          </span>
          <span>{subtitle}</span>
        </div>
      )}

      <h2
        data-heading-reveal
        className={cn(
          "text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.12] mb-5",
          align === "center" ? "max-w-3xl mx-auto" : "max-w-2xl"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          data-heading-reveal
          className={cn(
            "text-base sm:text-lg text-slate-300/90 leading-relaxed font-normal",
            align === "center" ? "max-w-2xl mx-auto" : "max-w-xl"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
};
