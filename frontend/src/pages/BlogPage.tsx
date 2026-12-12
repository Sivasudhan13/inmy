import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Tag } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  readingMinutesOf,
} from '../data/blog';

export const BlogPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
  const posts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      const haystack = `${p.title} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
      return matchesCategory && (!q || haystack.includes(q));
    });
  }, [query, category]);
  return (
    <main className="bg-white text-[#0B0B0D]">
      <section className="border-b border-[#E9E9EC] bg-[#F7F7F9] py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9C2FF1] mb-3">
            INMY Blog
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B0B0D]">
            Engineering notes for growing businesses
          </h1>
          <p className="mt-4 max-w-2xl text-[#444] leading-relaxed">
            Practical writing on applied AI, mobile and web development, business
            automation and working with software teams — written by the people who
            build the systems.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6870]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                aria-label="Search articles"
                className="w-full rounded-lg border border-[#D6D6DA] bg-white py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#9C2FF1]/40"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {['All', ...BLOG_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                  category === c
                    ? 'border-[#9C2FF1] bg-[#9C2FF1] text-white'
                    : 'border-[#E9E9EC] bg-white text-[#0B0B0D] hover:border-[#9C2FF1]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {posts.length === 0 ? (
            <p className="text-sm text-[#6B6870]">
              No articles match your search.
            </p>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2">
              {posts.map((p) => (
                <li
                  key={p.slug}
                  className="rounded-2xl border border-[#E9E9EC] bg-white p-6 hover:border-[#9C2FF1]/60 transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs text-[#6B6870]">
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    {p.category} · {readingMinutesOf(p)} min read
                  </div>
                  <h2 className="mt-3 font-display text-lg font-bold leading-snug">
                    <Link to={`/blog/${p.slug}`} className="hover:text-[#9C2FF1]">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-[#444] leading-relaxed">
                    {p.description}
                  </p>
                  <Link
                    to={`/blog/${p.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#9C2FF1] hover:underline"
                  >
                    Read article <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
};
