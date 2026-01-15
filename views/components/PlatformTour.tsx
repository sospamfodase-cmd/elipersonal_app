import React from 'react';
import { Play } from 'lucide-react';

const PlatformTour: React.FC = () => {
  return (
    <section className="py-20 md:py-24 bg-[#0a0a0c] flex justify-center border-y border-white/5">
      <div className="max-w-6xl w-full px-4">
        <div className="flex flex-col items-center text-center mb-12 space-y-4">
          <h2 className="font-display font-bold text-2xl md:text-4xl uppercase">
            Por dentro da plataforma
          </h2>
          <p className="text-gray-400 max-w-xl text-sm md:text-base">
            Veja como funciona a metodologia que vai transformar seu f&#237;sico.
          </p>
        </div>

        <div className="aspect-video w-full bg-zinc-900 rounded-[1.5rem] md:rounded-[2rem] overflow-hidden border border-white/10 relative group cursor-pointer shadow-2xl">
          <img
            src="https://images.unsplash.com/photo-1579758629938-03607ccdbaba?q=80&w=2000&auto=format&fit=crop"
            alt="Tour pelo aplicativo"
            className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-all duration-500 scale-100 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-80" />

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-brand-500 rounded-full flex items-center justify-center pl-2 shadow-[0_0_50px_rgba(41,112,255,0.4)] group-hover:scale-110 group-hover:bg-white group-hover:text-black transition-all duration-300">
              <Play className="w-10 h-10 fill-current" />
            </div>
          </div>

          <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
            <div>
              <span className="text-brand-500 font-bold uppercase tracking-widest text-xs mb-2 block">
                Exclusive Content
              </span>
              <p className="font-display font-bold text-3xl uppercase text-white">
                Tour pelo Aplicativo
              </p>
            </div>
            <span className="hidden md:block px-4 py-2 bg-white/10 backdrop-blur rounded-lg text-sm font-bold border border-white/10">
              02:45 min
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformTour;
