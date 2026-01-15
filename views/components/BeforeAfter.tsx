import React from 'react';

const transformations = [
  {
    title: "Definição Muscular",
    time: "90 Dias",
    img: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2940&auto=format&fit=crop", 
    label: "Cutting"
  },
  {
    title: "Ganho de Massa",
    time: "30 Dias",
    img: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=2940&auto=format&fit=crop",
    label: "Bulking"
  },
  {
    title: "Definição Extrema",
    time: "90 Dias",
    img: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?q=80&w=1000&auto=format&fit=crop",
    label: "Cutting"
  }
];

const BeforeAfter: React.FC = () => {
  return (
    <section id="resultados" className="py-24 md:py-32 bg-[#050505] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        <div className="flex flex-col items-center text-center mb-12 md:mb-20 gap-3 md:gap-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-6xl text-white uppercase tracking-tight leading-tight">
            RESULTADOS <br className="hidden sm:block" />
            <span className="text-brand-500">COMPROVADOS</span>
          </h2>
          <p className="font-sans text-gray-400 max-w-xl sm:max-w-2xl text-sm sm:text-base md:text-lg">
            Pessoas reais. Rotinas reais. Resultados extraordinários através do
            método Eli Personal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {transformations.map((item, idx) => (
            <div
              key={idx}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl md:rounded-3xl bg-zinc-900 border border-white/5"
            >
              <img 
                src={item.img} 
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-60 group-hover:opacity-100 grayscale group-hover:grayscale-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90" />
              
              <div className="absolute bottom-0 left-0 w-full p-5 sm:p-6 md:p-8 flex flex-col gap-2.5 sm:gap-3 translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="h-px w-6 sm:w-8 bg-brand-500"></div>
                  <span className="text-brand-500 font-bold uppercase text-[10px] sm:text-xs tracking-widest">
                    {item.label}
                  </span>
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase leading-tight">
                  {item.title}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 opacity-0 group-hover:opacity-100 transition-opacity delay-100 duration-300">
                  <span className="text-white font-sans text-xs sm:text-sm">
                    Tempo de projeto:
                  </span>
                  <span className="px-2 py-0.5 bg-white/10 rounded text-[10px] sm:text-xs font-bold text-white border border-white/10">
                    {item.time}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BeforeAfter;
