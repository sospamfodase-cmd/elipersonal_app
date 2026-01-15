import React from 'react';
import { Role } from '../types';
import { 
  Dumbbell, 
  Users, 
  LayoutDashboard, 
  LineChart, 
  CreditCard,
  LogOut,
  PlayCircle
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  role: Role;
  currentView: string;
  onChangeView: (view: string) => void;
  onLogout: () => void;
  userName: string;
  userAvatar: string;
}

interface NavItemProps {
  view: string;
  icon: any;
  label: string;
  currentView: string;
  onChangeView: (view: string) => void;
}

// Extracted NavItem component
const NavItem: React.FC<NavItemProps> = ({ view, icon: Icon, label, currentView, onChangeView }) => (
  <button
    onClick={() => onChangeView(view)}
    className={`flex items-center w-full px-4 py-3 mb-1 text-sm font-medium transition-colors rounded-lg group ${
      currentView === view 
        ? 'bg-blue-600 text-white shadow-md' 
        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
    }`}
  >
    <Icon className={`w-5 h-5 mr-3 ${currentView === view ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
    {label}
  </button>
);

// Extracted MobileNavItem component
const MobileNavItem: React.FC<NavItemProps> = ({ view, icon: Icon, label, currentView, onChangeView }) => (
  <button
    onClick={() => onChangeView(view)}
    className={`flex flex-col items-center justify-center w-full py-2 ${
      currentView === view 
        ? 'text-blue-600' 
        : 'text-slate-400 hover:text-slate-600'
    }`}
  >
    <Icon className={`w-6 h-6 mb-1 ${currentView === view ? 'fill-current' : ''}`} strokeWidth={currentView === view ? 2.5 : 2} />
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  role, 
  currentView, 
  onChangeView, 
  onLogout,
  userName,
  userAvatar
}) => {

  const studentNavItems = [
    { view: "dashboard", icon: LayoutDashboard, label: "Inicio" },
    { view: "workouts", icon: Dumbbell, label: "Treinos" },
    { view: "progression", icon: LineChart, label: "Evolucao" },
    { view: "anamnesis", icon: PlayCircle, label: "Treinamentos" },
  ];

  const trainerNavItems = [
    { view: "dashboard", icon: LayoutDashboard, label: "Inicio" },
    { view: "students", icon: Users, label: "Alunos" },
    { view: "subscriptions", icon: CreditCard, label: "Planos" },
  ];

  const renderNavItems = (items: typeof studentNavItems, isMobile: boolean) => (
    <>
      {items.map(item => isMobile ? 
        <MobileNavItem 
          key={item.view} 
          view={item.view} 
          icon={item.icon} 
          label={item.label}
          currentView={currentView}
          onChangeView={onChangeView}
        /> : 
        <NavItem 
          key={item.view} 
          view={item.view} 
          icon={item.icon} 
          label={item.label}
          currentView={currentView}
          onChangeView={onChangeView}
        />
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Sidebar / Desktop Navigation */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100">
          <button
            onClick={() => onChangeView('dashboard')}
            className="text-left"
            aria-label="Ir para o inicio"
            type="button"
          >
            <h1 className="text-2xl font-bold text-blue-900 tracking-tight">EliPersonal</h1>
          </button>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {role === 'TRAINER' ? 'Área do Treinador' : 'Área do Aluno'}
          </span>
        </div>

        <div className="p-6 flex items-center space-x-3 bg-slate-50/50 mx-4 mt-4 rounded-xl border border-slate-100">
            <img src={userAvatar} alt="Profile" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
              <p className="text-xs text-slate-500 truncate">{role === 'TRAINER' ? 'Treinador' : 'Aluno Ativo'}</p>
            </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {role === 'TRAINER' ? renderNavItems(trainerNavItems, false) : renderNavItems(studentNavItems, false)}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={onLogout}
            className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pb-24 md:pb-8 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Mobile Top Branding (Small) */}
          <div className="md:hidden flex justify-between items-center mb-6">
             <button
               onClick={() => onChangeView('dashboard')}
               className="text-left"
               aria-label="Ir para o inicio"
               type="button"
             >
               <h1 className="text-xl font-bold text-blue-900">EliPersonal</h1>
             </button>
             <img src={userAvatar} className="w-8 h-8 rounded-full bg-slate-200" alt="Avatar" />
          </div>

          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed inset-x-0 bottom-0 bg-white/95 backdrop-blur border-t border-slate-200 flex justify-around items-center px-2 pb-[env(safe-area-inset-bottom)] z-[9999] h-16 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        {role === 'TRAINER' ? renderNavItems(trainerNavItems, true) : renderNavItems(studentNavItems, true)}
      </div>
    </div>
  );
};
