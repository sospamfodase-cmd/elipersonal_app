import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onNavigateToLogin: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigateToLogin }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-black/60 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-[0_0_15px_rgba(41,112,255,0.3)]">
            <span className="font-display font-bold text-white text-lg">EP</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-xl tracking-tight text-white uppercase">
              ELI <span className="text-brand-500">PERSONAL</span>
            </span>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-10">
          <a href="#metodo" className="text-xs font-bold font-sans tracking-widest text-gray-400 hover:text-white transition-colors uppercase">Método</a>
          <a href="#resultados" className="text-xs font-bold font-sans tracking-widest text-gray-400 hover:text-white transition-colors uppercase">Resultados</a>
          <a href="#planos" className="text-xs font-bold font-sans tracking-widest text-gray-400 hover:text-white transition-colors uppercase">Planos</a>
          
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="group flex items-center gap-2 pl-6 border-l border-white/10"
          >
            <span className="text-sm font-bold text-white group-hover:text-brand-500 transition-colors">
              Login do Aluno
            </span>
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-brand-500 transition-all">
              <ArrowUpRight className="w-4 h-4 text-white group-hover:rotate-45 transition-transform" />
            </div>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#050505] border-b border-white/10 p-6 flex flex-col gap-6 shadow-2xl animate-in slide-in-from-top-5">
          <a href="#metodo" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-display font-bold text-white">MÉTODO</a>
          <a href="#resultados" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-display font-bold text-white">RESULTADOS</a>
          <a href="#planos" onClick={() => setIsMobileMenuOpen(false)} className="text-lg font-display font-bold text-white">PLANOS</a>
          <div className="h-px bg-white/10 w-full" />
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              onNavigateToLogin();
            }}
            className="text-center w-full bg-brand-500 py-4 rounded-xl text-white font-bold uppercase tracking-wider"
          >
            Entrar na Área do Aluno
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
