import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export const CustomCursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const flashlightRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const cursor = cursorRef.current;
    const follower = followerRef.current;
    const flashlight = flashlightRef.current;

    if (!cursor || !follower || !flashlight) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Follower has a slight spring-like drag; flashlight trails even more softly
    const xToFollower = gsap.quickTo(follower, 'x', { duration: 0.35, ease: 'power3' });
    const yToFollower = gsap.quickTo(follower, 'y', { duration: 0.35, ease: 'power3' });
    const xToFlashlight = gsap.quickTo(flashlight, 'x', { duration: prefersReduced ? 0 : 0.45, ease: 'power2.out' });
    const yToFlashlight = gsap.quickTo(flashlight, 'y', { duration: prefersReduced ? 0 : 0.45, ease: 'power2.out' });

    // Start hidden until pointer enters window
    gsap.set([cursor, follower, flashlight], { autoAlpha: 0 });

    let isHovering = false;
    let isVisible = false;

    const mouseMove = (e: MouseEvent) => {
      if (!isVisible) {
        isVisible = true;
        gsap.set(flashlight, { x: e.clientX, y: e.clientY });
        gsap.to([cursor, follower, flashlight], { autoAlpha: 1, duration: 0.3 });
      }

      // Core cursor snaps instantly
      gsap.set(cursor, { x: e.clientX, y: e.clientY });

      // Aura follower & flashlight trail smoothly
      xToFollower(e.clientX);
      yToFollower(e.clientY);
      xToFlashlight(e.clientX);
      yToFlashlight(e.clientY);

      const target = e.target as HTMLElement;
      const isInteractive = target.closest('a, button, input, textarea, [role="button"], .group');

      if (isInteractive && !isHovering) {
        isHovering = true;
        gsap.to(cursor, { scale: 0.4, duration: 0.3, ease: 'back.out(1.7)' });
        gsap.to(follower, {
          scale: 2.6,
          backgroundColor: 'rgba(196, 181, 253, 0.14)',
          borderColor: 'rgba(196, 181, 253, 0.65)',
          duration: 0.3,
          ease: 'back.out(1.5)',
        });
        gsap.to(flashlight, {
          scale: 1.18,
          opacity: 1,
          duration: 0.4,
          ease: 'power2.out',
        });
      } else if (!isInteractive && isHovering) {
        isHovering = false;
        gsap.to(cursor, { scale: 1, duration: 0.3, ease: 'power2.out' });
        gsap.to(follower, {
          scale: 1,
          backgroundColor: 'transparent',
          borderColor: 'rgba(56, 189, 248, 0.45)',
          duration: 0.3,
          ease: 'power2.out',
        });
        gsap.to(flashlight, {
          scale: 1,
          opacity: 0.85,
          duration: 0.4,
          ease: 'power2.out',
        });
      }
    };

    const mouseLeave = () => {
      isVisible = false;
      gsap.to([cursor, follower, flashlight], { autoAlpha: 0, duration: 0.3 });
    };

    window.addEventListener('mousemove', mouseMove, { passive: true });
    document.addEventListener('mouseleave', mouseLeave);

    return () => {
      window.removeEventListener('mousemove', mouseMove);
      document.removeEventListener('mouseleave', mouseLeave);
    };
  });

  return (
    <>
      {/* Ambient Flashlight Beam */}
      <div
        ref={flashlightRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[480px] h-[480px] rounded-full pointer-events-none z-[45] -translate-x-1/2 -translate-y-1/2 hidden md:block mix-blend-screen will-change-transform opacity-0 invisible"
        style={{
          background:
            'radial-gradient(circle, rgba(196, 181, 253, 0.11) 0%, rgba(56, 189, 248, 0.065) 32%, rgba(99, 102, 241, 0.03) 55%, transparent 72%)',
        }}
      />
      {/* Precision Dot */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-2.5 h-2.5 bg-cyan-300 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 hidden md:block shadow-[0_0_14px_rgba(34,211,238,0.95)] mix-blend-screen opacity-0 invisible"
      />
      {/* Elastic Aura Follower */}
      <div
        ref={followerRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-10 h-10 border-[1.5px] border-sky-400/45 rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 hidden md:block shadow-[0_0_24px_rgba(34,211,238,0.28)] opacity-0 invisible"
      />
    </>
  );
};
