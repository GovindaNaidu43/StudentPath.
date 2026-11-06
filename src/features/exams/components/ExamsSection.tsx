"use client";

import HotstarContentRow from "@/components/data-display/HotstarContentRow";

type Exam = {
  id: number;
  slug: string;
  title: string;
  description?: string;
  category?: string;
  difficulty?: string;
  exam_date?: string;
};

export default function ExamsSection({
  exams,
}: {
  exams: Exam[];
}) {

  const engineeringExams =
    exams.filter(
      (exam) =>
        exam.category ===
        "Engineering Entrance"
    );

  const medicalExams =
    exams.filter(
      (exam) =>
        exam.category ===
        "Medical Entrance"
    );

  const governmentExams =
    exams.filter(
      (exam) =>
        exam.category ===
        "Government Exams"
    );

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
        category="Engineering Entrance"
        items={engineeringExams}
        type="exam"
      />

      <HotstarContentRow
        category="Medical Entrance"
        items={medicalExams}
        type="exam"
      />

      <HotstarContentRow
        category="Government Exams"
        items={governmentExams}
        type="exam"
      />

    </section>

  );

}