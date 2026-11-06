import MobileBottomNav from "@/components/navigation/MobileBottomNav";
import ExploreFooter from "@/components/layout/ExploreFooter";
import TrendingHero from "@/features/careers/components/TrendingCareerCard";

import ExploreClient from "@/components/ExploreClient";
import { getPublicCareers } from "@/features/careers/repository";
import { getPublicExams } from "@/features/exams/repository";

export default async function ExplorePage() {

  const { data: careers, error } = await getPublicCareers();

  const { data: exams, error: examsError } = await getPublicExams();


  if (error || !careers || examsError || !exams) {

    return (

      <div
        className="
        min-h-screen

        bg-[#050505]

        text-red-500

        flex
        items-center
        justify-center

        text-2xl
        "
      >

        Failed to load careers

      </div>

    );

  }

  /* CATEGORY FILTERS */

  const technologyCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Technology & AI"
    );

  const engineeringCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Engineering & Robotics"
    );

  const designCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Design & Creative"
    );

  const spaceCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Space & Research"
    );

  const businessCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Business & Management"
    );

  const biotechCareers =
    careers.filter(
      (career) =>
        career.category ===
        "Health & Biotech"
    );

  return (

    <>

      <main
        className="
        min-h-screen

        bg-black

        text-white

        overflow-x-hidden

        relative

        explore-shell
        "
      >

        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(217,70,239,0.1),transparent_34%)]" />

        {/* TRENDING HERO */}

        <section
          className="
          relative
          z-10

          pt-0

          mb-10
          md:mb-0
          "
        >

          {/* MOBILE */}

          <div className="px-4 pt-4 md:hidden">

            <TrendingHero
              careers={careers}
            />

          </div>

          {/* DESKTOP */}

<div className="hidden md:block pl-8">

  <TrendingHero
    careers={careers}
  />

</div>


        </section>

        {/* EXPLORE CONTENT */}
        <ExploreClient
          technologyCareers={technologyCareers}
          engineeringCareers={engineeringCareers}
          designCareers={designCareers}
          spaceCareers={spaceCareers}
          businessCareers={businessCareers}
          biotechCareers={biotechCareers}

          exams={exams}
        />
        
<ExploreFooter />
      </main>

      {/* MOBILE NAV */}

      <MobileBottomNav />

    </>

  );

}