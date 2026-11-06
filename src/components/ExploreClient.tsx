"use client";

import { useState } from "react";
import ExploreSidebar, { type SearchItem } from "@/components/navigation/ExploreSidebar";
import CareerSection from "@/features/careers/components/CareersSection";
import ExamsSection from "@/features/exams/components/ExamsSection";

type Career = {
  id: number;
  title: string;
  slug: string;
  description?: string;
  category?: string;
  salary?: string;
  demand?: string;
  hero_image?: string;
};

type Exam = {
  id: number;
  title: string;
  slug: string;
  description?: string;
  category?: string;
  difficulty?: string;
  exam_date?: string;
};

type Props = {
  technologyCareers: Career[];
  engineeringCareers: Career[];
  designCareers: Career[];
  spaceCareers: Career[];
  businessCareers: Career[];
  biotechCareers: Career[];
  exams: Exam[];
};

type Section = "careers" | "exams" | "colleges" | "skills";

export default function ExploreClient({
  technologyCareers,
  engineeringCareers,
  designCareers,
  spaceCareers,
  businessCareers,
  biotechCareers,
  exams,
}: Props) {
  const [activeSection, setActiveSection] = useState<Section>("careers");
  const [search, setSearch] = useState("");

  const allItems: SearchItem[] = [
    ...technologyCareers,
    ...engineeringCareers,
    ...designCareers,
    ...spaceCareers,
    ...businessCareers,
    ...biotechCareers,
  ].map((career) => ({
    id: career.id,
    title: career.title,
    slug: career.slug,
    type: "career",
  }));

  allItems.push(
    ...exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      slug: exam.slug,
      type: "exam" as const,
    }))
  );

  const filteredResults = search.trim()
    ? allItems.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <>
      <ExploreSidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        search={search}
        setSearch={setSearch}
        filteredResults={filteredResults}
      />

      <div className="relative z-10 animate-in fade-in duration-500">
        {activeSection === "careers" && (
          <CareerSection
            technologyCareers={technologyCareers}
            engineeringCareers={engineeringCareers}
            designCareers={designCareers}
            spaceCareers={spaceCareers}
            businessCareers={businessCareers}
            biotechCareers={biotechCareers}
          />
        )}

        {activeSection === "exams" && <ExamsSection exams={exams} />}

        {(activeSection === "colleges" || activeSection === "skills") && (
          <div className="px-6 py-24 text-center md:px-10">
            <h1 className="text-4xl font-black tracking-tight text-white md:text-6xl">
              {activeSection === "colleges" ? "Colleges" : "Skills"}
            </h1>
            <p className="mt-4 text-zinc-500">This discovery shelf is coming soon.</p>
          </div>
        )}
      </div>
    </>
  );
}
