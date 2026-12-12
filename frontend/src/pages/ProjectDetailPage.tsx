import React, { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';
import { getPortfolioCategory } from '../data/projects';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = slug ? getPortfolioCategory(slug) : undefined;
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);
  if (!category) return <Navigate to="/projects" replace />;
  return (
    <main className="bg-white text-[#0B0B0D]">
      <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-[#6B6870] mb-6">
          <Link to="/" className="hover:text-[#9C2FF1]">Home</Link>
          {' / '}
          <Link to="/projects" className="hover:text-[#9C2FF1]">Projects</Link>
          {' / '}
          <span className="text-[#0B0B0D] font-medium">{category.category}</span>
        </nav>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9C2FF1]">
          {category.code} — Engineering profile
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold leading-tight">
          {category.category}
        </h1>
        <p className="mt-2 text-sm text-[#6B6870]">{category.techCategory}</p>
        <p className="mt-6 text-lg leading-relaxed text-[#333]">
          {category.description}
        </p>
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">What this work involves</h2>
          <ul className="mt-4 grid gap-3">
            {category.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2.5 rounded-xl border border-[#E9E9EC] bg-white p-4"
              >
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#9C2FF1] shrink-0" aria-hidden="true" />
                <span className="text-sm text-[#333] leading-relaxed">{h}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-8 rounded-2xl border border-[#E9E9EC] bg-[#F7F7F9] p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <ShieldCheck className="w-4 h-4 text-[#9C2FF1]" aria-hidden="true" />
            Confidentiality note
          </h2>
          <p className="mt-2 text-sm text-[#444] leading-relaxed">
            {category.scopeNote} We publish engineering profiles rather than
            client-identifying case studies unless a client has explicitly agreed
            to be named.
          </p>
        </section>
        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Layers className="w-4 h-4 text-[#9C2FF1]" aria-hidden="true" />
            Related services
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {[
              { label: 'Mobile App Development', to: '/services/mobile-app-development' },
              { label: 'Web Development', to: '/services/web-development' },
              { label: 'AI Development', to: '/services/ai-development' },
              { label: 'Custom Software Development', to: '/services/custom-software-development' },
              { label: 'Business Automation', to: '/services/business-automation' },
            ].map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="inline-block rounded-full border border-[#E9E9EC] bg-white px-4 py-1.5 text-xs font-semibold hover:border-[#9C2FF1]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <div className="mt-10 rounded-2xl border border-[#E9E9EC] bg-[#0B0B0D] text-white p-6">
          <h2 className="font-display text-lg font-bold">Build something like this</h2>
          <p className="mt-2 text-sm text-white/70 leading-relaxed">
            If your business needs a system in this category, tell us the
            workflow you want to improve.
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#9C2FF1] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8a1fe0]"
          >
            Contact INMY <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </main>
  );
};
