"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { TrendingUp } from "lucide-react";

type TrendingCareer = {
  id: number | string;
  title?: string;
  name?: string;
  description?: string;
  short_description?: string;
  hero_image?: string;
  students?: string;
};

const HERO_COLLAPSE_CONFIG = {
  desktop: {
    initialHeight: "85svh",
    minHeight: "38svh",
    collapseDistance: 0.65,
  },
  mobile: {
    initialHeight: "70svh",
    minHeight: "32svh",
    collapseDistance: 0.62,
  },
  maxBackgroundScale: 1.12,
  backgroundParallax: "-10%",
  titleFade: [0, 0.5],
  descriptionFade: [0.15, 0.7],
  titleTravel: "-40px",
};

const tags = ["Future Ready", "High Demand", "Remote Friendly"];

function HeroContent({
  career,
  titleOpacity,
  titleY,
  descriptionOpacity,
}: {
  career: TrendingCareer;
  titleOpacity?: MotionValue<number>;
  titleY?: MotionValue<string>;
  descriptionOpacity?: MotionValue<number>;
}) {
  return (
    <div className="flex flex-col items-start">
      <motion.div
        style={titleOpacity && titleY ? { opacity: titleOpacity, y: titleY } : undefined}
        className="max-w-[680px]"
      >
        <p className="mb-3 text-sm font-semibold text-fuchsia-400 md:mb-4 md:text-lg">Trending Career</p>
        <h1 className="text-[clamp(2.7rem,8vw,5.5rem)] font-black leading-[0.9] tracking-[-0.08em] text-white">
          {career.title || career.name}
        </h1>
      </motion.div>

      <motion.div
        style={descriptionOpacity ? { opacity: descriptionOpacity } : undefined}
        className="max-w-xl"
      >
        <p className="mt-5 text-sm leading-relaxed text-zinc-300 md:mt-7 md:text-[1.2rem]">
          {career.description || career.short_description || "Explore futuristic opportunities."}
        </p>
        <div className="mt-6 flex flex-wrap gap-2 md:mt-8 md:gap-4">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs text-white backdrop-blur-xl md:px-5 md:py-3 md:text-sm"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-3 text-sm text-fuchsia-400 md:mt-8 md:text-lg">
          <TrendingUp size={20} />
          <span>{career.students || "24.5K students interested"}</span>
        </div>
      </motion.div>

      <div className="mt-7 flex items-center gap-4 md:mt-10">
        <Link
          href={`/career/${career.id}`}
          className="rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-600 px-6 py-3 text-sm font-bold text-white transition-transform duration-300 hover:scale-105 md:px-10 md:py-4 md:text-lg"
        >
          Explore Career →
        </Link>
        <button
          type="button"
          aria-label="Save career"
          className="h-12 w-12 rounded-2xl border border-white/10 bg-white/10 text-xl backdrop-blur-xl transition-transform duration-300 hover:scale-105 hover:bg-white/20 md:h-16 md:w-16 md:text-2xl"
        >
          ♡
        </button>
      </div>
    </div>
  );
}

function PreviewStrip({
  careers,
  current,
  setCurrent,
}: {
  careers: TrendingCareer[];
  current: number;
  setCurrent: (index: number) => void;
}) {
  return (
    <div className="hero-thumbnail-carousel absolute bottom-5 left-5 right-5 z-30 flex items-center gap-2 overflow-x-auto pb-1 md:bottom-10 md:left-auto md:right-14 md:gap-4">
      {careers.map((item, index) => (
        <button
          type="button"
          key={item.id}
          onClick={() => setCurrent(index)}
          aria-label={`Show ${item.title || item.name || "career"}`}
          className={`relative h-12 shrink-0 overflow-hidden rounded-xl border transition-all duration-500 md:h-[68px] ${
            current === index
              ? "w-24 scale-105 border-2 border-white shadow-[0_0_30px_rgba(255,255,255,0.3)] md:h-[85px] md:w-[150px]"
              : "w-20 opacity-60 hover:opacity-100 md:w-[115px]"
          }`}
        >
          <img
            src={item.hero_image || "/images/default.jpg"}
            alt={item.title || item.name || "Career"}
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 bg-black/30" />
          <span className="absolute bottom-1 left-2 line-clamp-1 text-left text-[10px] font-semibold text-white md:bottom-2 md:text-xs">
            {item.title || item.name}
          </span>
        </button>
      ))}
    </div>
  );
}

export default function TrendingCareerCard({ careers }: { careers: TrendingCareer[] }) {
  const trendingCareers = careers?.slice(0, 5) || [];
  const [current, setCurrent] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [contentInteractive, setContentInteractive] = useState(true);
  const prefersReducedMotion = useReducedMotion();
  const collapseDistanceRef = useRef(1);
  const { scrollY } = useScroll();
  const rawProgress = useTransform(scrollY, (value) => {
    const distance = collapseDistanceRef.current;
    return Math.min(1, Math.max(0, value / distance));
  });
  const progress = useSpring(rawProgress, { stiffness: 180, damping: 32, mass: 0.35 });
  const heroHeight = useTransform(
    progress,
    [0, 1],
    [isMobile ? HERO_COLLAPSE_CONFIG.mobile.initialHeight : HERO_COLLAPSE_CONFIG.desktop.initialHeight,
      isMobile ? HERO_COLLAPSE_CONFIG.mobile.minHeight : HERO_COLLAPSE_CONFIG.desktop.minHeight],
  );
  const backgroundScale = useTransform(progress, [0, 1], [1, HERO_COLLAPSE_CONFIG.maxBackgroundScale]);
  const backgroundY = useTransform(progress, [0, 1], ["0%", HERO_COLLAPSE_CONFIG.backgroundParallax]);
  const titleOpacity = useTransform(progress, HERO_COLLAPSE_CONFIG.titleFade, [1, 0]);
  const titleY = useTransform(progress, [0, 0.5], ["0px", HERO_COLLAPSE_CONFIG.titleTravel]);
  const descriptionOpacity = useTransform(progress, HERO_COLLAPSE_CONFIG.descriptionFade, [1, 0.4]);
  const overlayOpacity = useTransform(progress, [0, 1], [0.28, 0.5]);

  useEffect(() => {
    const updateViewport = () => {
      const mobile = window.matchMedia("(max-width: 639px)").matches;
      setIsMobile(mobile);
      collapseDistanceRef.current =
        window.innerHeight *
        (mobile
          ? HERO_COLLAPSE_CONFIG.mobile.collapseDistance
          : HERO_COLLAPSE_CONFIG.desktop.collapseDistance);
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useMotionValueEvent(descriptionOpacity, "change", (value) => {
    const nextInteractive = value > 0.05;
    setContentInteractive((previous) => (previous === nextInteractive ? previous : nextInteractive));
  });

  useEffect(() => {
    if (trendingCareers.length === 0 || prefersReducedMotion) return;

    const interval = setInterval(() => {
      setCurrent((previous) => (previous === trendingCareers.length - 1 ? 0 : previous + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [prefersReducedMotion, trendingCareers.length]);

  if (trendingCareers.length === 0) return null;

  const career = trendingCareers[current];
  const reducedMotion = prefersReducedMotion === true;
  const spacerHeight = isMobile ? "h-[132svh]" : "h-[140svh]";
  const overlapMargin = isMobile ? "-mb-[62svh]" : "-mb-[55svh]";

  return (
    <section
      className={`relative z-10 w-full ${reducedMotion ? "py-4 md:py-8" : `${spacerHeight} ${overlapMargin}`}`}
      aria-label="Trending careers"
    >
      <div
        className={
          reducedMotion
            ? "relative h-[42svh] min-h-[360px]"
            : "sticky top-0 z-0 flex h-screen min-h-[560px] items-start"
        }
      >
        <motion.div
          className="relative w-full overflow-hidden bg-black"
          style={reducedMotion ? undefined : { height: heroHeight }}
        >
          <motion.img
            src={career.hero_image || "/images/trending-ai.jpg"}
            alt={career.title || career.name || "Career"}
            className="absolute inset-0 h-full w-full object-cover will-change-transform"
            style={reducedMotion ? undefined : { scale: backgroundScale, y: backgroundY }}
          />
          <motion.div className="absolute inset-0 bg-gradient-to-r from-black via-black/55 to-black/10" style={reducedMotion ? undefined : { opacity: overlayOpacity }} />
          <motion.div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" style={reducedMotion ? undefined : { opacity: overlayOpacity }} />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />

          <div
            className={`absolute inset-x-5 bottom-20 md:left-20 md:right-14 md:bottom-10 ${
              contentInteractive ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <HeroContent
              career={career}
              titleOpacity={reducedMotion ? undefined : titleOpacity}
              titleY={reducedMotion ? undefined : titleY}
              descriptionOpacity={reducedMotion ? undefined : descriptionOpacity}
            />
          </div>

          <PreviewStrip careers={trendingCareers} current={current} setCurrent={setCurrent} />
        </motion.div>
      </div>
    </section>
  );
}
