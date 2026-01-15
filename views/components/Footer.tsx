import React from 'react';
import { Instagram, Youtube, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/10 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 flex flex-col items-center gap-10">
        
        {/* Brand */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand-500 flex items-center justify-center mb-2">
            <span className="font-display text-black text-2xl">EP</span>
          </div>
          <h2 className="font-display text-4xl text-white uppercase">Eli Personal</h2>
          <p className="text-gray-400 text-center max-w-md font-sans">
            Transformando vidas através do fitness. Junte-se ao time que mais cresce no Brasil.
          </p>
        </div>

        {/* Socials */}
        <div className="flex gap-6">
          <a href="#" className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-white hover:bg-brand-500 hover:text-black transition-all">
            <Instagram className="w-5 h-5" />
          </a>
          <a href="#" className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-white hover:bg-brand-500 hover:text-black transition-all">
            <Youtube className="w-5 h-5" />
          </a>
          <a href="#" className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-white hover:bg-brand-500 hover:text-black transition-all">
            <Twitter className="w-5 h-5" />
          </a>
        </div>

        {/* Links */}
        <div className="flex flex-wrap justify-center gap-8 text-sm font-bold text-gray-500 uppercase tracking-wider">
          <a href="#" className="hover:text-brand-500 transition-colors">Termos de uso</a>
          <a href="#" className="hover:text-brand-500 transition-colors">Política de Privacidade</a>
          <a href="#" className="hover:text-brand-500 transition-colors">Contato</a>
        </div>

        <div className="w-full h-px bg-white/5" />

        <p className="text-xs text-gray-600 text-center font-sans">
          &copy; {new Date().getFullYear()} Eli Personal. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
