"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import type { ExploreCareer } from "@/components/explore/types";

type Props = {
  careers: ExploreCareer[];
};

export default function ExploreHeroBillboard({ careers }: Props) {
  const featured = careers.slice(0, 6);
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pastVideoThreshold = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [unmutedCareerId, setUnmutedCareerId] = useState<string | number | null>(null);
  const [videoFailedCareerId, setVideoFailedCareerId] = useState<string | number | null>(null);
  const [paused, setPaused] = useState(false);
  const [bookmarkedCareerId, setBookmarkedCareerId] = useState<string | number | null>(null);
  const [isMobile, setIsMobile] = useState(true);
  const [heroH, setHeroH] = useState(760);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const dimOpacity = useTransform(scrollY, [0, heroH * 0.62], [0, 1]);
  const mediaScale = useTransform(scrollY, [0, heroH], [1, 1.05]);
  const mediaY = useTransform(scrollY, [0, heroH], [0, -32]);
  const career = featured[activeIndex];
  const muted = unmutedCareerId !== career?.id;
  const videoFailed = videoFailedCareerId === career?.id;
  const bookmarked = bookmarkedCareerId === career?.id;
  const hasVideo = Boolean(career?.hero_video && !videoFailed && !isMobile && !reducedMotion);

  useEffect(() => {
    const element = heroMediaRef.current;
    if (!element) return;
    const measure = () => setHeroH(element.getBoundingClientRect().height || 760);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateMobile = () => setIsMobile(window.matchMedia("(max-width: 767px)").matches);
    const frame = window.requestAnimationFrame(updateMobile);
    window.addEventListener("resize", updateMobile, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateMobile);
    };
  }, []);

  const syncVideoVisibility = useCallback((value: number) => {
    const nextPaused = value >= heroH * 0.9;
    if (pastVideoThreshold.current === nextPaused) return;
    pastVideoThreshold.current = nextPaused;
    setScrolledPastHero(nextPaused);
    const video = videoRef.current;
    if (!video) return;
    if (nextPaused) video.pause();
    else if (!paused && !document.hidden) void video.play().catch(() => {});
  }, [heroH, paused]);

  useMotionValueEvent(scrollY, "change", syncVideoVisibility);

  useEffect(() => {
    const onVisibilityChange = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!hasVideo || paused || scrolledPastHero) return;
    void videoRef.current?.play().catch(() => {});
  }, [activeIndex, hasVideo, muted, paused, scrolledPastHero]);

  useEffect(() => {
    if (featured.length < 2 || paused || scrolledPastHero || reducedMotion) return;
    const timeout = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % featured.length);
    }, 7000);
    return () => window.clearTimeout(timeout);
  }, [activeIndex, featured.length, paused, reducedMotion, scrolledPastHero]);

  if (!career) return null;

  const metadata = [career.difficulty, career.demand, career.salary].filter(Boolean);
  const tags = [career.category, career.future_scope, career.demand].filter(Boolean);
  const mediaStyle = reducedMotion ? undefined : { y: mediaY, scale: mediaScale };
  return (
    <>
      <div
        ref={heroMediaRef}
        className="explore-hero-stage sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden bg-black"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${career.id}-${hasVideo ? "video" : "image"}`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.55 }}
            className="absolute inset-0 transform-gpu [backface-visibility:hidden] will-change-transform"
            style={mediaStyle}
          >
            {hasVideo ? (
              <video
                ref={videoRef}
                src={career.hero_video ?? undefined}
                poster={career.hero_image ?? undefined}
                muted={muted}
                loop
                playsInline
                autoPlay
                onError={() => setVideoFailedCareerId(career.id)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <img
                src={career.hero_image || "/images/roadmap.png"}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </motion.div>
        </AnimatePresence>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 via-45% to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black via-black/65 to-transparent" />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black will-change-[opacity]"
          style={{ opacity: dimOpacity }}
        />
      </div>

      <div
        className="relative z-10 flex min-h-[60svh] flex-col justify-end px-6 pb-5 md:min-h-[78svh] md:px-12 md:pb-6"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex w-full flex-col items-start gap-5 md:flex-row md:items-end md:justify-between md:pl-[76px]">
          <div className="pointer-events-auto max-w-xl">
            <h1 className="text-4xl font-black tracking-tight text-white md:text-6xl">{career.title}</h1>
            {(career.category || career.demand) && (
              <p className="mt-3 text-sm font-medium text-white md:text-base lg:text-[17px]">
                {[career.category, career.demand].filter(Boolean).join(" • ")}
              </p>
            )}
            {metadata.length > 0 && (
              <p className="mt-2 text-base font-medium text-[#E4E4E7] md:text-lg lg:text-[19px]">
                {metadata.join(" • ")}
              </p>
            )}
            {career.description && (
              <p className="mt-3 line-clamp-2 max-w-2xl text-lg leading-[1.5] text-[#D4D4D8] md:line-clamp-3 md:text-[20px] lg:text-[22px]">
                {career.description}
              </p>
            )}
            {tags.length > 0 && (
              <p className="mt-3 text-sm text-[#D4D4D8] md:text-base lg:text-[17px]">
                {tags.join(" | ")}
              </p>
            )}
            <div className="mt-5 flex items-center gap-3">
              <Link
                href={`/career/${career.slug}`}
                className="g-btn-sheen rounded-full border border-white/10 bg-[#0B0B0D] px-6 py-3 text-sm font-semibold text-white transition hover:shadow-[0_0_24px_rgba(66,133,244,0.3)]"
              >
                Explore Path
              </Link>
              <button
                type="button"
                aria-label={bookmarked ? "Remove local bookmark" : "Bookmark career locally"}
                aria-pressed={bookmarked}
                onClick={() => setBookmarkedCareerId(bookmarked ? null : career.id)}
                className="g-focus-ring flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#0B0B0D]/80 text-xl text-white"
              >
                {bookmarked ? "✓" : "+"}
              </button>
            </div>
          </div>

          <div className="pointer-events-auto flex w-full shrink-0 flex-col items-end gap-3 md:w-auto">
            {hasVideo && (
              <button
                type="button"
                onClick={() => setUnmutedCareerId(muted ? career.id : null)}
                aria-label={muted ? "Unmute featured career video" : "Mute featured career video"}
                className="g-focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:shadow-[0_0_20px_rgba(66,133,244,0.35)]"
              >
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            )}
            <div className="scrollbar-hide flex max-w-full items-center gap-1.5 overflow-x-auto">
              {featured.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show ${item.title}`}
                  aria-current={index === activeIndex}
                  onClick={() => {
                    setActiveIndex(index);
                    setUnmutedCareerId(null);
                  }}
                  className={`g-thumbnail-frame relative aspect-video w-[38px] shrink-0 overflow-visible rounded-lg border border-white/10 sm:w-[52px] md:w-[64px] ${
                    index === activeIndex ? "scale-105 opacity-100" : "opacity-55"
                  } ${index === activeIndex ? "g-glow-ring" : ""}`}
                >
                  <span className="absolute inset-0 overflow-hidden rounded-lg">
                    <img
                      src={item.hero_image || "/images/roadmap.png"}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </span>
                  {index === activeIndex && (
                    <span
                      key={`${item.id}-progress`}
                      className="g-thumbnail-progress absolute inset-x-0 bottom-0 z-10 h-0.5 origin-left"
                      style={{ animationPlayState: paused || scrolledPastHero || reducedMotion ? "paused" : "running" }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
