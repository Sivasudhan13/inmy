import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CareerRole } from '../data/careers';
import { buildCareerMailto } from '../utils/mailto';
import { Button } from './Button';

interface CareerCardProps {
  role: CareerRole;
}

export const CareerCard: React.FC<CareerCardProps> = ({ role }) => {
  return (
    <article className="group flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-xl border border-[#E9E9EC] bg-white p-5 sm:p-6 transition-colors duration-200 hover:border-[#9C2FF1]/40 hover:bg-[#F5EEFF]">
      <div className="space-y-1.5 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-[#9C2FF1]">
            {role.department}
          </span>
          <span className="text-[#D6D6DA]">•</span>
          <span className="text-xs text-[#6B6870]">{role.employmentType}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
          {role.title}
        </h3>

        <p className="text-sm text-[#6B6870] leading-relaxed">
          {role.description}
        </p>
      </div>

      <div className="shrink-0">
        <Button
          href={buildCareerMailto(role.title)}
          variant="outline"
          size="md"
          ariaLabel={`Apply Now for ${role.title}`}
        >
          <span>Apply Now</span>
          <ArrowUpRight className="w-4 h-4" />
        </Button>
      </div>
    </article>
  );
};
