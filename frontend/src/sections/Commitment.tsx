import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { COMMITMENT_ITEMS } from '../data/company';
import { SectionHeading } from '../components/SectionHeading';

export const Commitment: React.FC = () => {
  return (
    <section
      id="commitment"
      className="py-20 sm:py-24 bg-white border-b border-[#E9E9EC]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="Our Commitment"
          title="Built on Creativity, Engineering and Collaboration."
          description="Every project and research initiative at INMY is guided by clear engineering principles rather than short-term hype."
        />

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {COMMITMENT_ITEMS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="rounded-xl border border-[#E9E9EC] bg-[#F7F7F9]/60 p-6 transition-colors duration-200 hover:bg-[#F5EEFF] hover:border-[#9C2FF1]/40"
            >
              <CheckCircle2 className="w-5 h-5 text-[#9C2FF1] mb-4" />
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#6B6870] leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
