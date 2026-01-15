import React from 'react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeroProps {
  whatsappLink: string;
}

const Hero: React.FC<HeroProps> = ({ whatsappLink }) => {
  return (
    <section className="relative min-h-screen flex items-start md:items-center justify-center overflow-hidden pt-28 pb-16 px-4">
      {/* Background with advanced gradient overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#050505]/80 to-[#050505] z-10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-500/10 via-transparent to-transparent z-10 opacity-50" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto text-left md:text-center flex flex-col items-center gap-10">
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-start md:items-center gap-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md hover:border-brand-500/30 transition-colors cursor-default">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
            <span className="text-xs font-bold tracking-widest text-gray-300 uppercase">Consultoria Online Premium</span>
          </div>
          
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-7xl lg:text-8xl text-white uppercase leading-[0.95] sm:leading-[0.9] tracking-tighter">
            Construa seu<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 via-brand-400 to-white">Corpo dos sonhos</span>
          </h1>
        </motion.div>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-sans text-base sm:text-lg md:text-xl text-gray-400 max-w-xl sm:max-w-2xl leading-relaxed"
        >
          Metodologia validada por centenas de alunos. Treino personalizados para sua rotina, objetivo e biotipo.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex w-full flex-col sm:flex-row gap-4 justify-center"
        >
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-brand-500 text-white rounded-full overflow-hidden transition-all duration-300 hover:scale-[1.02] sm:hover:scale-105 shadow-[0_0_40px_-10px_rgba(41,112,255,0.5)] hover:shadow-[0_0_60px_-10px_rgba(41,112,255,0.7)] w-full sm:w-auto"
          >
            <span className="font-display font-bold text-base sm:text-lg uppercase tracking-wide relative z-10">
              Começar Agora
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-brand-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <ArrowUpRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </a>

          <a 
            href="#metodo" 
            className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white/5 hover:bg-white/10 text-white rounded-full backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300 w-full sm:w-auto"
          >
            <span className="font-sans font-semibold text-xs sm:text-sm uppercase tracking-wide">
              Conhecer Método
            </span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </motion.div>

      </div>
    </section>
  );
};

export default Hero;
