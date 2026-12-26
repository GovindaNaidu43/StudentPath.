import MobileBottomNav from "@/components/navigation/MobileBottomNav";
import ExploreFooter from "@/components/layout/ExploreFooter";
import SmoothScroll from "@/components/ui/SmoothScroll";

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

        text-white

        flex
        items-center
        justify-center

        text-2xl

        explore-google-theme
        "
      >

        Failed to load careers

      </div>

    );

  }

  return (

    <>

      <main
        className="
        min-h-screen

        bg-black

        text-white

        relative

        explore-google-theme
        "
      >

        <SmoothScroll respectReducedMotion syncWithMotionFrame />
        <div className="g-page-aura pointer-events-none fixed inset-0" />

        <ExploreClient careers={careers} exams={exams} />
        
<ExploreFooter googleTheme />
      </main>

      {/* MOBILE NAV */}

      <MobileBottomNav googleTheme />

    </>

  );

}