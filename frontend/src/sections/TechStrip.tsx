import React from 'react';
import { TECH_STRIP_ITEMS } from '../data/company';

export const TechStrip: React.FC = () => {
  const repeated = [...TECH_STRIP_ITEMS, ...TECH_STRIP_ITEMS];

  return (
    <section
      aria-label="Technology Domains"
      className="border-b border-[#E9E9EC] bg-[#F7F7F9] py-4 overflow-hidden"
    >
      <div className="animate-belt items-center">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center shrink-0">
            <span className="px-6 text-xs sm:text-sm font-medium tracking-wide text-[#0B0B0D] whitespace-nowrap">
              {item}
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full bg-[#9C2FF1]/60 shrink-0"
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </section>
  );
};
