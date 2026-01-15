import React from 'react';
import { motion } from 'framer-motion';

const Marquee: React.FC = () => {
  const texts = [
    "CONSULTORIA ONLINE", "ELI PERSONAL", "RESULTADOS REAIS", "HIGH PERFORMANCE",
    "CONSULTORIA ONLINE", "ELI PERSONAL", "RESULTADOS REAIS", "HIGH PERFORMANCE"
  ];

  return (
    <div className="w-full bg-[#050505] border-y border-white/5 py-8 overflow-hidden flex relative z-20">
      <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#050505] to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#050505] to-transparent z-10" />
      
      <motion.div 
        className="flex gap-16 whitespace-nowrap items-center"
        animate={{ x: [0, -1200] }}
        transition={{ 
          repeat: Infinity, 
          ease: "linear", 
          duration: 30 
        }}
      >
        {texts.map((text, i) => (
          <div key={i} className="flex items-center gap-16">
            <span className="font-display font-bold text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-white/40 to-white/10 uppercase tracking-tighter">
              {text}
            </span>
            <div className="w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_10px_#2970ff]" />
          </div>
        ))}
        {texts.map((text, i) => (
          <div key={`dup-${i}`} className="flex items-center gap-16">
            <span className="font-display font-bold text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-b from-white/40 to-white/10 uppercase tracking-tighter">
              {text}
            </span>
            <div className="w-2 h-2 rounded-full bg-brand-500 shadow-[0_0_10px_#2970ff]" />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default Marquee;
