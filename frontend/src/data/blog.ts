// Blog data — single source of truth lives at frontend/seo/blog-posts.json
// so the React pages and the build-time prerender/sitemap step read identical data.
import postsJson from '../../seo/blog-posts.json';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}
export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt?: string;
  faqs?: { q: string; a: string }[];
  sections: BlogSection[];
}
export const BLOG_AUTHOR = postsJson.author as { name: string; role: string };

const posts = postsJson.posts as BlogPost[];

const wordsOf = (post: BlogPost): number =>
  post.sections.reduce(
    (sum, s) => sum + s.paragraphs.join(' ').split(/\s+/).filter(Boolean).length,
    0
  );

export const readingMinutesOf = (post: BlogPost): number =>
  Math.max(2, Math.round(wordsOf(post) / 200));

export const BLOG_POSTS: BlogPost[] = posts;

export const BLOG_CATEGORIES: string[] = Array.from(
  new Set(posts.map((p) => p.category))
);

export const getBlogPost = (slug: string): BlogPost | undefined =>
  posts.find((p) => p.slug === slug);

export const relatedPostsOf = (post: BlogPost): BlogPost[] =>
  posts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const aScore = (a.category === post.category ? 2 : 0) + a.tags.filter((t) => post.tags.includes(t)).length;
      const bScore = (b.category === post.category ? 2 : 0) + b.tags.filter((t) => post.tags.includes(t)).length;
      return bScore - aScore;
    })
    .slice(0, 3);
