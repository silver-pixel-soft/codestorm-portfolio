import React, { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.6,
  className = "",
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(
    decimals > 0 ? value.toFixed(decimals) : String(Math.round(value))
  );

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;
    const obj = { val: 0 };

    gsap.to(obj, {
      val: value,
      duration,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 92%",
        once: true,
      },
      onUpdate: () => {
        setDisplay(
          decimals > 0 ? obj.val.toFixed(decimals) : String(Math.round(obj.val))
        );
      },
    });
  }, [value, decimals, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};
