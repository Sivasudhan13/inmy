import React from 'react';
import { CAREER_ROLES } from '../data/careers';
import { SectionHeading } from '../components/SectionHeading';
import { CareerCard } from '../components/CareerCard';

export const Careers: React.FC = () => {
  return (
    <section
      id="careers"
      className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Careers"
            title="Grow With INMY."
            description="We are looking for passionate developers, designers, engineers and researchers who want to explore new technologies and build meaningful solutions."
          />

          <span className="inline-flex items-center rounded-full bg-[#F3E6FC] px-3.5 py-1.5 text-xs font-semibold text-[#352673] shrink-0 self-start lg:self-auto">
            {CAREER_ROLES.length} Open Positions
          </span>
        </div>

        <div className="mt-10 space-y-3.5">
          {CAREER_ROLES.map((role) => (
            <CareerCard key={role.id} role={role} />
          ))}
        </div>
      </div>
    </section>
  );
};
