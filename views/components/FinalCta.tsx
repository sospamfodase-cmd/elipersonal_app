import React from 'react';

interface FinalCtaProps {
  onNavigateToLogin: () => void;
  whatsappLink: string;
}

const FinalCta: React.FC<FinalCtaProps> = ({ onNavigateToLogin, whatsappLink }) => {
  return (
    <section
      id="join"
      className="py-32 md:py-40 bg-[#050505] relative overflow-hidden flex flex-col items-center text-center px-4 border-t border-white/5"
    >
      <div id="planos" className="absolute -top-24" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-brand-600/20 via-[#050505] to-[#050505]" />

      <div className="relative z-10 max-w-4xl space-y-8">
        <h2 className="font-display font-black text-4xl md:text-8xl text-white uppercase leading-[0.9] tracking-tighter">
          A hora de mudar <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-brand-400">
            &#201; agora
          </span>
        </h2>
        <p className="text-base md:text-xl text-gray-400 max-w-2xl mx-auto font-sans">
          N&#227;o espere a pr&#243;xima segunda-feira. Comece hoje a construir a
          melhor vers&#227;o de voc&#234; mesmo com acompanhamento profissional.
        </p>

        <div className="pt-8 flex flex-col items-center gap-5">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-8 py-4 md:px-12 md:py-6 bg-white text-black hover:bg-brand-500 hover:text-white font-display font-bold text-lg md:text-2xl uppercase rounded-full shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(41,112,255,0.6)] transition-all duration-300 transform hover:-translate-y-1"
          >
            Garantir minha vaga
          </a>
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="inline-flex items-center justify-center px-8 py-3 md:px-10 md:py-4 rounded-full border border-white/20 text-white font-bold uppercase tracking-wider hover:border-brand-500 hover:text-brand-500 transition-colors"
          >
            Entrar na &#225;rea do aluno
          </button>
          <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">
            Vagas limitadas para este m&#234;s
          </p>
        </div>
      </div>
    </section>
  );
};

export default FinalCta;
