"use client";

import { useMemo, useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import ExploreCarouselRow from "@/components/explore/ExploreCarouselRow";
import type { ExploreCareer, ExploreExam } from "@/components/explore/types";
import ExploreSideRail from "@/components/navigation/ExploreSideRail";
import ExploreHeroBillboard from "@/features/careers/components/ExploreHeroBillboard";

type Props = {
  careers: ExploreCareer[];
  exams: ExploreExam[];
};

const careerCategories = [
  "Technology & AI",
  "Engineering & Robotics",
  "Design & Creative",
  "Space & Research",
  "Business & Management",
  "Health & Biotech",
];
const examCategories = ["Engineering Entrance", "Medical Entrance", "Government Exams"];

export default function ExploreClient({ careers, exams }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const careerRows = useMemo(
    () => careerCategories.map((category) => ({
      category,
      items: careers.filter((career) => career.category === category),
    })),
    [careers],
  );
  const examRows = useMemo(
    () => examCategories.map((category) => ({
      category,
      items: exams.filter((exam) => exam.category === category),
    })),
    [exams],
  );

  return (
    <>
      <ExploreSideRail careers={careers} exams={exams} />
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#4285F4] via-[#34A853] via-[#FBBC04] to-[#EA4335]"
        style={reducedMotion ? { scaleX: 0 } : { scaleX: scrollYProgress }}
      />
      <section ref={sectionRef} className="explore-stream-section relative isolate overflow-x-clip bg-black">
        <ExploreHeroBillboard careers={careers} />
        <div className="explore-curtain relative z-10 bg-gradient-to-b from-transparent via-black/85 via-[80px] to-black pt-2">
          <div className="mx-auto w-full md:pl-[76px]">
            <div id="careers">
              {careerRows.map(({ category, items }) => (
                <ExploreCarouselRow
                  key={category}
                  title={category}
                  items={items}
                  variant="portrait"
                />
              ))}
            </div>
            {careers.length > 0 && (
              <ExploreCarouselRow
                title="Top 10 Careers"
                items={careers.slice(0, 10)}
                variant="ranked"
              />
            )}
            <div id="exams">
              {examRows.map(({ category, items }) => (
                <ExploreCarouselRow
                  key={category}
                  title={category}
                  items={items}
                  variant="landscape"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
