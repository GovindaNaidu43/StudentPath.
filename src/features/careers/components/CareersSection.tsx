import HotstarContentRow from "@/components/data-display/HotstarContentRow";

type Career = {
  id: number;
  slug: string;
  title: string;
  description?: string;
  category?: string;
  salary?: string | null;
  demand?: string;
  hero_image?: string;
};

export default function CareersSection({
  technologyCareers,
  engineeringCareers,
  designCareers,
  spaceCareers,
  businessCareers,
  biotechCareers,
}: {
  technologyCareers: Career[];
  engineeringCareers: Career[];
  designCareers: Career[];
  spaceCareers: Career[];
  businessCareers: Career[];
  biotechCareers: Career[];
}) {

  return (

    <section
      className="
      relative
      z-20

      px-4
      md:px-8

      pb-32
      md:pb-24

      space-y-5
      "
    >

      <HotstarContentRow
        category="Technology & AI"
        items={technologyCareers}
        type="career"
      />

      <HotstarContentRow
        category="Engineering & Robotics"
        items={engineeringCareers}
        type="career"
      />

      <HotstarContentRow
        category="Design & Creative"
        items={designCareers}
        type="career"
      />

      <HotstarContentRow
        category="Space & Research"
        items={spaceCareers}
        type="career"
      />

      <HotstarContentRow
        category="Business & Management"
        items={businessCareers}
        type="career"
      />

      <HotstarContentRow
        category="Health & Biotech"
        items={biotechCareers}
        type="career"
      />

    </section>

  );

}