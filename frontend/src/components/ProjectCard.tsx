import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PortfolioCategory } from '../data/projects';

interface ProjectCardProps {
  item: PortfolioCategory;
  index: number;
  onSelect: (item: PortfolioCategory) => void;
}

function CategoryVisualPreview({ type }: { type: PortfolioCategory['mockupType'] }) {
  switch (type) {
    case 'mobile':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-4">
          <div className="w-28 h-36 rounded-2xl border border-[#D6D6DA] bg-white shadow-sm p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="w-6 h-1.5 rounded-full bg-[#E9E9EC]" />
              <div className="w-2 h-2 rounded-full bg-[#9C2FF1]" />
            </div>
            <div className="space-y-1.5">
              <div className="h-7 rounded-lg bg-[#F3E6FC]" />
              <div className="h-2.5 w-3/4 rounded bg-[#E9E9EC]" />
              <div className="h-2 w-1/2 rounded bg-[#F4F4F6]" />
            </div>
            <div className="h-5 rounded-md bg-[#0B0B0D]" />
          </div>
        </div>
      );
    case 'commerce':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="h-2 w-14 rounded bg-[#0B0B0D]/80" />
              <div className="h-4 w-10 rounded-full bg-[#F3E6FC]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-14 rounded-lg bg-[#F4F4F6] border border-[#E9E9EC]" />
              <div className="h-14 rounded-lg bg-[#F4F4F6] border border-[#E9E9EC]" />
            </div>
            <div className="h-3 w-full rounded bg-[#F4F4F6]" />
          </div>
        </div>
      );
    case 'booking':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#F3E6FC]" />
              <div className="h-2.5 w-24 rounded bg-[#0B0B0D]/75" />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-5 rounded ${
                    i === 2 || i === 5 ? 'bg-[#9C2FF1]/20 border border-[#9C2FF1]/40' : 'bg-[#F4F4F6]'
                  }`}
                />
              ))}
            </div>
            <div className="h-4 w-20 rounded bg-[#0B0B0D]" />
          </div>
        </div>
      );
    case 'hyperlocal':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3 relative overflow-hidden">
            <div className="grid grid-cols-3 gap-1.5 opacity-60">
              <div className="h-10 rounded bg-[#F4F4F6]" />
              <div className="h-10 rounded bg-[#F4F4F6]" />
              <div className="h-10 rounded bg-[#F4F4F6]" />
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9C2FF1]" />
                <div className="h-2 w-20 rounded bg-[#0B0B0D]/80" />
              </div>
              <div className="h-4 w-12 rounded-full bg-[#F3E6FC]" />
            </div>
          </div>
        </div>
      );
    case 'ai':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#9C2FF1]" />
              <div className="h-2 w-20 rounded bg-[#0B0B0D]/80" />
            </div>
            <div className="rounded-lg bg-[#F5EEFF] p-2 space-y-1">
              <div className="h-2 w-full rounded bg-[#9C2FF1]/25" />
              <div className="h-2 w-2/3 rounded bg-[#9C2FF1]/20" />
            </div>
            <div className="h-6 rounded-lg border border-[#E9E9EC] bg-[#F7F7F9]" />
          </div>
        </div>
      );
    case 'business':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3 space-y-2.5">
            <div className="flex gap-2">
              <div className="w-10 h-16 rounded-lg bg-[#F4F4F6]" />
              <div className="flex-1 space-y-1.5">
                <div className="h-6 rounded bg-[#F3E6FC]" />
                <div className="h-8 rounded bg-[#F7F7F9] border border-[#E9E9EC]" />
              </div>
            </div>
          </div>
        </div>
      );
    case 'research':
      return (
        <div className="h-44 w-full bg-[#F7F7F9] border-b border-[#E9E9EC] flex items-center justify-center p-5">
          <div className="w-full max-w-[230px] rounded-xl border border-[#D6D6DA] bg-white shadow-sm p-3">
            <svg viewBox="0 0 200 72" className="w-full h-20" fill="none" aria-hidden="true">
              <path
                d="M8 36 Q 28 12, 48 36 T 88 36 T 128 36 T 168 36 L 192 36"
                stroke="#9C2FF1"
                strokeWidth="2"
              />
              <path
                d="M8 36 Q 28 56, 48 36 T 88 36 T 128 36 T 168 36"
                stroke="#352673"
                strokeOpacity="0.3"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            </svg>
          </div>
        </div>
      );
  }
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  item,
  index,
  onSelect,
}) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.05 }}
      onClick={() => onSelect(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      className="group flex flex-col justify-between rounded-2xl border border-[#E9E9EC] bg-white overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:bg-[#F5EEFF]/60 hover:border-[#9C2FF1]/45 hover:shadow-[0_12px_32px_rgba(11,11,13,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9C2FF1]"
    >
      <div>
        <CategoryVisualPreview type={item.mockupType} />

        <div className="p-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-[#F5EEFF] px-2.5 py-0.5 text-[11px] font-medium text-[#352673]">
              {item.techCategory}
            </span>
            <span className="text-xs font-mono text-[#6B6870]">
              {item.code}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#0B0B0D] group-hover:text-[#9C2FF1] transition-colors">
            {item.category}
          </h3>

          <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      <div className="px-6 pb-5 pt-3 border-t border-[#E9E9EC]/80 flex items-center justify-between text-xs font-semibold text-[#0B0B0D]">
        <span>View Details</span>
        <ArrowUpRight className="w-4 h-4 text-[#6B6870] group-hover:text-[#9C2FF1] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </motion.article>
  );
};
