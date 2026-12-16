export interface ShowcaseMedia {
  source: string;
  poster: string;
  captions?: string;
  durationSeconds: number;
}

export const originalShowcase: ShowcaseMedia = {
  source: "/media/hero-original-brand-v3",
  poster: "/media/hero-original-final-poster.webp",
  durationSeconds: 75,
};

export const homepageShowcase: ShowcaseMedia = {
  source: "/media/spark-operations-v4",
  poster: "/media/spark-operations-v4.jpg",
  captions: "/media/spark-operations-v4.vtt",
  durationSeconds: 94,
};
