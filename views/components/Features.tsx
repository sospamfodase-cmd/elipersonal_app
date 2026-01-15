import React from 'react';
import { Smartphone, Users, MessageSquare, TrendingUp } from 'lucide-react';

const features = [
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Evolução Monitorada",
    desc: "Acompanhamento mensal com gráficos de progresso e ajustes precisos no protocolo."
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Comunidade VIP",
    desc: "Acesso a grupos exclusivos, desafios mensais e network com outros alunos."
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    title: "Suporte Premium",
    desc: "Canal direto para tirar dúvidas sobre execução, substituições e dieta."
  },
  {
    icon: <Smartphone className="w-6 h-6" />,
    title: "App Exclusivo",
    desc: "Treinos com vídeos explicativos, dieta calculada e check-ins na palma da mão."
  }
];

const Features: React.FC = () => {
  return (
    <section id="metodo" className="py-24 md:py-32 bg-[#050505] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[800px] h-[800px] bg-brand-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20 items-center">
        
        {/* Left: Phone Image mockup */}
        <div className="relative flex justify-center lg:justify-start order-2 lg:order-1">
          <div className="relative w-[280px] sm:w-[320px] h-[560px] sm:h-[640px] bg-[#0a0a0c] rounded-[3rem] sm:rounded-[3.5rem] border-[6px] sm:border-[8px] border-[#1a1a1c] shadow-2xl overflow-hidden flex flex-col z-10">
            {/* Fake App UI - Header com aluno */}
            <div className="bg-gradient-to-b from-[#1a1a1c] to-[#0a0a0c] p-5 pt-8 sm:p-6 sm:pt-10 flex justify-between items-center border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 overflow-hidden flex items-center justify-center text-xs text-gray-300">
                  AP
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Aluno</p>
                  <p className="text-sm font-semibold text-white">André Pereira</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">Objetivo</p>
                <p className="text-xs font-semibold text-brand-400">Definição Muscular</p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-5 sm:gap-6">
              {/* Card de progresso semanal */}
              <div className="w-full h-36 sm:h-40 bg-gradient-to-br from-brand-900 to-brand-950 rounded-2xl border border-brand-500/20 p-4 sm:p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-brand-500/20 blur-2xl rounded-full"></div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-[10px] text-brand-200 uppercase tracking-wide">Semana 6 de 12</p>
                    <p className="text-sm sm:text-base font-semibold text-white">Progresso do Projeto</p>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-brand-400 bg-black/40 px-2 py-1 rounded-full border border-brand-500/40">
                    78% concluído
                  </span>
                </div>
                <div className="w-full h-2.5 bg-brand-900/60 rounded-full overflow-hidden">
                  <div className="w-4/5 h-full bg-gradient-to-r from-brand-400 to-brand-500 rounded-full"></div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-gray-300">
                  <span>Treinos da semana: 4/5</span>
                  <span>Check-ins enviados: 3</span>
                </div>
              </div>

              {/* Lista de treinos do dia */}
              {[
                { dia: "HOJE", titulo: "Treino A - Peito e Tríceps", status: "Pendente", cor: "bg-amber-500/20 text-amber-300" },
                { dia: "AMANHÃ", titulo: "Treino B - Costas e Bíceps", status: "Agendado", cor: "bg-sky-500/20 text-sky-300" },
              ].map((treino, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-900/40 border border-white/5"
                >
                  <div className="w-11 h-11 rounded-xl bg-zinc-800/70 flex items-center justify-center text-[10px] font-semibold text-gray-300 uppercase">
                    {treino.dia}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-white mb-1">{treino.titulo}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-gray-400">Duração estimada: 45min</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border border-white/10 ${treino.cor}`}>
                        {treino.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Floating Success Notification */}
            <div className="absolute top-[455px] left-[13px] w-[92%] bg-white/10 backdrop-blur-xl p-3.5 sm:p-4 rounded-2xl border border-white/10 shadow-xl animate-float">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs">
                  ✓
                </div>
                <div>
                  <p className="text-[11px] text-gray-300">Parabéns, André!</p>
                  <p className="text-xs sm:text-sm font-semibold text-white">Treino de hoje concluído com sucesso.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Elements around phone */}
          <div className="absolute -inset-4 bg-gradient-to-tr from-brand-500/20 to-transparent rounded-[4rem] blur-xl -z-10"></div>
        </div>

        {/* Right: Content */}
        <div className="flex flex-col gap-10 order-1 lg:order-2">
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-500 font-bold tracking-widest uppercase text-xs">
              O MÉTODO ELI
            </span>
            <h2 className="font-display font-bold text-4xl md:text-5xl lg:text-6xl text-white uppercase leading-[1.05]">
              TECNOLOGIA ALIADA <br />
              <span className="text-brand-500">AO SEU</span> ESFORÇO
            </h2>
            <p className="text-gray-400 text-lg font-sans leading-relaxed max-w-md">
              Não é apenas um treino em PDF. É uma plataforma completa de gestão
              de resultados físicos.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-zinc-900/30 p-6 rounded-3xl border border-white/5 hover:border-brand-500/30 hover:bg-zinc-900/50 transition-all duration-300 group">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-brand-500 group-hover:text-white text-gray-300 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="font-display font-bold text-lg text-white uppercase mb-2 group-hover:text-brand-400 transition-colors">{feature.title}</h3>
                <p className="text-sm text-gray-500 font-sans leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default Features;
