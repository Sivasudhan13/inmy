import React, { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Tag, User } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import {
  BLOG_AUTHOR,
  getBlogPost,
  readingMinutesOf,
  relatedPostsOf,
} from '../data/blog';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPost(slug) : undefined;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);
  if (!post) return <Navigate to="/blog" replace />;
  const related = relatedPostsOf(post);
  return (
    <main className="bg-white text-[#0B0B0D]">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-[#6B6870] mb-6">
          <Link to="/" className="hover:text-[#9C2FF1]">Home</Link>
          {' / '}
          <Link to="/blog" className="hover:text-[#9C2FF1]">Blog</Link>
          {' / '}
          <span className="text-[#0B0B0D] font-medium">{post.title}</span>
        </nav>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9C2FF1]">
          {post.category}
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold leading-tight text-[#0B0B0D]">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B6870]">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            {BLOG_AUTHOR.name} — {BLOG_AUTHOR.role}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            Published {post.publishedAt}
          </span>
          {post.updatedAt && post.updatedAt !== post.publishedAt && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              Updated {post.updatedAt}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {readingMinutesOf(post)} min read
          </span>
        </div>
        <p className="mt-6 text-lg leading-relaxed text-[#333]">{post.description}</p>
        {post.sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
              {s.heading}
            </h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className="mt-3 text-[15px] leading-7 text-[#333]">
                {p}
              </p>
            ))}
          </section>
        ))}
        {post.faqs && post.faqs.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
              Frequently asked questions
            </h2>
            <div className="mt-4 grid gap-4">
              {post.faqs.map((f) => (
                <div
                  key={f.q}
                  className="rounded-xl border border-[#E9E9EC] bg-white p-4"
                >
                  <h3 className="text-sm font-bold text-[#0B0B0D]">{f.q}</h3>
                  <p className="mt-1.5 text-sm text-[#444] leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3 py-1 text-xs text-[#444]"
            >
              <Tag className="w-3 h-3" aria-hidden="true" /> {t}
            </span>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-6">
          <h2 className="font-display text-lg font-bold">
            Need this built for your business?
          </h2>
          <p className="mt-2 text-sm text-[#444] leading-relaxed">
            INMY builds the systems described here — mobile apps, web platforms,
            AI integration and business automation. Talk to us about your
            workflow.
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#0B0B0D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1F1F23]"
          >
            Contact INMY <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
      {related.length > 0 && (
        <section className="border-t border-[#E9E9EC] bg-[#F7F7F9] py-12">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <h2 className="font-display text-lg font-bold mb-5">Related articles</h2>
            <ul className="grid gap-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    to={`/blog/${r.slug}`}
                    className="block rounded-xl border border-[#E9E9EC] bg-white p-4 hover:border-[#9C2FF1]/60"
                  >
                    <span className="text-xs text-[#6B6870]">{r.category}</span>
                    <span className="block mt-1 text-sm font-semibold text-[#0B0B0D]">
                      {r.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#9C2FF1] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All articles
        </Link>
      </div>
      <p className="sr-only">{COMPANY_INFO.name} engineering blog article.</p>
    </main>
  );
};
