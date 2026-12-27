import React, { useRef } from "react";
import { cn } from "../../lib/utils";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotColor?: string;
  tilt?: boolean;
  maxTilt?: number;
}

/**
 * Interactive card with GPU-accelerated cursor-tracking radial spotlight,
 * glowing border reveal, and optional subtle 3D perspective tilt.
 * Updates CSS variables directly for zero React re-renders.
 */
export const SpotlightCard = React.forwardRef<HTMLDivElement, SpotlightCardProps>(
  (
    {
      children,
      className,
      spotColor = "rgba(34, 211, 238, 0.14)",
      tilt = false,
      maxTilt = 5,
      onMouseMove,
      onMouseLeave,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const innerRef = useRef<HTMLDivElement | null>(null);

    const setRef = (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const el = innerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty("--spot-x", `${x}px`);
        el.style.setProperty("--spot-y", `${y}px`);

        if (tilt && window.innerWidth >= 768) {
          const rx = ((y - rect.height / 2) / (rect.height / 2)) * -maxTilt;
          const ry = ((x - rect.width / 2) / (rect.width / 2)) * maxTilt;
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        }
      }
      onMouseMove?.(e);
    };

    const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
      const el = innerRef.current;
      if (el && tilt) {
        el.style.transform = "";
      }
      onMouseLeave?.(e);
    };

    return (
      <div
        ref={setRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ "--spot-color": spotColor, ...style } as React.CSSProperties}
        className={cn(
          "spotlight-card card-surface card-surface-hover rounded-3xl will-change-transform",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

SpotlightCard.displayName = "SpotlightCard";
