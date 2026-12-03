import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  titleMuted?: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  titleMuted,
  description,
  align = 'left',
  className = '',
}) => {
  const alignment =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col max-w-2xl ${alignment} ${className}`}
    >
      {eyebrow && (
        <div className="inline-flex items-center gap-2.5 mb-4">
          <span className="h-px w-5 bg-[#D6D6DA]" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B6870]">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#0B0B0D] leading-[1.12]">
        <span>{title}</span>
        {titleMuted && (
          <span className="text-[#9A9BA1] font-semibold"> {titleMuted}</span>
        )}
      </h2>
      {description && (
        <p className="mt-4 text-base text-[#6B6870] leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
};
