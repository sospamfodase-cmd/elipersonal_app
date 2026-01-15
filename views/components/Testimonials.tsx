import React from 'react';
import { Star, Quote } from 'lucide-react';

const reviews = [
  {
    name: "Érika Prado",
    role: "Perdeu 8kg em 3 meses",
    text: "Vocês que montam meu treino e minha dieta são 10, não tenho o que reclamar. Nunca gastei tanto com comida saudável, mas é por um bem maior.",
    img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Tiago Mello",
    role: "Ganhou 7kg de massa",
    text: "Nada a reclamar, só parabenizar pela estrutura. Comecei vai fazer 4 meses, com 47kg, hoje já estou batendo 54kg. Pra mim é ótimo!",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Lorena Bastos",
    role: "Definição muscular",
    text: "A adaptação está indo muito bem. O protocolo é muito bom, estou amando e pensando em participar do próximo projeto de definição.",
    img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop"
  },
  {
    name: "Renan Castilho",
    role: "Melhor físico em 2 anos",
    text: "Não tive nenhuma dificuldade, estou amando meu treino. Em 2 anos de treino, esse está sendo meu melhor físico sem dúvidas.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
  }
];

const Testimonials: React.FC = () => {
  return (
    <section className="py-32 bg-[#050505] relative overflow-hidden">
      {/* Decoration */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <div className="space-y-4 max-w-2xl">
                <span className="text-brand-500 font-bold uppercase text-xs tracking-widest">Feedback</span>
                <h2 className="font-display font-bold text-4xl md:text-5xl text-white uppercase leading-tight">
                    O QUE DIZEM NOSSOS <br />
                    <span className="text-zinc-600">ATLETAS</span>
                </h2>
            </div>
            <div className="flex gap-2">
                <div className="w-12 h-1 bg-brand-500 rounded-full"></div>
                <div className="w-2 h-1 bg-zinc-800 rounded-full"></div>
                <div className="w-2 h-1 bg-zinc-800 rounded-full"></div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((review, idx) => (
            <div key={idx} className="bg-zinc-900/20 backdrop-blur-sm border border-white/5 p-8 rounded-3xl flex flex-col justify-between hover:border-brand-500/30 hover:bg-zinc-900/40 transition-all duration-300 group">
              <div className="space-y-6">
                <Quote className="w-8 h-8 text-brand-500/20 fill-current" />
                <p className="text-gray-300 text-sm leading-relaxed font-sans">
                  "{review.text}"
                </p>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/5 flex items-center gap-4">
                <img src={review.img} alt={review.name} className="w-12 h-12 rounded-full object-cover border-2 border-zinc-800 group-hover:border-brand-500 transition-colors" />
                <div>
                  <h4 className="font-display font-bold text-white text-base uppercase">{review.name}</h4>
                  <p className="text-xs text-brand-500 font-bold uppercase tracking-wider">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonials;
