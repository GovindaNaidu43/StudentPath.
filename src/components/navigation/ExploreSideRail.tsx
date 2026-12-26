"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { useState } from "react";
import {
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  House,
  Lightbulb,
  Route,
  Search,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import type { ExploreCareer, ExploreExam } from "@/components/explore/types";

type Props = {
  careers: ExploreCareer[];
  exams: ExploreExam[];
};

const links = [
  { label: "Home", href: "/explore", icon: House },
  { label: "Careers", href: "#careers", icon: BriefcaseBusiness },
  { label: "Exams", href: "#exams", icon: GraduationCap },
  { label: "Skills", href: "/explore/skills", icon: Lightbulb },
  { label: "Colleges", href: "/explore/colleges", icon: Compass },
  { label: "Guide Path", href: "/explore/guide-path", icon: Route },
  { label: "AI Mentor", href: "/explore/mentor", icon: Sparkles },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export default function ExploreSideRail({ careers, exams }: Props) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [anchorActive, setAnchorActive] = useState<{ pathname: string; label: string } | null>(null);
  const activeItem = anchorActive?.pathname === pathname
    ? anchorActive.label
    : links.find((item) => item.href === pathname)?.label ?? "Home";
  const matches = query.trim()
    ? [
        ...careers
          .filter((item) => item.title.toLowerCase().includes(query.toLowerCase()))
          .map((item) => ({ title: item.title, href: `/career/${item.slug}`, type: "Career" })),
        ...exams
          .filter((item) => item.title.toLowerCase().includes(query.toLowerCase()))
          .map((item) => ({ title: item.title, href: `/exam/${item.slug}`, type: "Exam" })),
      ].slice(0, 8)
    : [];

  return (
    <>
      <aside className="explore-side-rail fixed inset-y-0 left-0 z-40 hidden w-[76px] flex-col items-center bg-black/80 py-6 md:flex">
        <div className="group/rail relative z-10 flex h-full w-full flex-col items-center">
          <Link
            href="/explore"
            aria-label="StudentPath Explore"
            className="g-focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0B0B0D] text-lg font-black text-white"
          >
            S
          </Link>
          <Link
            href="/explore/mentor"
            className="g-focus-ring mt-3 rounded-full border border-white/10 bg-[#0B0B0D] px-2 py-1 text-[10px] font-bold text-white"
          >
            AI &gt;
          </Link>

          <nav className="mt-10 flex flex-1 flex-col items-center gap-2" aria-label="Explore navigation">
            {links.map(({ label, href, icon: Icon }) => {
              const isAnchor = href.startsWith("#");
              const active = activeItem === label;
              const searchButton = label === "Careers" ? (
                <button
                  key="Search"
                  type="button"
                  aria-label="Search careers and exams"
                  onClick={() => setSearchOpen(true)}
                  className="explore-rail-link group/link relative flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  <Search size={19} />
                  <span className="explore-rail-label pointer-events-none absolute left-[60px] -translate-x-2 whitespace-nowrap text-sm text-white opacity-0 transition-[opacity,transform] duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100">
                    Search
                  </span>
                </button>
              ) : null;
              const className = `explore-rail-link group/link relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-white/[0.06] ${
                active ? "text-white" : "text-zinc-400 hover:text-white"
              }`;
              return isAnchor ? (
                <Fragment key={label}>
                  {searchButton}
                <a
                  href={href}
                  aria-label={label}
                  data-active={active}
                  onClick={(event) => {
                    event.preventDefault();
                    setAnchorActive({ pathname, label });
                    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={className}
                >
                  {active && <span aria-hidden="true" className="absolute -left-1.5 h-1.5 w-1.5 rounded-full bg-[#4285F4]" />}
                  <Icon size={19} />
                  <span className="explore-rail-label pointer-events-none absolute left-[60px] -translate-x-2 whitespace-nowrap text-sm text-white opacity-0 transition-[opacity,transform] duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100">
                    {label}
                  </span>
                </a>
                </Fragment>
              ) : (
                <Fragment key={label}>
                {searchButton}
                <Link
                  href={href}
                  aria-label={label}
                  data-active={active}
                  className={className}
                >
                  {active && <span aria-hidden="true" className="absolute -left-1.5 h-1.5 w-1.5 rounded-full bg-[#4285F4]" />}
                  <Icon size={19} />
                  <span className="explore-rail-label pointer-events-none absolute left-[60px] -translate-x-2 whitespace-nowrap text-sm text-white opacity-0 transition-[opacity,transform] duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100">
                    {label}
                  </span>
                </Link>
                </Fragment>
              )
            })}
          </nav>
        </div>
      </aside>

      <div className="explore-rail-scrim pointer-events-none fixed inset-y-0 left-0 z-[39] hidden w-[380px] opacity-0 transition-opacity duration-300 md:block" />

      <div className="fixed left-4 top-4 z-40 flex items-center gap-2 md:hidden">
        <Link
          href="/explore"
          aria-label="StudentPath Explore"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0D]/90 text-lg font-black text-white backdrop-blur-xl"
        >
          S
        </Link>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search careers and exams"
          className="g-focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0D]/90 text-white backdrop-blur-xl"
        >
          <Search size={18} />
        </button>
      </div>

      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0B0B0D] p-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <Search size={18} className="text-zinc-400" />
              <input
                autoFocus
                data-lenis-prevent
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false);
                }}
                placeholder="Search careers and exams"
                aria-label="Search careers and exams"
                className="g-focus-ring min-w-0 flex-1 rounded-lg border border-white/10 bg-black px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-500"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-2 text-zinc-400 transition hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            {query.trim() && (
              <div className="mt-3 max-h-[55vh] overflow-y-auto" data-lenis-prevent>
                {matches.length ? matches.map((item) => (
                  <Link
                    key={`${item.type}-${item.href}`}
                    href={item.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-3 text-sm text-white transition hover:bg-[#121216]"
                  >
                    <span>{item.title}</span>
                    <span className="text-xs text-zinc-400">{item.type}</span>
                  </Link>
                )) : (
                  <p className="px-3 py-4 text-sm text-zinc-400">No results found</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
