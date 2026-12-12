import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PORTFOLIO_CATEGORIES } from '../data/projects';

export const CaseStudiesPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);
  return (
    <main className="bg-white text-[#0B0B0D]">
      <section className="border-b border-[#E9E9EC] bg-[#F7F7F9] py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9C2FF1] mb-3">
            Case Studies
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            How INMY engineers systems
          </h1>
          <p className="mt-4 max-w-2xl text-[#444] leading-relaxed">
            Engineering profiles of the systems we build, grouped by category.
            Client identities stay confidential unless a client has agreed to be
            named — so these pages describe the problem shape, the engineering
            approach and the capabilities delivered, not invented metrics.
          </p>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <ul className="grid gap-5 sm:grid-cols-2">
            {PORTFOLIO_CATEGORIES.map((c) => (
              <li
                key={c.id}
                className="rounded-2xl border border-[#E9E9EC] bg-white p-6 hover:border-[#9C2FF1]/60 transition-colors"
              >
                <div className="text-xs text-[#6B6870]">
                  {c.code} · {c.techCategory}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold leading-snug">
                  {c.category}
                </h2>
                <p className="mt-2 text-sm text-[#444] leading-relaxed">
                  {c.description}
                </p>
                <Link
                  to={`/projects/${c.id}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#9C2FF1] hover:underline"
                >
                  Read the engineering profile <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
};
