import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS, readingMinutesOf } from '../data/blog';

export const BlogTeaser: React.FC = () => {
  const posts = BLOG_POSTS.slice(0, 3);
  return (
    <section id="blog" className="py-20 sm:py-24 bg-[#F7F7F9] border-t border-[#E9E9EC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9C2FF1] mb-2">
              Latest Articles
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B0B0D]">
              Engineering notes from the INMY blog
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#9C2FF1] hover:underline"
          >
            All articles <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <li
              key={p.slug}
              className="rounded-2xl border border-[#E9E9EC] bg-white p-6 hover:border-[#9C2FF1]/60 transition-colors"
            >
              <div className="text-xs text-[#6B6870]">
                {p.category} · {readingMinutesOf(p)} min read
              </div>
              <h3 className="mt-3 font-display text-base font-bold leading-snug">
                <Link to={`/blog/${p.slug}`} className="hover:text-[#9C2FF1]">
                  {p.title}
                </Link>
              </h3>
              <p className="mt-2 text-sm text-[#444] leading-relaxed">
                {p.description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
