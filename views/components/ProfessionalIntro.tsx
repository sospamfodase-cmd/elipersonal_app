import React from 'react';

const ProfessionalIntro: React.FC = () => {
  return (
    <section id="profissional" className="py-20 md:py-28 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-[1.1fr,1fr] gap-10 md:gap-16 items-center">
        <div className="relative">
          <div className="absolute -inset-6 bg-gradient-to-tr from-brand-500/20 via-transparent to-transparent rounded-[2.5rem] blur-2xl" />
          <img
            src="/imgs/elift.jpeg"
            alt="Eli Treinador"
            className="relative z-10 w-full h-[360px] md:h-[520px] object-cover rounded-[1.5rem] md:rounded-[2rem] border border-white/10 shadow-2xl"
          />
        </div>

        <div className="space-y-6">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-500 font-bold tracking-widest uppercase text-xs">
            Apresenta&#231;&#227;o do profissional
          </span>

          <div className="space-y-4">
            <h2 className="font-display font-bold text-3xl md:text-5xl uppercase text-white leading-tight">
              Eliezer <span className="text-brand-500">Eli Treinador</span>
            </h2>
            <p className="text-gray-400 text-base md:text-lg font-sans leading-relaxed">
              Bacharel em Educa&#231;&#227;o F&#237;sica, especialista em Fisiologia do
              Exerc&#237;cio e Nutri&#231;&#227;o Esportiva. Atua com Biomec&#226;nica e
              Cinesiologia, Quiropraxia e Osteopatia, Libera&#231;&#227;o Miofascial e
              Ventosa Terapia.
            </p>
          </div>

          <ul className="space-y-4 text-gray-300 font-sans text-sm md:text-base">
            <li className="flex gap-3">
              <span className="text-brand-500">•</span>
              Estrat&#233;gia personalizada para emagrecimento, hipertrofia,
              fortalecimento ou tratamento de les&#245;es.
            </li>
            <li className="flex gap-3">
              <span className="text-brand-500">•</span>
              Atendimento individual respeitando sua individualidade biol&#243;gica
              e limita&#231;&#245;es fisiol&#243;gicas.
            </li>
            <li className="flex gap-3">
              <span className="text-brand-500">•</span>
              Question&#225;rio completo e avalia&#231;&#227;o por fotos para mapear
              limita&#231;&#245;es, sono, hist&#243;rico de les&#245;es e assimetrias.
            </li>
            <li className="flex gap-3">
              <span className="text-brand-500">•</span>
              Treinos com v&#237;deos explicativos e lives semanais para d&#250;vidas
              sobre treino, alimenta&#231;&#227;o e suplementa&#231;&#227;o.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default ProfessionalIntro;
