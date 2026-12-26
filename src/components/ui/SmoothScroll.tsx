"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { cancelFrame, frame } from "framer-motion";

export default function SmoothScroll({
  respectReducedMotion = false,
  syncWithMotionFrame = false,
}: {
  respectReducedMotion?: boolean;
  syncWithMotionFrame?: boolean;
}) {

  useEffect(() => {
    if (
      respectReducedMotion &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const lenis = new Lenis(syncWithMotionFrame
      ? {
          autoRaf: false,
          anchors: { offset: -64 },
          lerp: 0.08,
          smoothWheel: true,
          stopInertiaOnNavigate: true,
        }
      : {
          duration: 1.2,
          smoothWheel: true,
        });

    if (syncWithMotionFrame) {
      const update = (data: { timestamp: number }) => {
        lenis.raf(data.timestamp);
      };
      frame.update(update, true);
      return () => {
        cancelFrame(update);
        lenis.destroy();
      };
    }

    let animationFrameId = 0;

    function raf(time: number) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }

    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
    };

  }, [respectReducedMotion, syncWithMotionFrame]);

  return null;
}