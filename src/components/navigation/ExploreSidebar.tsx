"use client";

import Link from "next/link";
import {
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  Lightbulb,
  LogIn,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";

type Section = "careers" | "exams" | "colleges" | "skills";

type Props = {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
  search: string;
  setSearch: (value: string) => void;
  filteredResults: SearchItem[];
};

export type SearchItem = {
  id: number;
  title: string;
  slug: string;
  type: "career" | "exam";
};

const items: Array<{
  label: string;
  section: Section;
  icon: typeof BriefcaseBusiness;
  color: string;
}> = [
  { label: "Careers", section: "careers", icon: BriefcaseBusiness, color: "text-white" },
  { label: "Exams", section: "exams", icon: GraduationCap, color: "text-white" },
  { label: "Colleges", section: "colleges", icon: Compass, color: "text-white" },
  { label: "Skills", section: "skills", icon: Lightbulb, color: "text-white" },
];

export default function ExploreSidebar({
  activeSection,
  setActiveSection,
  search,
  setSearch,
  filteredResults,
}: Props) {
  return (
    <aside className="group fixed inset-y-0 left-0 z-[80] hidden w-16 flex-col items-center border-r border-white/[0.10] bg-[#0B0B0D] py-6 shadow-[20px_0_60px_rgba(0,0,0,0.28)] backdrop-blur-2xl transition-[width,background-color] duration-300 ease-out hover:w-48 md:flex">
      <Link
        href="/"
        aria-label="StudentPath home"
        className="g-focus-ring mb-12 flex h-10 w-[calc(100%-24px)] items-center justify-start gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0D] px-0 text-lg font-black text-white transition-[width,padding] duration-300 group-hover:px-0"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center">S</span>
        <span className="whitespace-nowrap text-sm opacity-0 transition-opacity duration-200 group-hover:opacity-100">StudentPath</span>
      </Link>

      <div className="relative mb-8 w-full px-3">
        <Search className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500" size={17} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search paths"
          aria-label="Search careers and exams"
          className="h-10 w-full rounded-xl border border-white/10 bg-[#0B0B0D] pl-10 pr-3 text-sm text-white opacity-0 outline-none backdrop-blur-xl placeholder:text-zinc-400 transition-opacity duration-200 focus:border-[#4285F4] group-hover:opacity-100"
        />
        {search && (
          <div className="absolute left-3 right-3 top-12 overflow-hidden rounded-xl border border-white/10 bg-[#0B0B0D] shadow-2xl backdrop-blur-xl">
            {filteredResults.length > 0 ? (
              filteredResults.slice(0, 6).map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.type === "career" ? `/career/${item.slug}` : `/exam/${item.slug}`}
                  onClick={() => setSearch("")}
                  className="block border-b border-white/[0.06] px-3 py-3 text-sm text-zinc-200 transition hover:bg-white/[0.08]"
                >
                  <span className="mr-2 text-zinc-400">
                    {item.type === "career" ? "Career" : "Exam"}
                  </span>
                  {item.title}
                </Link>
              ))
            ) : (
              <p className="px-3 py-4 text-sm text-zinc-500">No paths found</p>
            )}
          </div>
        )}
      </div>

      <nav className="flex w-full flex-1 flex-col items-center gap-3 px-3" aria-label="Explore sections">
        {items.map(({ label, section, icon: Icon, color }) => {
          const active = activeSection === section;
          return (
            <button
              key={section}
              type="button"
              aria-label={label}
              aria-pressed={active}
              onClick={() => setActiveSection(section)}
              className={`group/item relative flex h-12 w-full items-center justify-start gap-4 overflow-hidden px-0 transition-all duration-300 ${
                active
                  ? "bg-gradient-to-r from-white/[0.12] to-transparent text-white"
                  : "text-zinc-500 hover:bg-gradient-to-r hover:from-white/[0.08] hover:to-transparent hover:text-white"
              }`}
            >
              {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[#4285F4]" />}
              <span className="flex h-12 w-10 shrink-0 items-center justify-center">
                <Icon size={20} className={active ? color : "transition-colors group-hover/item:text-white"} strokeWidth={1.8} />
              </span>
              <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">
                {label}
              </span>
            </button>
          );
        })}

        <div className="my-2 h-px w-8 bg-white/10" />

        <Link
          href="/explore/mentor"
          aria-label="AI Mentor"
          className="group/item relative flex h-12 w-full items-center justify-start gap-4 overflow-hidden px-0 text-zinc-500 transition hover:bg-gradient-to-r hover:from-white/[0.08] hover:to-transparent hover:text-white"
        >
          <span className="flex h-12 w-10 shrink-0 items-center justify-center">
            <Sparkles size={20} strokeWidth={1.8} />
          </span>
          <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">
            AI Mentor
          </span>
        </Link>
      </nav>

      <div className="flex w-full flex-col items-center gap-4 px-3">
        <Link href="/profile" aria-label="Profile" className="group/item flex h-10 w-full items-center justify-start gap-4 overflow-hidden px-0 text-zinc-500 transition hover:bg-gradient-to-r hover:from-white/[0.08] hover:to-transparent hover:text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center">
            <UserRound size={19} strokeWidth={1.8} />
          </span>
          <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">Profile</span>
        </Link>
        <Link href="/auth" aria-label="Sign in" className="group/item flex h-10 w-full items-center justify-start gap-4 overflow-hidden px-0 text-zinc-500 transition hover:bg-gradient-to-r hover:from-white/[0.08] hover:to-transparent hover:text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center">
            <LogIn size={19} strokeWidth={1.8} />
          </span>
          <span className="whitespace-nowrap text-sm font-medium opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1">Sign in</span>
        </Link>
      </div>
    </aside>
  );
}
