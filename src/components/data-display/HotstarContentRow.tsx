"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

type ContentItem = {
  id?: number | string;
  slug: string;
  title: string;
  description?: string;
  category?: string;
  salary?: string | null;
  demand?: string;
  difficulty?: string;
  exam_date?: string;
  hero_image?: string;
  image?: string;
};

type Props = {
  category: string;
  items: ContentItem[];
  type?: "career" | "exam";
};

function imageFor(item: ContentItem, type: Props["type"]) {
  return item.hero_image || item.image || (type === "exam" ? "/images/exam-poster.jpg" : "/images/default.jpg");
}

export default function HotstarContentRow({ category, items, type = "career" }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  function scrollRow(direction: number) {
    rowRef.current?.scrollBy({ left: direction * 620, behavior: "smooth" });
  }

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  function cancelExpansion() {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setExpandedKey(null);
  }

  function scheduleExpansion(key: string) {
    if (prefersReducedMotion) {
      setExpandedKey(key);
      return;
    }

    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = setTimeout(() => {
      setExpandedKey(key);
      hoverTimerRef.current = null;
    }, 600);
  }

  return (
    <motion.section
      className="relative mt-10 md:mt-14"
      role="region"
      aria-label={`${category} carousel`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <div className="mb-4 flex items-end justify-between px-1">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-fuchsia-300/70">
            StudentPath originals
          </p>
          <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">{category}</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-zinc-600 sm:inline">{items.length} paths</span>
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              aria-label={`Previous ${category} cards`}
              onClick={() => scrollRow(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition hover:border-white/30 hover:text-white"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              aria-label={`Next ${category} cards`}
              onClick={() => scrollRow(1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition hover:border-white/30 hover:text-white"
            >
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div ref={rowRef} className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-visible scroll-smooth px-1 pb-5 md:gap-3 md:pb-12 md:pt-8">
        {items.map((item, index) => {
          const href = type === "career" ? `/career/${item.slug}` : `/exam/${item.slug}`;
          const itemKey = `${item.id ?? item.slug}-${index}`;
          const isExpanded = expandedKey === itemKey;
          return (
            <motion.div
              key={itemKey}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`relative min-w-[58vw] snap-start md:min-w-0 md:basis-[calc((100%-84px)/8)] md:flex-shrink-0 ${
                isExpanded ? "z-40" : "z-0"
              }`}
              onPointerEnter={() => scheduleExpansion(itemKey)}
              onPointerLeave={cancelExpansion}
              onFocus={() => scheduleExpansion(itemKey)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  cancelExpansion();
                }
              }}
              onPointerDown={(event) => {
                if (event.pointerType === "touch" && !isExpanded) {
                  event.preventDefault();
                  setExpandedKey(itemKey);
                }
              }}
            >
              <div
                className={`g-glow-ring group relative aspect-[3/4] w-full transform overflow-visible rounded-lg border border-white/[0.09] bg-[#0B0B0D] shadow-[0_12px_30px_rgba(0,0,0,0.28)] ${
                  prefersReducedMotion
                    ? ""
                    : "transition-[transform,box-shadow,border-color] duration-500 ease-out"
                } ${
                  isExpanded
                    ? "scale-[1.16] -translate-y-3 border-white/25 shadow-[0_20px_44px_rgba(0,0,0,0.65)]"
                    : ""
                }`}
              >
                <Link
                  href={href}
                  className="relative block h-full overflow-hidden rounded-lg"
                  aria-label={`Open ${item.title}`}
                  onClick={(event) => {
                    if (event.detail === 0) {
                      setExpandedKey(itemKey);
                    }
                  }}
                >
                  <Image
                    fill
                    src={imageFor(item, type)}
                    alt={item.title}
                    loading="lazy"
                    sizes="(min-width: 768px) 12vw, 58vw"
                    className={`absolute inset-0 h-full w-full object-cover ${
                      prefersReducedMotion ? "" : "transition duration-500 group-hover:scale-105"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
                  <p
                    className={`absolute inset-x-3 bottom-3 line-clamp-2 text-sm font-bold leading-tight text-white drop-shadow-lg md:text-base ${
                      isExpanded ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    {item.title}
                  </p>
                  <div
                    className={`absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black via-black/75 to-transparent p-3 ${
                      prefersReducedMotion ? "" : "transition-opacity duration-500"
                    } ${isExpanded ? "opacity-100" : "opacity-0 group-focus-within:opacity-100"}`}
                  >
                    <p className="line-clamp-2 text-sm font-bold leading-tight text-white md:text-base">{item.title}</p>
                    <p className="mt-1 line-clamp-3 text-[10px] leading-snug text-zinc-300 md:text-xs">
                      {item.description || item.category || (type === "exam" ? "Exam path" : "Career path")}
                    </p>
                    {type === "career" && (
                      <div className="mt-2 rounded-md border border-amber-300/20 bg-amber-300/[0.08] px-2 py-1.5">
                        <p className="text-[8px] font-semibold uppercase tracking-[0.16em] text-amber-200/70 md:text-[9px]">
                          Salary
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] font-semibold text-amber-100 md:text-xs">
                          {item.salary?.trim() || (
                            <span className="font-normal text-zinc-400">
                              Salary information unavailable
                            </span>
                          )}
                        </p>
                      </div>
                    )}
                    <p className="mt-2 text-[9px] uppercase tracking-[0.14em] text-fuchsia-200/80 md:text-[10px]">
                      {item.demand || item.difficulty || item.exam_date || (type === "exam" ? "Exam guide" : "Career guide")}
                    </p>
                  </div>
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
