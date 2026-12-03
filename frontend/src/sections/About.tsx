import React from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ABOUT_CONTENT } from '../data/company';
import { SectionHeading } from '../components/SectionHeading';
import { FounderCard } from '../components/FounderCard';

export const About: React.FC = () => {
  return (
    <section
      id="about"
      className="py-20 sm:py-24 bg-[#F7F7F9] border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Company Overview */}
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="About Us"
              title="A Technology Company"
              titleMuted="Driven by Innovation."
            />

            <div className="mt-6 space-y-4">
              {ABOUT_CONTENT.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-base text-[#6B6870] leading-relaxed"
                >
                  {p}
                </p>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[#E9E9EC]">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B0B0D] hover:text-[#9C2FF1] transition-colors"
              >
                <span>Read our story</span>
                <Plus className="w-4 h-4 text-[#9C2FF1]" />
              </Link>
            </div>
          </div>

          {/* Right: Atmospheric Frosted Founder Card */}
          <div className="lg:col-span-5">
            <FounderCard ctaLabel="About Founder" ctaTo="/about" />
          </div>
        </div>
      </div>
    </section>
  );
};
