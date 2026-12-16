// Keep the published permalink stable when a future update takes over the blog.
export const whatsNew = {
  slug: 'whats-new-in-spark',
  title: 'What’s New in Spark Inventory',
  description:
    'See how Spark forecasts a sale, updates orders from Gmail and drafts a purchase order by text. Explore seven bots, new integrations and faster setup in 64 seconds.',
  date: '2026-12-16',
  poster: '/media/spark-whats-new.jpg',
  video: '/media/Spark-Inventory-Whats-New-HD.mp4',
} as const;

export const updatePath = `/blog/${whatsNew.slug}/`;
