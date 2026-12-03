import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { COMPANY_INFO } from '../data/company';

interface FounderCardProps {
  ctaLabel?: string;
  ctaTo?: string;
  ctaHref?: string;
  className?: string;
}

export const FounderCard: React.FC<FounderCardProps> = ({
  ctaLabel = 'Connect With Founder',
  ctaTo,
  ctaHref = COMPANY_INFO.contact.emailHref,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative w-full max-w-[300px] mx-auto aspect-[3/4] rounded-[28px] overflow-hidden border border-[#E9E9EC] bg-[#F7F7F9] shadow-[0_20px_48px_rgba(11,11,13,0.12)] ${className}`}
    >
      {/* Full-bleed Studio Portrait */}
      <img
        src="/founder-sivasuthan.jpg"
        alt={`${COMPANY_INFO.founder.name} — ${COMPANY_INFO.founder.designation}`}
        className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />

      {/* Soft Atmospheric Lavender-to-Dark Fade Scrim */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0B0B0D]/90 via-[#352673]/55 to-transparent"
        aria-hidden="true"
      />

      {/* Bottom Frosted Glass Overlay Content */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col items-center text-center">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F3E6FC]/90 mb-1">
          INMY Leadership
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          {COMPANY_INFO.founder.name}
        </h3>
        <p className="text-xs font-medium text-white/80 mt-0.5 mb-4">
          {COMPANY_INFO.founder.designation}
        </p>

        {ctaTo ? (
          <Link
            to={ctaTo}
            className="w-full rounded-full bg-white/95 hover:bg-[#F5EEFF] text-[#0B0B0D] text-xs sm:text-sm font-semibold py-2.5 px-5 shadow-md transition-colors duration-200 backdrop-blur-md"
          >
            {ctaLabel}
          </Link>
        ) : (
          <a
            href={ctaHref}
            className="w-full rounded-full bg-white/95 hover:bg-[#F5EEFF] text-[#0B0B0D] text-xs sm:text-sm font-semibold py-2.5 px-5 shadow-md transition-colors duration-200 backdrop-blur-md"
          >
            {ctaLabel}
          </a>
        )}
      </div>
    </motion.div>
  );
};
