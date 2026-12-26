"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ExploreCareer, ExploreExam } from "@/components/explore/types";

const OPEN_DELAY_MS = 1000;
const CLOSE_DELAY_MS = 180;
const ENTER_DURATION_S = 0.34;
const EXIT_DURATION_S = 0.24;

type ExploreItem = ExploreCareer | ExploreExam;
type Variant = "portrait" | "ranked" | "landscape";

type Props = {
  title: string;
  items: ExploreItem[];
  variant: Variant;
};

type PreviewState = {
  item: ExploreItem;
  rect: DOMRect;
};

function isCareer(item: ExploreItem): item is ExploreCareer {
  return "salary" in item || "hero_video" in item || "future_scope" in item;
}

function CareerHoverPreviewPortal({
  preview,
  keepOpen,
  scheduleClose,
  close,
}: {
  preview: PreviewState;
  keepOpen: () => void;
  scheduleClose: () => void;
  close: () => void;
}) {
  const item = preview.item;
  const career = isCareer(item);
  const image = career ? item.hero_image : undefined;
  const width = 320;
  const left = Math.max(12, Math.min(preview.rect.left, window.innerWidth - width - 12));
  const top = Math.max(12, Math.min(preview.rect.top - 24, window.innerHeight - 220));
  const href = career ? `/career/${item.slug}` : `/exam/${item.slug}`;

  return createPortal(
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98, y: 8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98, y: 5, transition: { duration: EXIT_DURATION_S, ease: "easeOut" } }}
      transition={{
        duration: ENTER_DURATION_S,
        layout: { type: "spring", stiffness: 360, damping: 32 },
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed z-[60] w-[320px] overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0D] shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
      style={{ left, top }}
      onPointerEnter={keepOpen}
      onPointerLeave={scheduleClose}
      role="dialog"
      aria-label={`${item.title} preview`}
    >
      <img
        src={image || "/images/roadmap.png"}
        alt=""
        className="h-36 w-full object-cover"
      />
      <div className="bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/95 to-[#0B0B0D]/65 p-4">
        <p className="text-base font-bold text-white">{item.title}</p>
        <p className="mt-1 line-clamp-2 text-sm text-zinc-300">
          {item.description || item.category || (career ? "Career path" : "Exam guide")}
        </p>
        <div className="mt-2 flex gap-2 text-xs text-zinc-400">
          {career ? (
            <>
              {item.demand && <span>{item.demand}</span>}
              {item.salary && <span>{item.salary}</span>}
            </>
          ) : (
            <>
              {item.difficulty && <span>{item.difficulty}</span>}
              {item.exam_date && <span>{item.exam_date}</span>}
            </>
          )}
        </div>
        <Link
          href={href}
          className="g-btn-sheen mt-3 inline-flex rounded-full border border-white/10 bg-[#121216] px-4 py-2 text-xs font-semibold text-white transition hover:shadow-[0_0_20px_rgba(66,133,244,0.3)]"
          onClick={close}
        >
          {career ? "Explore Path" : "View Exam"}
        </Link>
      </div>
    </motion.div>,
    document.body,
  );
}

export default function ExploreCarouselRow({ title, items, variant }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollAnimation = useRef<AnimationPlaybackControls | null>(null);
  const scrollAnimationId = useRef(0);
  const boundsFrame = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const reducedMotion = useReducedMotion();

  const scheduleBoundsUpdate = useCallback(() => {
    if (boundsFrame.current !== null) return;
    boundsFrame.current = window.requestAnimationFrame(() => {
      boundsFrame.current = null;
      const track = trackRef.current;
      if (!track) return;
      const nextCanScrollLeft = track.scrollLeft > 4;
      const nextCanScrollRight = track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
      setCanScrollLeft((previous) => previous === nextCanScrollLeft ? previous : nextCanScrollLeft);
      setCanScrollRight((previous) => previous === nextCanScrollRight ? previous : nextCanScrollRight);
    });
  }, []);

  const stopScrollAnimation = useCallback((updateBounds = true) => {
    const track = trackRef.current;
    scrollAnimationId.current += 1;
    const currentAnimation = scrollAnimation.current;
    scrollAnimation.current = null;
    currentAnimation?.stop();
    if (!track) return;
    track.style.scrollBehavior = "";
    track.style.scrollSnapType = "";
    delete track.dataset.sliding;
    if (updateBounds) scheduleBoundsUpdate();
  }, [scheduleBoundsUpdate]);

  const clearOpenTimer = useCallback(() => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    scheduleBoundsUpdate();
    const onUserIntent = () => stopScrollAnimation();
    track.addEventListener("scroll", scheduleBoundsUpdate, { passive: true });
    track.addEventListener("wheel", onUserIntent, { passive: true });
    track.addEventListener("touchstart", onUserIntent, { passive: true });
    track.addEventListener("pointerdown", onUserIntent);
    const observer = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(scheduleBoundsUpdate);
    observer?.observe(track);

    return () => {
      track.removeEventListener("scroll", scheduleBoundsUpdate);
      track.removeEventListener("wheel", onUserIntent);
      track.removeEventListener("touchstart", onUserIntent);
      track.removeEventListener("pointerdown", onUserIntent);
      observer?.disconnect();
      clearOpenTimer();
      clearCloseTimer();
      stopScrollAnimation(false);
      if (boundsFrame.current !== null) {
        window.cancelAnimationFrame(boundsFrame.current);
        boundsFrame.current = null;
      }
    };
  }, [clearCloseTimer, clearOpenTimer, items.length, scheduleBoundsUpdate, stopScrollAnimation]);

  function scroll(direction: number) {
    const track = trackRef.current;
    if (!track) return;
    stopScrollAnimation(false);
    clearOpenTimer();
    clearCloseTimer();
    setPreview(null);

    const firstCard = track.children.item(0) as HTMLElement | null;
    const secondCard = track.children.item(1) as HTMLElement | null;
    const columnGap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = secondCard && firstCard
      ? secondCard.offsetLeft - firstCard.offsetLeft
      : (firstCard?.getBoundingClientRect().width ?? track.clientWidth / 7) + columnGap;
    if (step <= 0) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    const maxCardIndex = Math.floor(maxScroll / step);
    const pageCardIndex = Math.round(track.scrollLeft / (step * 7)) * 7;
    const targetCardIndex = Math.max(0, Math.min(maxCardIndex, pageCardIndex + direction * 7));
    const target = targetCardIndex * step;
    const animationId = ++scrollAnimationId.current;
    track.style.scrollBehavior = "auto";
    track.style.scrollSnapType = "none";
    track.dataset.sliding = "true";

    const finishSlide = () => {
      if (scrollAnimationId.current !== animationId) return;
      track.style.scrollBehavior = "";
      track.style.scrollSnapType = "";
      delete track.dataset.sliding;
      scrollAnimation.current = null;
      scheduleBoundsUpdate();
    };

    if (reducedMotion) {
      track.scrollLeft = target;
      finishSlide();
      return;
    }

    scrollAnimation.current = animate(track.scrollLeft, target, {
      duration: reducedMotion ? 0 : 0.56,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (value) => {
        track.scrollLeft = value;
      },
      onComplete: () => {
        if (!track.isConnected || scrollAnimationId.current !== animationId) return;
        track.scrollLeft = target;
        finishSlide();
      },
    });
  }

  function showPreview(item: ExploreItem, element: HTMLElement) {
    if (!isCareer(item) && variant !== "landscape") return;
    clearOpenTimer();
    clearCloseTimer();
    openTimer.current = setTimeout(() => {
      openTimer.current = null;
      if (!element.isConnected || expanded || trackRef.current?.dataset.sliding === "true") return;
      setPreview({ item, rect: element.getBoundingClientRect() });
    }, OPEN_DELAY_MS);
  }

  function scheduleClose() {
    clearOpenTimer();
    clearCloseTimer();
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      setPreview(null);
    }, CLOSE_DELAY_MS);
  }

  function closePreview() {
    clearOpenTimer();
    clearCloseTimer();
    setPreview(null);
  }

  function toggleExpanded() {
    clearOpenTimer();
    clearCloseTimer();
    stopScrollAnimation();
    setPreview(null);
    setExpanded((value) => !value);
  }

  const card = (item: ExploreItem, index: number) => {
    const career = isCareer(item);
    const href = career ? `/career/${item.slug}` : `/exam/${item.slug}`;
    const image = isCareer(item) ? item.hero_image || "/images/roadmap.png" : "/images/roadmap.png";
    const meta = career
      ? [item.demand, item.salary].filter(Boolean).join(" • ")
      : [item.difficulty, item.exam_date].filter(Boolean).join(" • ");
    const cardMeta = career && variant === "portrait"
      ? [item.demand].filter(Boolean).join(" • ")
      : meta;

    return (
      <Link
        key={`${item.id}-${item.slug}`}
        href={href}
        onPointerEnter={(event) => showPreview(item, event.currentTarget)}
        onPointerLeave={scheduleClose}
        onFocus={(event) => showPreview(item, event.currentTarget)}
        onBlur={scheduleClose}
        className={`g-card-frame g-focus-ring group relative block shrink-0 snap-start overflow-hidden rounded-[4px] border border-white/10 bg-[#0B0B0D] text-white transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] ${
          variant === "landscape"
            ? "aspect-video basis-[70vw] sm:basis-[45vw] md:basis-[30vw] xl:basis-[19%]"
            : variant === "ranked"
              ? "aspect-[2/3] basis-[17vw] md:basis-[16vw] xl:basis-[16%]"
              : "aspect-[2/3] w-[36vw] sm:w-[18vw] md:w-[18vw] lg:w-[calc((100%_-_72px)/7)]"
        }`}
      >
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className={`absolute inset-0 ${
          variant === "portrait"
            ? "bg-gradient-to-t from-black/95 via-black/60 via-45% to-transparent"
            : "bg-gradient-to-t from-black/95 via-black/20 to-transparent"
        }`} />
        {variant === "ranked" && (
          <span className="absolute bottom-1 left-2 text-[88px] font-black leading-none text-white/95 drop-shadow-[0_5px_12px_rgba(0,0,0,0.8)] md:text-[118px]">
            {index + 1}
          </span>
        )}
        <span className={`absolute inset-x-3 bottom-3 z-10 text-white ${
          variant === "portrait"
            ? "p-3 text-left text-[15px] font-semibold leading-[1.22] tracking-[-0.01em] md:p-3.5 md:text-[16px] lg:text-[17px]"
            : `line-clamp-2 text-sm font-bold ${variant === "ranked" ? "bottom-3 left-[4.25rem] md:left-[5.5rem]" : ""}`
        }`}>
          {variant === "portrait" ? (
            <>
              <span className="line-clamp-2 block">{item.title}</span>
              {career && item.salary?.trim() && (
                <span className="mt-1 line-clamp-1 block text-[12px] font-medium text-[#D4D4D8] md:text-[13px]">
                  {item.salary}
                </span>
              )}
            </>
          ) : item.title}
        </span>
        {cardMeta && (
          <span className="absolute left-3 top-3 z-10 max-w-[calc(100%-24px)] truncate rounded-full border border-white/10 bg-black/65 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
            {cardMeta}
          </span>
        )}
      </Link>
    );
  };

  return (
    <section className="explore-carousel-row group/row relative z-10 mt-8 overflow-x-clip md:mt-10" aria-label={title}>
      <div className={`mb-3 flex items-center justify-between ${variant === "portrait" ? "px-6 md:px-12" : "px-4 md:px-8"}`}>
        <h2 className="text-xl font-bold text-white md:text-2xl">{title}</h2>
        <div className="flex items-center gap-3">
          {items.length > 0 && (
            <span className="pointer-events-none -translate-x-1 text-xs text-zinc-400 opacity-0 transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:pointer-events-auto group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:translate-x-0 group-focus-within/row:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100">
              {items.length} paths
            </span>
          )}
          <button
            type="button"
            onClick={toggleExpanded}
            className="pointer-events-none inline-flex -translate-x-1 items-center gap-1 text-sm font-medium text-zinc-400 opacity-0 transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white group-hover/row:pointer-events-auto group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:translate-x-0 group-focus-within/row:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
          >
            {expanded ? "Show Less" : <>View All <ChevronRight size={14} /></>}
          </button>
        </div>
      </div>

      <div
        className={`relative ${variant === "portrait" ? "px-6 md:px-12" : ""}`}
        onPointerEnter={clearCloseTimer}
        onPointerLeave={scheduleClose}
      >
        <div
          ref={trackRef}
          onPointerLeave={scheduleClose}
          className={`explore-carousel-track ${expanded
            ? `grid grid-cols-2 gap-3 ${variant === "portrait" ? "" : "px-4 md:grid-cols-4 md:px-8"}`
            : variant === "portrait"
              ? "scrollbar-hide flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain py-2 -my-2 md:snap-none"
              : "scrollbar-hide flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain px-4 pb-4 md:px-8 md:snap-none"}`}
        >
          {items.map(card)}
        </div>
        {!expanded && (
          <>
            {canScrollLeft && (
              <div className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-14 items-center justify-start bg-gradient-to-r from-black via-black/65 to-transparent pl-2.5 opacity-0 transition-opacity duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:pointer-events-auto group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:opacity-100 md:flex md:pl-4 md:w-20">
                <button
                  type="button"
                  aria-label="Scroll left"
                  onClick={() => scroll(-1)}
                  className="group/arrow pointer-events-none bg-transparent p-0 focus-visible:outline-none group-hover/row:pointer-events-auto group-focus-within/row:pointer-events-auto"
                >
                  <ChevronLeft
                    className={`h-7 w-7 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] transition-transform duration-200 ease-out md:h-8 md:w-8 ${reducedMotion ? "" : "group-hover/arrow:scale-110"}`}
                    strokeWidth={3}
                  />
                </button>
              </div>
            )}
            {canScrollRight && (
              <div className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-14 items-center justify-end bg-gradient-to-l from-black via-black/65 to-transparent pr-2.5 opacity-0 transition-opacity duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:pointer-events-auto group-hover/row:opacity-100 group-focus-within/row:pointer-events-auto group-focus-within/row:opacity-100 md:flex md:pr-4 md:w-20">
                <button
                  type="button"
                  aria-label="Scroll right"
                  onClick={() => scroll(1)}
                  className="group/arrow pointer-events-none bg-transparent p-0 focus-visible:outline-none group-hover/row:pointer-events-auto group-focus-within/row:pointer-events-auto"
                >
                  <ChevronRight
                    className={`h-7 w-7 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] transition-transform duration-200 ease-out md:h-8 md:w-8 ${reducedMotion ? "" : "group-hover/arrow:scale-110"}`}
                    strokeWidth={3}
                  />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {preview && !expanded && (
          <CareerHoverPreviewPortal
            key={`${preview.item.id}-${preview.item.slug}`}
            preview={preview}
            keepOpen={clearCloseTimer}
            scheduleClose={scheduleClose}
            close={closePreview}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
