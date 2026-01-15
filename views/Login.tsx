
import React, { useState } from 'react';
import { User, Role } from '../types';
import { Dumbbell, ShieldCheck, Mail, Lock, ArrowRight, ArrowLeft, AlertCircle, User as UserIcon, Info } from 'lucide-react';
import { authService } from '../services/dbService';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onBack: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onBack }) => {
  const [role, setRole] = useState<Role>('STUDENT'); // UI Toggle state
  const [isRegistering, setIsRegistering] = useState(false);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
        if (isRegistering) {
            // REGISTER FLOW (Sempre TRAINER no cadastro público)
            const { user, error: authError } = await authService.signUp(email, password, name, 'TRAINER');
            if (authError) {
                setError(authError);
            } else if (user) {
                onLoginSuccess(user);
            } else {
                setError('Cadastro realizado! Verifique seu e-mail para confirmar a conta.');
                setIsRegistering(false);
            }
        } else {
            // LOGIN FLOW
            const { user, error: authError } = await authService.login(email, password);
            
            if (authError || !user) {
                setError(authError || 'Falha na autenticação');
            } else {
                if (user.role !== role) {
                    console.warn(`Usuário é ${user.role} mas tentou logar na aba ${role}.`);
                    // Opcional: Impedir login se a role não bater, mas geralmente deixamos passar se as credenciais estão certas
                }
                onLoginSuccess(user);
            }
        }
    } catch (err) {
        setError('Ocorreu um erro inesperado.');
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const toggleMode = () => {
      const nextIsRegistering = !isRegistering;
      setIsRegistering(nextIsRegistering);
      setError('');
      setName('');
      setPassword('');
      
      // Lógica de Role ao trocar de tela
      if (nextIsRegistering) {
          setRole('TRAINER'); // Cadastro público é só para Trainer
      } else {
          setRole('STUDENT'); // Login volta pro padrão Aluno
      }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[150px]"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600 rounded-full blur-[150px]"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden z-10 animate-fade-in relative">
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="p-8 pt-12">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                {isRegistering ? 'Criar Conta Profissional' : 'Bem-vindo de volta'}
            </h1>
            <p className="text-slate-500 text-sm">
                {isRegistering ? 'Comece a gerenciar seus alunos hoje.' : 'Faça login para acessar sua conta.'}
            </p>
          </div>

          {/* Toggle de Role APENAS no Login */}
          {!isRegistering && (
            <div className="flex p-1 bg-slate-100 rounded-xl mb-8">
                <button
                onClick={() => { setRole('STUDENT'); setError(''); }}
                className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-bold transition-all ${
                    role === 'STUDENT' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
                >
                <Dumbbell className="w-4 h-4 mr-2" /> Sou Aluno
                </button>
                <button
                onClick={() => { setRole('TRAINER'); setError(''); }}
                className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-bold transition-all ${
                    role === 'TRAINER' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
                >
                <ShieldCheck className="w-4 h-4 mr-2" /> Sou Personal
                </button>
            </div>
          )}

          {/* Aviso Informativo no Cadastro */}
          {isRegistering && (
             <div className="mb-8 bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start">
                <Info className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                <div>
                    <h3 className="text-sm font-bold text-blue-900">Atenção, Aluno:</h3>
                    <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                        Se você é aluno, <b>não crie conta aqui</b>. Seu treinador criará seu acesso e enviará para seu e-mail.
                    </p>
                </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {isRegistering && (
                <div className="animate-fade-in">
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 ml-1">Nome Completo</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="Seu nome"
                    />
                </div>
                </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1 ml-1">E-mail</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1 ml-1">Senha</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-center font-medium">
                <AlertCircle className="w-4 h-4 mr-2" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center ${
                (role === 'TRAINER' || isRegistering)
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' 
                  : 'bg-slate-900 hover:bg-slate-800 shadow-slate-300'
              } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading 
                ? (isRegistering ? 'Cadastrando...' : 'Entrando...') 
                : (isRegistering ? 'Criar Conta de Personal' : 'Entrar na Plataforma')
              } 
              {!loading && <ArrowRight className="ml-2 w-5 h-5" />}
            </button>
          </form>


        </div>
      </div>
    </div>
  );
};
