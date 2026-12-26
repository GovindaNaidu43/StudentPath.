export type ExploreCareer = {
  id: number | string;
  slug: string;
  title: string;
  description?: string | null;
  category?: string | null;
  salary?: string | null;
  demand?: string | null;
  difficulty?: string | null;
  future_scope?: string | null;
  hero_image?: string | null;
  hero_video?: string | null;
};

export type ExploreExam = {
  id: number | string;
  slug: string;
  title: string;
  description?: string | null;
  category?: string | null;
  exam_date?: string | null;
  difficulty?: string | null;
};
