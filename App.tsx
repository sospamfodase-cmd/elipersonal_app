
import React, { useState, useEffect } from 'react';
import { Login } from './views/Login';
import { Landing } from './views/Landing';
import { Layout } from './components/Layout';
import { TrainerDashboard } from './components/TrainerDashboard';
import { StudentDashboard } from './components/StudentDashboard';
import { User, Student, Trainer } from './types';
import { authService, trainerService, studentService } from './services/dbService';

type ViewState = 'LANDING' | 'LOGIN' | 'APP' | 'LOADING';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>('LOADING');
  const [user, setUser] = useState<User | null>(null);
  
  // Dados completos carregados do BD
  const [trainerData, setTrainerData] = useState<Trainer | null>(null);
  const [studentData, setStudentData] = useState<Student | null>(null);

  const [currentAppView, setCurrentAppView] = useState('dashboard');

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
            await loadFullData(currentUser);
            setViewState('APP');
        } else {
            setViewState('LANDING');
        }
    } catch (error) {
        console.error("Session check failed", error);
        setViewState('LANDING');
    }
  };

  const loadFullData = async (basicUser: User) => {
      setUser(basicUser);
      try {
          if (basicUser.role === 'TRAINER') {
              // Carregar alunos E planos
              const students = await trainerService.getStudents(basicUser.id);
              const plans = await trainerService.getPlans(basicUser.id);
              setTrainerData({ ...basicUser, students, plans } as Trainer);
          } else {
              const sData = await studentService.getDashboardData(basicUser.id);
              if (sData) {
                  setStudentData(sData);
              } else {
                  // Fallback: se não conseguir carregar dados detalhados, cria um objeto vazio
                  console.warn("Dados detalhados não encontrados, carregando perfil básico.");
                  setStudentData({
                      ...basicUser,
                      birthDate: '',
                      phone: '',
                      goals: '',
                      subscription: { 
                          planName: 'Gratuito', 
                          value: 0, 
                          startDate: new Date().toISOString(), 
                          endDate: new Date().toISOString(), 
                          isActive: true 
                      },
                      workouts: [],
                      progressions: [],
                      logs: [],
                      anamnesis: []
                  } as Student);
              }
          }
      } catch (error) {
          console.error("Erro fatal ao carregar dados:", error);
      }
  };

  const handleLoginSuccess = async (loggedInUser: User) => {
    setViewState('LOADING');
    await loadFullData(loggedInUser);
    setViewState('APP');
    setCurrentAppView('dashboard');
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setTrainerData(null);
    setStudentData(null);
    setViewState('LANDING');
    setCurrentAppView('dashboard');
  };

  if (viewState === 'LOADING') {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );
  }

  if (viewState === 'LANDING') {
    return <Landing onNavigateToLogin={() => setViewState('LOGIN')} />;
  }

  if (viewState === 'LOGIN') {
    return <Login onLoginSuccess={handleLoginSuccess} onBack={() => setViewState('LANDING')} />;
  }

  if (user && viewState === 'APP') {
    return (
      <Layout 
        role={user.role} 
        currentView={currentAppView} 
        onChangeView={setCurrentAppView}
        onLogout={handleLogout}
        userName={user.name}
        userAvatar={user.avatar}
      >
        {user.role === 'TRAINER' && trainerData ? (
          <TrainerDashboard 
            trainer={trainerData} 
            currentSubView={currentAppView}
            onChangeView={setCurrentAppView}
            // Passar função de refresh para recarregar dados após updates
            onRefreshData={() => loadFullData(user)}
          />
        ) : user.role === 'STUDENT' && studentData ? (
          <StudentDashboard 
            student={studentData} 
            currentSubView={currentAppView} 
            onRefreshData={() => loadFullData(user)}
          />
        ) : (
             <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <p className="mb-4">Erro ao carregar dados do usuário.</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Tentar Novamente
                </button>
             </div>
        )}
      </Layout>
    );
  }

  return <div>Algo deu errado.</div>;
};

export default App;
