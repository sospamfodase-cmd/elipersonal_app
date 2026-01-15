
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Trainer, Student, Workout, Subscription, Exercise, BodyMeasurements, Progression, Plan, MethodologyDetails } from '../types';
import { 
  Users, UserPlus, DollarSign, AlertCircle, Plus, 
  BrainCircuit, Save, Trash2, ChevronLeft, Camera, Edit, 
  FilePenLine, X, TrendingUp, Search, Calendar, Check, MoreVertical,
  Settings, Mail, Phone, Lock, Eye, EyeOff, Copy, ChevronDown, ChevronUp,
  Dumbbell, CheckCircle, FileText, Activity, Ruler, ClipboardList,
  CreditCard, Briefcase, Pencil, ArrowLeft, PieChart as PieChartIcon
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area,
  PieChart, Pie, Legend, YAxis
} from 'recharts';
import { generateAIWorkout } from '../services/geminiService';
import { trainerService } from '../services/dbService';
import { NotificationPopup } from './NotificationPopup';
import { usePwaInstall } from './usePwaInstall';

interface TrainerDashboardProps {
  trainer: Trainer;
  currentSubView: string;
  onChangeView: (view: string) => void;
  onRefreshData?: () => void;
}

type SelectOption = {
  id?: string | number;
  value: string;
  label: string;
};

interface SearchableSelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  title?: string;
  searchPlaceholder?: string;
  allowCustom?: boolean;
}

const SearchableSelect = ({
    value,
    options,
    onChange,
    placeholder = 'Selecione uma opcao',
    title = 'Selecionar',
    searchPlaceholder = 'Buscar...',
    allowCustom = false
}: SearchableSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [isMobile, setIsMobile] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mediaQuery = window.matchMedia('(max-width: 640px)');
        const handleChange = () => setIsMobile(mediaQuery.matches);
        handleChange();
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        }
        mediaQuery.addListener(handleChange);
        return () => mediaQuery.removeListener(handleChange);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        setQuery('');
        const focusTimer = setTimeout(() => searchInputRef.current?.focus(), 0);
        return () => clearTimeout(focusTimer);
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen || isMobile) return;
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, isMobile]);

    const normalizedQuery = query.trim().toLowerCase();
    const filteredOptions = normalizedQuery
        ? options.filter((option) => option.label.toLowerCase().includes(normalizedQuery))
        : options;
    const exactMatch = normalizedQuery
        ? options.find((option) => option.label.toLowerCase() === normalizedQuery)
        : null;
    const showCustomOption = allowCustom && normalizedQuery && !exactMatch;
    const selectedOption = options.find((option) => option.value === value);
    const displayValue = selectedOption?.label || value;

    const handleSelect = (name: string) => {
        onChange(name);
        setIsOpen(false);
    };

    const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        if (!normalizedQuery) return;
        if (exactMatch) {
            handleSelect(exactMatch.value);
            return;
        }
        if (allowCustom) {
            handleSelect(query.trim());
        }
    };

    const listContent = (
        <div className="bg-white border border-slate-200 rounded-xl shadow-lg w-full">
            <div className="p-2 border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input
                        ref={searchInputRef}
                        className="w-full border border-slate-200 rounded-lg py-2 pl-8 pr-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        placeholder={searchPlaceholder}
                    />
                </div>
            </div>
            <div className="max-h-[60vh] sm:max-h-[300px] overflow-y-auto">
                {showCustomOption && (
                    <button
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                        onClick={() => handleSelect(query.trim())}
                    >
                        <span className="truncate">Usar "{query.trim()}"</span>
                    </button>
                )}
                {filteredOptions.map((option) => {
                    const isSelected = option.value === value;
                    return (
                        <button
                            type="button"
                            key={option.id ?? option.value}
                            className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                            onClick={() => handleSelect(option.value)}
                        >
                            <span className="flex-1 truncate">{option.label}</span>
                            {isSelected && <Check className="w-4 h-4 text-emerald-500" />}
                        </button>
                    );
                })}
                {!filteredOptions.length && !showCustomOption && (
                    <div className="px-3 py-4 text-sm text-slate-500">Nenhuma opcao encontrada.</div>
                )}
            </div>
        </div>
    );

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                className="w-full border border-slate-200 rounded-lg p-2.5 pr-9 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none text-left text-base"
                onClick={() => setIsOpen((prev) => !prev)}
            >
                <span className={`block truncate ${displayValue ? 'text-slate-900' : 'text-slate-400'}`}>
                    {displayValue || placeholder}
                </span>
            </button>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            {!isMobile && isOpen && (
                <div className="absolute left-0 right-0 mt-2 z-40">
                    {listContent}
                </div>
            )}
            {isMobile && isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3"
                    onClick={() => setIsOpen(false)}
                >
                    <div
                        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <p className="text-sm font-bold text-slate-800">{title}</p>
                            <button type="button" onClick={() => setIsOpen(false)}>
                                <X className="w-5 h-5 text-slate-400 hover:text-red-500" />
                            </button>
                        </div>
                        <div className="p-3">{listContent}</div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- MODALS ---

const AddStudentModal = ({ data, setData, onClose, onAdd, loading, plans }: any) => {
    const tempPassword = useMemo(() => {
        if (!data.birthDate) return '';
        return data.birthDate.split('-').reverse().join(''); 
    }, [data.birthDate]);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-blue-600" />
                        Novo Aluno
                    </h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-red-500" /></button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome Completo</label>
                        <input 
                            style={{backgroundColor: 'white', color: '#0f172a'}}
                            className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                            value={data.name} 
                            onChange={e => setData({...data, name: e.target.value})} 
                            placeholder="Ex: João Silva" 
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">E-mail (Login)</label>
                            <input 
                                style={{backgroundColor: 'white', color: '#0f172a'}}
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                                value={data.email} 
                                onChange={e => setData({...data, email: e.target.value})} 
                                placeholder="joao@email.com" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Data Nasc.</label>
                            <input 
                                type="date"
                                style={{backgroundColor: 'white', color: '#0f172a'}}
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none" 
                                value={data.birthDate} 
                                onChange={e => setData({...data, birthDate: e.target.value})} 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Plano Inicial</label>
                        <div className="relative">
                            <select 
                                style={{backgroundColor: 'white', color: '#0f172a'}}
                                className="w-full border border-slate-200 rounded-xl p-3 appearance-none focus:ring-2 focus:ring-blue-500 outline-none"
                                value={data.planId}
                                onChange={e => setData({...data, planId: e.target.value})}
                            >
                                <option value="">Selecione um plano...</option>
                                {plans.map((p: Plan) => (
                                    <option key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                    </div>

                    {tempPassword && (
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                            <Lock className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-amber-900">Credenciais de Acesso</p>
                                <p className="text-xs text-amber-700 mt-1">
                                    O aluno acessará com o e-mail acima e a senha temporária:
                                    <br/>
                                    <span className="font-mono text-amber-900 font-bold text-lg bg-amber-100 px-2 rounded mt-1 inline-block select-all">{tempPassword}</span>
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                    <button onClick={onClose} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors">Cancelar</button>
                    <button 
                        onClick={onAdd} 
                        disabled={loading || !data.name || !data.email || !data.birthDate || !data.planId}
                        className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                    >
                        {loading ? <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span> : 'Criar Conta do Aluno'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// Modal de Configuração de Planos (CRUD)
const PlansModal = ({ plans, onClose, onSave, onDelete }: any) => {
    const [localPlans, setLocalPlans] = useState<Plan[]>(plans || []);
    const [newPlan, setNewPlan] = useState<Partial<Plan> | null>(null);

    // Sincroniza o estado local quando os planos mudam no banco de dados
    useEffect(() => {
        setLocalPlans(plans || []);
    }, [plans]);

    const handleStartAdd = () => {
        setNewPlan({ name: '', price: 0, durationMonths: 1, active: true });
    };

    const handleSaveNew = async () => {
        if(newPlan && newPlan.name) {
             await onSave(newPlan);
             setNewPlan(null);
        }
    };

    const handleUpdateExisting = async (plan: Plan, field: keyof Plan, value: any) => {
        // Optimistic update
        const updated = localPlans.map(p => p.id === plan.id ? { ...p, [field]: value } : p);
        setLocalPlans(updated);
        // Real update
        await onSave({ ...plan, [field]: value }); 
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
                 <div>
                    <h2 className="text-2xl font-bold text-slate-800">Gerenciar Planos</h2>
                    <p className="text-slate-500 text-sm">Crie planos para vincular aos seus alunos.</p>
                 </div>
                 <button onClick={handleStartAdd} className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">
                     <Plus className="w-5 h-5 mr-2" /> Novo Plano
                 </button>
            </div>
            
            {/* Form de Criação */}
            {newPlan && (
                <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl mb-6 animate-fade-in">
                    <h3 className="text-blue-900 font-bold mb-4">Novo Plano</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <input 
                            placeholder="Nome (Ex: Mensal)" 
                            style={{backgroundColor: 'white', color: '#0f172a'}}
                            className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-400"
                            value={newPlan.name}
                            onChange={e => setNewPlan({...newPlan, name: e.target.value})}
                        />
                         <input 
                            type="number"
                            placeholder="Preço (R$)" 
                            style={{backgroundColor: 'white', color: '#0f172a'}}
                            className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-400"
                            value={newPlan.price || ''}
                            onChange={e => setNewPlan({...newPlan, price: parseFloat(e.target.value)})}
                        />
                         <input 
                            type="number"
                            placeholder="Duração (Meses)" 
                            style={{backgroundColor: 'white', color: '#0f172a'}}
                            className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-400"
                            value={newPlan.durationMonths || ''}
                            onChange={e => setNewPlan({...newPlan, durationMonths: parseFloat(e.target.value)})}
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        <button onClick={() => setNewPlan(null)} className="text-slate-500 font-bold px-4">Cancelar</button>
                        <button onClick={handleSaveNew} disabled={!newPlan.name} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50">Salvar Plano</button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {localPlans.map(plan => (
                    <div key={plan.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all relative group">
                        <button onClick={() => onDelete(plan.id)} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2">
                            <Trash2 className="w-5 h-5" />
                        </button>

                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-400">Nome do Plano</label>
                                <input 
                                    className="w-full font-bold text-lg text-slate-800 border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent transition-colors"
                                    value={plan.name}
                                    onBlur={(e) => handleUpdateExisting(plan, 'name', e.target.value)}
                                    onChange={(e) => setLocalPlans(localPlans.map(p => p.id === plan.id ? {...p, name: e.target.value} : p))}
                                />
                            </div>
                            
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="text-[10px] uppercase font-bold text-slate-400">Preço (R$)</label>
                                    <input 
                                        type="number"
                                        className="w-full font-mono text-slate-600 border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent"
                                        value={plan.price}
                                        onBlur={(e) => handleUpdateExisting(plan, 'price', parseFloat(e.target.value))}
                                        onChange={(e) => setLocalPlans(localPlans.map(p => p.id === plan.id ? {...p, price: parseFloat(e.target.value)} : p))}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="text-[10px] uppercase font-bold text-slate-400">Duração (Meses)</label>
                                    <input 
                                        type="number"
                                        className="w-full font-mono text-slate-600 border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent"
                                        value={plan.durationMonths}
                                        onBlur={(e) => handleUpdateExisting(plan, 'durationMonths', parseFloat(e.target.value))}
                                        onChange={(e) => setLocalPlans(localPlans.map(p => p.id === plan.id ? {...p, durationMonths: parseFloat(e.target.value)} : p))}
                                    />
                                </div>
                            </div>
                            
                            <div className="pt-2 border-t border-slate-50 flex justify-between items-center">
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${plan.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {plan.active ? 'Ativo' : 'Inativo'}
                                </span>
                                <button onClick={() => handleUpdateExisting(plan, 'active', !plan.active)} className="text-xs text-blue-600 font-bold hover:underline">
                                    {plan.active ? 'Desativar' : 'Ativar'}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            {localPlans.length === 0 && !newPlan && (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                    <p className="text-slate-500 mb-4">Você ainda não criou nenhum plano.</p>
                    <button onClick={handleStartAdd} className="text-blue-600 font-bold hover:underline">Criar primeiro plano</button>
                </div>
            )}
        </div>
    );
};


export const TrainerDashboard: React.FC<TrainerDashboardProps> = ({ trainer, currentSubView, onChangeView, onRefreshData }) => {
  const students = trainer.students; 
  const plans = trainer.plans || [];
  const { canInstall: canInstallPwa, promptInstall: promptInstallPwa } = usePwaInstall();

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // States for Modals
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    variant?: 'success' | 'error' | 'info';
    title?: string;
  } | null>(null);

  const showNotification = (message: string, variant: 'success' | 'error' | 'info' = 'info', title?: string) => {
    setNotification({ message, variant, title });
  };

  // New Student Form
  const [newStudentData, setNewStudentData] = useState({ name: '', email: '', birthDate: '', planId: '' });

  // Student Details
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
    const [savingWorkouts, setSavingWorkouts] = useState(false);
    const [savingAssessment, setSavingAssessment] = useState(false);
    const [exerciseCatalog, setExerciseCatalog] = useState<any[]>([]);
    const [methodologies, setMethodologies] = useState<MethodologyDetails[]>([]);
    const defaultExercisesPerWorkout = 4;
    const [workoutCountInput, setWorkoutCountInput] = useState('1');
  const [workoutExerciseCounts, setWorkoutExerciseCounts] = useState<string[]>([String(defaultExercisesPerWorkout)]);
  const [workoutsDraft, setWorkoutsDraft] = useState<Partial<Workout>[]>(() => buildWorkoutsDraft(1, defaultExercisesPerWorkout));
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [assessmentDraft, setAssessmentDraft] = useState<any>({
      date: new Date().toISOString().slice(0, 10),
      weight: '',
      height: '',
      bodyFat: '',
      muscleMass: '',
      notes: '',
      photos: [],
      measurements: {
          shoulders: '',
          chest: '',
          waist: '',
          hips: '',
          armLeft: '',
          armRight: '',
          forearmLeft: '',
          forearmRight: '',
          thighLeft: '',
          thighRight: '',
          calfLeft: '',
          calfRight: ''
      }
  });
  const anamnesisRef = useRef<HTMLDivElement | null>(null);

  const selectedStudent = useMemo(() => {
      if (!selectedStudentId) return null;
      return students.find((s) => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);
  const notificationPopup = notification ? (
      <NotificationPopup
          message={notification.message}
          variant={notification.variant}
          title={notification.title}
          onClose={() => setNotification(null)}
      />
  ) : null;

  const renderWithNotification = (content: JSX.Element) => (
      <>
          {content}
          {notificationPopup}
      </>
  );

  const exerciseGroupOptions = useMemo(() => {
      const groups = new Set<string>();
      let hasEmpty = false;
      exerciseCatalog.forEach((exercise) => {
          const group = (exercise.grupo_muscular || '').trim();
          if (group) {
              groups.add(group);
          } else {
              hasEmpty = true;
          }
      });

      const sorted = Array.from(groups).sort((a, b) => a.localeCompare(b, 'pt-BR'));
      if (hasEmpty) {
          sorted.push('Sem grupo');
      }
      return sorted;
  }, [exerciseCatalog]);

  const exerciseGroupSelectOptions = useMemo(() => {
      return [
          { value: '', label: 'Todos os grupos' },
          ...exerciseGroupOptions.map((group) => ({ value: group, label: group }))
      ];
  }, [exerciseGroupOptions]);

  const exerciseCatalogByGroup = useMemo(() => {
      const grouped: Record<string, any[]> = {};
      const noGroup: any[] = [];
      exerciseCatalog.forEach((exercise) => {
          const group = (exercise.grupo_muscular || '').trim();
          if (!group) {
              noGroup.push(exercise);
              return;
          }
          if (!grouped[group]) {
              grouped[group] = [];
          }
          grouped[group].push(exercise);
      });
      return { grouped, noGroup };
  }, [exerciseCatalog]);

  const getFilteredExerciseCatalog = (groupFilter?: string) => {
      if (!groupFilter) return exerciseCatalog;
      if (groupFilter === 'Sem grupo') return exerciseCatalogByGroup.noGroup;
      return exerciseCatalogByGroup.grouped[groupFilter] || [];
  };

  function buildEmptyExercise() {
      return {
          name: '',
          groupFilter: '',
          methodology: '',
          cadence: '',
          sets: 3,
          reps: '',
          rest: '',
          notes: ''
      };
  }

  function getWorkoutTitleForIndex(index: number) {
      return `Treino ${String.fromCharCode(65 + index)}`;
  }

  const normalizeWorkoutTitle = (title: string | undefined, index: number) => {
      const directMatch = title?.match(/treino\s+([a-z])/i);
      const fallbackMatch = title?.match(/([a-z])\s*$/i);
      const letter = (directMatch?.[1] || fallbackMatch?.[1] || String.fromCharCode(65 + index)).toUpperCase();
      return `Treino ${letter}`;
  };

  function buildWorkoutsDraft(count: number, exercisesPerWorkout: number) {
      return Array.from({ length: count }).map((_, index) => ({
          title: getWorkoutTitleForIndex(index),
          description: '',
          exercises: Array.from({ length: exercisesPerWorkout }).map(buildEmptyExercise)
      }));
  }

  const adjustExercisesLength = (exercises: any[], count: number) => {
      const next = exercises.slice(0, count).map((ex) => ({ ...buildEmptyExercise(), ...ex }));
      while (next.length < count) {
          next.push(buildEmptyExercise());
      }
      return next;
  };

  const resetWorkoutForm = () => {
      setWorkoutCountInput('1');
      setWorkoutExerciseCounts([String(defaultExercisesPerWorkout)]);
      setWorkoutsDraft(buildWorkoutsDraft(1, defaultExercisesPerWorkout));
      setEditingWorkoutId(null);
  };

  const resetAssessmentForm = () => {
      setAssessmentDraft({
          date: new Date().toISOString().slice(0, 10),
          weight: '',
          height: '',
          bodyFat: '',
          muscleMass: '',
          notes: '',
          photos: [],
          measurements: {
              shoulders: '',
              chest: '',
              waist: '',
              hips: '',
              armLeft: '',
              armRight: '',
              forearmLeft: '',
              forearmRight: '',
              thighLeft: '',
              thighRight: '',
              calfLeft: '',
              calfRight: ''
          }
      });
  };

  useEffect(() => {
      if (!selectedStudentId) return;
      let isMounted = true;
      const loadOptions = async () => {
          const [catalog, methodologyList] = await Promise.all([
              trainerService.getExerciseCatalog(trainer.id),
              trainerService.getMethodologies(trainer.id)
          ]);
          if (!isMounted) return;
          setExerciseCatalog(catalog);
          setMethodologies(methodologyList);
      };
      loadOptions();
      return () => {
          isMounted = false;
      };
  }, [selectedStudentId, trainer.id]);

  // --- ACTIONS ---

  const handleCreateStudent = async () => {
      setLoading(true);
      try {
          const selectedPlan = plans.find(p => p.id === newStudentData.planId);
          await trainerService.createStudent(trainer.id, newStudentData, selectedPlan!);
          showNotification(
            `Aluno ${newStudentData.name} criado com sucesso!\n\nEmail: ${newStudentData.email}\nSenha: ${newStudentData.birthDate.split('-').reverse().join('')}`,
            'success'
          );
          setShowAddStudent(false);
          setNewStudentData({ name: '', email: '', birthDate: '', planId: '' });
          if(onRefreshData) onRefreshData();
      } catch (error: any) {
          // Mostrar mensagem amigável vinda do erro
          showNotification(error.message || 'Erro desconhecido ao criar aluno.', 'error');
          console.error(error);
      } finally {
          setLoading(false);
      }
  };

  const handleOpenWorkoutModal = () => {
      resetWorkoutForm();
      setShowWorkoutModal(true);
  };

  const handleEditWorkout = (workout: Workout) => {
      setEditingWorkoutId(workout.id);
      setWorkoutCountInput('1');
      const exerciseCount = workout.exercises?.length || defaultExercisesPerWorkout;
      setWorkoutExerciseCounts([String(exerciseCount)]);
      setWorkoutsDraft([
          {
              ...workout,
              title: normalizeWorkoutTitle(workout.title, 0),
              exercises: adjustExercisesLength(workout.exercises || [], exerciseCount)
          }
      ]);
      setShowWorkoutModal(true);
  };

  const handleOpenAssessmentModal = () => {
      resetAssessmentForm();
      setShowAssessmentModal(true);
  };

  const handleWorkoutCountChange = (value: string) => {
      setWorkoutCountInput(value);
      const parsed = Number(value);
      if (!Number.isFinite(parsed) || parsed < 1) return;
      const nextCount = Math.floor(parsed);

      setWorkoutsDraft((prev) => {
          const nextDraft: Partial<Workout>[] = [];
          for (let i = 0; i < nextCount; i += 1) {
              const existing = prev[i] || {};
              const rawExerciseCount = workoutExerciseCounts[i];
              const parsedExerciseCount = Number(rawExerciseCount);
              const exerciseCount = Number.isFinite(parsedExerciseCount) && parsedExerciseCount > 0
                  ? parsedExerciseCount
                  : defaultExercisesPerWorkout;
              nextDraft.push({
                  title: normalizeWorkoutTitle((existing as any).title, i),
                  description: (existing as any).description || '',
                  exercises: adjustExercisesLength((existing as any).exercises || [], exerciseCount)
              });
          }
          return nextDraft;
      });

      setWorkoutExerciseCounts((prev) => {
          const nextCounts: string[] = [];
          for (let i = 0; i < nextCount; i += 1) {
              nextCounts.push(prev[i] ?? String(defaultExercisesPerWorkout));
          }
          return nextCounts;
      });
  };

  const handleWorkoutCountBlur = () => {
      const parsed = Number(workoutCountInput);
      if (!Number.isFinite(parsed) || parsed < 1) {
          setWorkoutCountInput('1');
          setWorkoutExerciseCounts([String(defaultExercisesPerWorkout)]);
          setWorkoutsDraft(buildWorkoutsDraft(1, defaultExercisesPerWorkout));
          return;
      }
      setWorkoutCountInput(String(Math.floor(parsed)));
  };

  const handleWorkoutExerciseCountChange = (workoutIndex: number, value: string) => {
      setWorkoutExerciseCounts((prev) => {
          const next = [...prev];
          next[workoutIndex] = value;
          return next;
      });

      const parsed = Number(value);
      if (!Number.isFinite(parsed) || parsed < 1) return;
      const normalized = Math.floor(parsed);

      setWorkoutsDraft((prev) => prev.map((w, i) => {
          if (i !== workoutIndex) return w;
          const exercises = adjustExercisesLength((w.exercises as any[]) || [], normalized);
          return { ...w, exercises };
      }));
  };

  const handleWorkoutExerciseCountBlur = (workoutIndex: number) => {
      const parsed = Number(workoutExerciseCounts[workoutIndex]);
      const currentLength = workoutsDraft[workoutIndex]?.exercises?.length || 0;
      const fallback = currentLength > 0 ? currentLength : defaultExercisesPerWorkout;
      const normalized = Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : fallback;

      setWorkoutExerciseCounts((prev) => {
          const next = [...prev];
          next[workoutIndex] = String(normalized);
          return next;
      });

      setWorkoutsDraft((prev) => prev.map((w, i) => {
          if (i !== workoutIndex) return w;
          const exercises = adjustExercisesLength((w.exercises as any[]) || [], normalized);
          return { ...w, exercises };
      }));
  };

  const updateWorkoutField = (index: number, field: string, value: any) => {
      if (field === 'title') return;
      setWorkoutsDraft((prev) => prev.map((w, i) => i === index ? { ...w, [field]: value } : w));
  };

  const updateExerciseField = (workoutIndex: number, exerciseIndex: number, field: string, value: any) => {
      setWorkoutsDraft((prev) => prev.map((w, i) => {
          if (i !== workoutIndex) return w;
          const exercises = (w.exercises || []).map((ex, j) => j === exerciseIndex ? { ...ex, [field]: value } : ex);
          return { ...w, exercises };
      }));
  };

  const updateExerciseFields = (workoutIndex: number, exerciseIndex: number, updates: Partial<Exercise>) => {
      setWorkoutsDraft((prev) => prev.map((w, i) => {
          if (i !== workoutIndex) return w;
          const exercises = (w.exercises || []).map((ex, j) => j === exerciseIndex ? { ...ex, ...updates } : ex);
          return { ...w, exercises };
      }));
  };

  const handleMethodologyChange = (workoutIndex: number, exerciseIndex: number, value: string) => {
      const matched = methodologies.find((item) => item.name === value);
      if (!matched) {
          updateExerciseField(workoutIndex, exerciseIndex, 'methodology', value);
          return;
      }

      const updates: Partial<Exercise> = { methodology: value };
      if (typeof matched.cadence === 'string') updates.cadence = matched.cadence;
      if (typeof matched.reps === 'string') updates.reps = matched.reps;
      if (typeof matched.rest === 'string') updates.rest = matched.rest;
      if (typeof matched.notes === 'string') updates.notes = matched.notes;
      if (typeof matched.sets === 'string') {
          const parsedSets = Number(matched.sets);
          if (Number.isFinite(parsedSets) && parsedSets > 0) {
              updates.sets = parsedSets;
          }
      }
      updateExerciseFields(workoutIndex, exerciseIndex, updates);
  };

  const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Erro ao ler arquivo.'));
      reader.readAsDataURL(file);
  });

  const handleAssessmentPhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || []);
      if (!files.length) return;
      try {
          const dataUrls = await Promise.all(files.map(readFileAsDataUrl));
          setAssessmentDraft((prev: any) => ({
              ...prev,
              photos: [...(prev.photos || []), ...dataUrls]
          }));
          event.target.value = '';
      } catch (error) {
          console.error(error);
          showNotification('Erro ao anexar foto. Tente novamente.', 'error');
      }
  };

  const handleRemoveAssessmentPhoto = (index: number) => {
      setAssessmentDraft((prev: any) => ({
          ...prev,
          photos: (prev.photos || []).filter((_: string, idx: number) => idx !== index)
      }));
  };

  const handleCreateWorkouts = async () => {
      if (!selectedStudent) return;

      const missingField = workoutsDraft.some((workout) => (
          (workout.exercises || []).some((ex: any) =>
              !ex.name || !ex.methodology || !ex.cadence || !ex.sets || !ex.reps || !ex.rest || !ex.notes
          )
      ));

      if (missingField) {
          showNotification('Preencha todos os campos de todos os exercicios antes de salvar.', 'error');
          return;
      }

      setSavingWorkouts(true);
      try {
          if (editingWorkoutId) {
              const workoutToUpdate = workoutsDraft[0];
              await trainerService.updateWorkout(editingWorkoutId, {
                  title: normalizeWorkoutTitle(workoutToUpdate.title, 0),
                  description: workoutToUpdate.description || '',
                  exercises: (workoutToUpdate.exercises || []).map(({ groupFilter, ...rest }: any) => rest)
              });
          } else {
              await trainerService.archiveOldWorkouts(selectedStudent.id);
              await trainerService.createWorkoutsBatch(
                  selectedStudent.id,
                  trainer.id,
                  workoutsDraft.map((w, index) => ({
                      title: normalizeWorkoutTitle(w.title, index),
                      description: w.description || '',
                      exercises: (w.exercises || []).map(({ groupFilter, ...rest }: any) => rest)
                  }))
              );
          }
          setShowWorkoutModal(false);
          setEditingWorkoutId(null);
          if (onRefreshData) onRefreshData();
      } catch (error) {
          console.error(error);
          showNotification('Erro ao salvar treino. Verifique os dados e tente novamente.', 'error');
      } finally {
          setSavingWorkouts(false);
      }
  };

  const handleSaveAssessment = async () => {
      if (!selectedStudent) return;
      if (!assessmentDraft.date) {
          showNotification('Informe a data da avaliacao.', 'error');
          return;
      }

      setSavingAssessment(true);
      try {
          await trainerService.addPhysicalAssessment(selectedStudent.id, trainer.id, {
              date: assessmentDraft.date,
              weight: assessmentDraft.weight ? Number(assessmentDraft.weight) : undefined,
              height: assessmentDraft.height ? Number(assessmentDraft.height) : undefined,
              bodyFat: assessmentDraft.bodyFat ? Number(assessmentDraft.bodyFat) : undefined,
              muscleMass: assessmentDraft.muscleMass ? Number(assessmentDraft.muscleMass) : undefined,
              measurements: Object.fromEntries(
                  Object.entries(assessmentDraft.measurements || {}).map(([key, value]) => [key, value ? Number(value) : undefined])
              ),
              photos: assessmentDraft.photos && assessmentDraft.photos.length ? assessmentDraft.photos : undefined,
              notes: assessmentDraft.notes || undefined
          });
          setShowAssessmentModal(false);
          if (onRefreshData) onRefreshData();
      } catch (error) {
          console.error(error);
          showNotification('Erro ao salvar avaliacao fisica.', 'error');
      } finally {
          setSavingAssessment(false);
      }
  };

  const handleScrollToAnamnesis = () => {
      anamnesisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const formatDate = (value?: string) => {
      if (!value) return '-';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleDateString('pt-BR');
  };

  const renderWorkoutCard = (workout: Workout) => (
      <div key={workout.id} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                  <p className="text-slate-900 font-bold">{workout.title}</p>
                  <p className="text-xs text-slate-400">Atribuido em {formatDate(workout.assignedDate)}</p>
              </div>
              <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${workout.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {workout.status === 'ACTIVE' ? 'Ativo' : 'Arquivado'}
                  </span>
                  <button
                      type="button"
                      onClick={() => handleEditWorkout(workout)}
                      className="text-xs font-bold px-2.5 py-1 rounded-full border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-colors flex items-center gap-1"
                  >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                  </button>
              </div>
          </div>
          {workout.description && (
              <p className="text-sm text-slate-500 mt-3">{workout.description}</p>
          )}
          <div className="mt-4 space-y-3">
              {(workout.exercises || []).map((ex, index) => (
                  <div key={`${workout.id}-${index}`} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-800">{ex.name || `Exercicio ${index + 1}`}</p>
                          <span className="text-[11px] uppercase tracking-wide text-blue-600 font-bold">{ex.methodology || 'Metodo'}</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs text-slate-600 mt-2">
                          <div><span className="text-slate-400">Cadencia</span><br />{ex.cadence || '-'}</div>
                          <div><span className="text-slate-400">Series</span><br />{ex.sets ?? '-'}</div>
                          <div><span className="text-slate-400">Reps</span><br />{ex.reps || '-'}</div>
                          <div><span className="text-slate-400">Intervalo</span><br />{ex.rest || '-'}</div>
                          <div><span className="text-slate-400">Observacao</span><br />{ex.notes || '-'}</div>
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  const measurementLabels: Record<string, string> = {
      shoulders: 'Ombros',
      chest: 'Peito',
      waist: 'Cintura',
      hips: 'Quadril',
      armLeft: 'Braco Esq',
      armRight: 'Braco Dir',
      forearmLeft: 'Antebraco Esq',
      forearmRight: 'Antebraco Dir',
      thighLeft: 'Coxa Esq',
      thighRight: 'Coxa Dir',
      calfLeft: 'Panturrilha Esq',
      calfRight: 'Panturrilha Dir'
  };

  const activeWorkouts = (selectedStudent?.workouts || []).filter((w) => w.status === 'ACTIVE');
  const archivedWorkouts = (selectedStudent?.workouts || []).filter((w) => w.status === 'ARCHIVED');
  const sortedAssessments = (selectedStudent?.progressions || [])
      .slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handlePlanSave = async (plan: Partial<Plan>) => {
      try {
          if (plan.id) {
            await trainerService.updatePlan(plan.id, plan);
          } else {
            await trainerService.createPlan(trainer.id, plan);
          }
          if(onRefreshData) onRefreshData();
      } catch (e) {
          showNotification('Erro ao salvar plano.', 'error');
          console.error(e);
      }
  };

  const handlePlanDelete = async (id: string) => {
      if(confirm("Tem certeza?")) {
          try {
            await trainerService.deletePlan(id);
            if(onRefreshData) onRefreshData();
          } catch(e) {
              showNotification('Erro ao deletar plano.', 'error');
          }
      }
  };

  // --- DERIVED METRICS ---
  const activeStudents = students.filter(s => s.subscription.isActive);
  const activeStudentsCount = activeStudents.length;
  
  // Calcular receita real baseada nos alunos ativos
  const currentRevenue = activeStudents.reduce((acc, s) => acc + (s.subscription.value || 0), 0);

  // Chart Data: Status Pie
  const statusData = [
      { name: 'Ativos', value: activeStudentsCount, color: '#2563eb' },
      { name: 'Inativos', value: students.length - activeStudentsCount, color: '#cbd5e1' },
  ];

  // Filter Logic
  const filteredStudents = useMemo(() => {
      if (!searchTerm) return students;
      return students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [students, searchTerm]);

  // --- RENDER ---

  if (currentSubView === 'dashboard') {
      return renderWithNotification(
          <div className="space-y-8 animate-fade-in pb-10">
              <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                      <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Visão Geral</h2>
                      <p className="text-slate-500">Hoje é {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                  </div>
                  <button 
                    onClick={() => { onChangeView('students'); setTimeout(() => setShowAddStudent(true), 100); }}
                    className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center shadow-lg hover:bg-slate-800 transition-all hover:scale-[1.02]"
                  >
                      <UserPlus className="w-5 h-5 mr-2" /> Novo Aluno
                  </button>
              </header>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
                      <div>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Receita Mensal (Recorrente)</p>
                          <h3 className="text-3xl font-extrabold text-slate-900">R$ {currentRevenue.toLocaleString('pt-BR')}</h3>
                          <span className="text-slate-400 text-xs mt-2 block">Baseado em assinaturas ativas</span>
                      </div>
                      <div className="p-3 bg-green-50 rounded-xl text-green-600"><DollarSign className="w-6 h-6" /></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
                      <div>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Alunos Ativos</p>
                          <h3 className="text-3xl font-extrabold text-slate-900">{activeStudentsCount} <span className="text-lg text-slate-400 font-medium">/ {students.length}</span></h3>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                              <div className="bg-blue-600 h-full rounded-full" style={{ width: `${students.length > 0 ? (activeStudentsCount/students.length)*100 : 0}%` }}></div>
                          </div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-xl text-blue-600"><Activity className="w-6 h-6" /></div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
                      <div>
                          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Planos Ativos</p>
                          <h3 className="text-3xl font-extrabold text-slate-900">{plans.filter(p => p.active).length}</h3>
                          <button onClick={() => onChangeView('subscriptions')} className="text-blue-600 text-xs font-bold hover:underline mt-2">Gerenciar Planos</button>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-xl text-purple-600"><Briefcase className="w-6 h-6" /></div>
                  </div>
              </div>

              {/* Chart Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                      <h4 className="font-bold text-slate-800 mb-6 flex items-center">
                          <PieChartIcon className="w-5 h-5 mr-2 text-slate-400" />
                          Distribuição de Alunos
                      </h4>
                      <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                  <Pie
                                      data={statusData}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={60}
                                      outerRadius={80}
                                      paddingAngle={5}
                                      dataKey="value"
                                  >
                                      {statusData.map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={entry.color} />
                                      ))}
                                  </Pie>
                                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none'}} />
                                  <Legend verticalAlign="bottom" height={36}/>
                              </PieChart>
                          </ResponsiveContainer>
                      </div>
                 </div>
              </div>
          </div>
      );
  }

  if (currentSubView === 'students') {
      return renderWithNotification(
          <div className="space-y-6 animate-fade-in pb-10">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Gerenciar Alunos</h2>
                    <p className="text-slate-500 text-sm">Visualize e gerencie todos os seus alunos cadastrados.</p>
                  </div>
                  <div className="flex gap-3 w-full md:w-auto">
                      <div className="relative flex-1 md:w-64">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                              placeholder="Buscar por nome..." 
                              className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-900 focus:ring-2 focus:ring-blue-100 outline-none transition-all" 
                              value={searchTerm} 
                              onChange={(e) => setSearchTerm(e.target.value)} 
                          />
                      </div>
                      <button 
                        onClick={() => setShowAddStudent(true)} 
                        className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center shadow-md hover:bg-blue-700 transition-colors whitespace-nowrap"
                      >
                          <Plus className="w-5 h-5 md:mr-2" /> <span className="hidden md:inline">Novo Aluno</span>
                      </button>
                  </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                  <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-100">
                          <tr>
                              <th className="px-6 py-4 font-bold text-slate-600 uppercase text-xs tracking-wider">Aluno</th>
                              <th className="px-6 py-4 font-bold text-slate-600 uppercase text-xs tracking-wider">Plano</th>
                              <th className="px-6 py-4 font-bold text-slate-600 uppercase text-xs tracking-wider">Status</th>
                              <th className="px-6 py-4 font-bold text-slate-600 uppercase text-xs tracking-wider">Ações</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          {filteredStudents.map(s => (
                              <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                                  <td className="px-6 py-4 cursor-pointer" onClick={() => setSelectedStudentId(s.id)}>
                                      <div className="flex items-center">
                                          <img src={s.avatar} className="w-10 h-10 rounded-full mr-4 border border-slate-200" alt="" />
                                          <div>
                                              <p className="font-bold text-slate-900 text-sm">{s.name}</p>
                                              <p className="text-slate-400 text-xs">{s.email}</p>
                                          </div>
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 font-medium text-slate-700">
                                      {s.subscription.planName}
                                  </td>
                                  <td className="px-6 py-4">
                                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex w-fit items-center ${s.subscription.isActive ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}>
                                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${s.subscription.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                          {s.subscription.isActive ? 'Ativo' : 'Inativo'}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4">
                                      <button onClick={() => setSelectedStudentId(s.id)} className="text-slate-400 hover:text-blue-600 transition-colors font-bold text-xs border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-white hover:border-blue-200 hover:shadow-sm">
                                          Gerenciar
                                      </button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
                  {filteredStudents.length === 0 && (
                      <div className="p-16 text-center text-slate-400 flex flex-col items-center">
                          <Users className="w-12 h-12 mb-3 opacity-20" />
                          <p className="text-lg font-medium text-slate-600">Nenhum aluno encontrado.</p>
                          <p className="text-sm mb-6">Comece adicionando seu primeiro aluno.</p>
                          <button onClick={() => setShowAddStudent(true)} className="text-blue-600 font-bold hover:underline">Adicionar Aluno Agora</button>
                      </div>
                  )}
              </div>
              
              {showAddStudent && <AddStudentModal data={newStudentData} setData={setNewStudentData} onClose={() => setShowAddStudent(false)} onAdd={handleCreateStudent} loading={loading} plans={plans} />}
              
              {/* Detailed View */}
              {selectedStudentId && (
                <div className="fixed inset-0 bg-white z-50 overflow-y-auto animate-fade-in">
                    <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
                        <button onClick={() => setSelectedStudentId(null)} className="flex items-center text-slate-500 hover:text-slate-900 font-bold">
                            <ArrowLeft className="w-5 h-5 mr-2" /> Voltar para lista
                        </button>

                        {!selectedStudent ? (
                            <div className="bg-slate-100 p-8 rounded-2xl text-center">
                                <p className="text-slate-500">Aluno nao encontrado.</p>
                                <p className="text-slate-400 text-sm mt-2">ID: {selectedStudentId}</p>
                            </div>
                        ) : (
                            <>
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div>
                                        <h2 className="text-3xl font-bold text-slate-900">Detalhes do Aluno</h2>
                                        <p className="text-slate-400 text-sm mt-1">ID: {selectedStudent.id}</p>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        <button onClick={handleOpenWorkoutModal} className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center shadow-md hover:bg-blue-700 transition-colors">
                                            <Dumbbell className="w-4 h-4 mr-2" /> Criar Treino
                                        </button>
                                        <button onClick={handleOpenAssessmentModal} className="bg-white text-slate-700 px-4 py-2.5 rounded-xl font-bold flex items-center border border-slate-200 hover:border-blue-300 hover:text-blue-600 transition-colors">
                                            <ClipboardList className="w-4 h-4 mr-2" /> Avaliacao Fisica
                                        </button>
                                        <button onClick={handleScrollToAnamnesis} className="bg-white text-slate-700 px-4 py-2.5 rounded-xl font-bold flex items-center border border-slate-200 hover:border-blue-300 hover:text-blue-600 transition-colors">
                                            <FileText className="w-4 h-4 mr-2" /> Anamnese
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                        <div className="flex items-center gap-4">
                                            <img src={selectedStudent.avatar} className="w-14 h-14 rounded-full border border-slate-200" alt="" />
                                            <div>
                                                <p className="text-lg font-bold text-slate-900">{selectedStudent.name}</p>
                                                <p className="text-sm text-slate-500">{selectedStudent.email}</p>
                                            </div>
                                        </div>
                                        <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-600">
                                            <div>
                                                <p className="text-xs text-slate-400 font-bold uppercase">Telefone</p>
                                                <p>{selectedStudent.phone || 'Nao informado'}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-400 font-bold uppercase">Nascimento</p>
                                                <p>{formatDate(selectedStudent.birthDate)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                        <p className="text-xs text-slate-400 font-bold uppercase">Plano Atual</p>
                                        <p className="text-xl font-bold text-slate-900 mt-2">{selectedStudent.subscription.planName}</p>
                                        <div className="mt-4 flex items-center justify-between text-sm">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${selectedStudent.subscription.isActive ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}>
                                                {selectedStudent.subscription.isActive ? 'Ativo' : 'Inativo'}
                                            </span>
                                            <span className="text-slate-500 font-medium">R$ {selectedStudent.subscription.value.toFixed(2)}</span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-3">Validade: {formatDate(selectedStudent.subscription.endDate)}</p>
                                    </div>

                                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                        <p className="text-xs text-slate-400 font-bold uppercase">Objetivos</p>
                                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{selectedStudent.goals || 'Nao informado'}</p>
                                    </div>
                                </div>
                                <section className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-slate-900">Treinos Ativos</h3>
                                        <button onClick={handleOpenWorkoutModal} className="text-blue-600 font-bold text-sm hover:underline flex items-center">
                                            <Plus className="w-4 h-4 mr-1" /> Criar treino
                                        </button>
                                    </div>
                                    {activeWorkouts.length === 0 ? (
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
                                            Nenhum treino ativo para este aluno.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            {activeWorkouts.map(renderWorkoutCard)}
                                        </div>
                                    )}
                                </section>

                                <section className="space-y-4">
                                    <h3 className="text-xl font-bold text-slate-900">Treinos Anteriores</h3>
                                    {archivedWorkouts.length === 0 ? (
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
                                            Nenhum treino arquivado registrado.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            {archivedWorkouts.map(renderWorkoutCard)}
                                        </div>
                                    )}
                                </section>
                                <section className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-slate-900">Avaliacoes Fisicas</h3>
                                        <button onClick={handleOpenAssessmentModal} className="text-blue-600 font-bold text-sm hover:underline flex items-center">
                                            <Plus className="w-4 h-4 mr-1" /> Nova avaliacao
                                        </button>
                                    </div>
                                    {sortedAssessments.length === 0 ? (
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
                                            Nenhuma avaliacao fisica registrada.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {sortedAssessments.map((assessment) => {
                                                const measurements = assessment.bodyMeasurements || {};
                                                const measurementEntries = Object.entries(measurements).filter(([, value]) => value !== null && value !== undefined);
                                                return (
                                                    <div key={assessment.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            <div>
                                                                <p className="text-slate-900 font-bold">{assessment.title || 'Avaliacao Fisica'}</p>
                                                                <p className="text-xs text-slate-400">Data: {formatDate(assessment.date)}</p>
                                                            </div>
                                                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wide">{assessment.type === 'WEIGHT' ? 'Peso' : 'Medidas'}</span>
                                                        </div>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-slate-600 mt-4">
                                                            <div>
                                                                <p className="text-xs text-slate-400 font-bold uppercase">Peso</p>
                                                                <p>{assessment.value ?? '-'} kg</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-xs text-slate-400 font-bold uppercase">Altura</p>
                                                                <p>{assessment.height ?? '-'} cm</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-xs text-slate-400 font-bold uppercase">Gordura</p>
                                                                <p>{assessment.bodyFat ?? '-'} %</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-xs text-slate-400 font-bold uppercase">Massa Muscular</p>
                                                                <p>{assessment.muscleMass ?? '-'} %</p>
                                                            </div>
                                                        </div>
                                                        {measurementEntries.length > 0 && (
                                                            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-slate-600">
                                                                {measurementEntries.map(([key, value]) => (
                                                                    <div key={key} className="bg-slate-50 border border-slate-100 rounded-xl p-2">
                                                                        <p className="text-[10px] uppercase text-slate-400 font-bold">{measurementLabels[key] || key}</p>
                                                                        <p className="text-sm font-semibold">{value}</p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {assessment.notes && (
                                                            <p className="text-sm text-slate-500 mt-4">{assessment.notes}</p>
                                                        )}
                                                        {(assessment.photos || []).length > 0 && (
                                                            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                                {(assessment.photos || []).map((photo, index) => (
                                                                    <img
                                                                        key={`${assessment.id}-photo-${index}`}
                                                                        src={photo}
                                                                        alt={`Foto da avaliacao ${index + 1}`}
                                                                        className="w-full h-24 rounded-xl object-cover border border-slate-200"
                                                                    />
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>
                                <section ref={anamnesisRef} className="space-y-4">
                                    <h3 className="text-xl font-bold text-slate-900">Anamnese</h3>
                                    {selectedStudent.anamnesis.length === 0 ? (
                                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
                                            Nenhuma anamnese respondida.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {selectedStudent.anamnesis.map((item) => (
                                                <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                                    <p className="text-xs text-slate-400 font-bold uppercase mb-2">Pergunta</p>
                                                    <p className="text-sm text-slate-700 font-semibold">{item.question}</p>
                                                    <p className="text-xs text-slate-400 font-bold uppercase mt-4 mb-2">Resposta</p>
                                                    <p className="text-sm text-slate-600">{item.answer || 'Nao respondido'}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </>
                        )}
                    </div>

                    {showWorkoutModal && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        <Dumbbell className="w-5 h-5 text-blue-600" />
                                        {editingWorkoutId ? 'Editar Treino' : 'Criar Treino'}
                                    </h3>
                                    <button
                                        onClick={() => {
                                            setShowWorkoutModal(false);
                                            setEditingWorkoutId(null);
                                        }}
                                    >
                                        <X className="text-slate-400 hover:text-red-500" />
                                    </button>
                                </div>
                                <div className="p-6 overflow-y-auto space-y-6">
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantidade de treinos</label>
                                            <input
                                                type="number"
                                                min="1"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={workoutCountInput}
                                                onChange={(e) => handleWorkoutCountChange(e.target.value)}
                                                onBlur={handleWorkoutCountBlur}
                                                disabled={Boolean(editingWorkoutId)}
                                            />
                                            {editingWorkoutId && (
                                                <p className="text-xs text-slate-400 mt-2">
                                                    Edicao permite alterar apenas este treino.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {workoutsDraft.map((workout, workoutIndex) => (
                                        <div key={`workout-${workoutIndex}`} className="border border-slate-200 rounded-2xl p-5 bg-slate-50">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Treino</label>
                                                    <input
                                                        className="w-full border border-slate-200 rounded-xl p-3 bg-slate-100 text-slate-700 outline-none cursor-not-allowed"
                                                        value={normalizeWorkoutTitle(workout.title, workoutIndex)}
                                                        readOnly
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descricao</label>
                                                    <input
                                                        className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                        value={workout.description || ''}
                                                        onChange={(e) => updateWorkoutField(workoutIndex, 'description', e.target.value)}
                                                        placeholder="Observacoes gerais do treino"
                                                    />
                                                </div>
                                            </div>

                                            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Quantidade de exercicios</label>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                        value={workoutExerciseCounts[workoutIndex] ?? ''}
                                                        onChange={(e) => handleWorkoutExerciseCountChange(workoutIndex, e.target.value)}
                                                        onBlur={() => handleWorkoutExerciseCountBlur(workoutIndex)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="mt-4 space-y-4">
                                                {(workout.exercises || []).map((exercise, exerciseIndex) => {
                                                    const groupFilter = (exercise as any).groupFilter || '';
                                                    const filteredCatalog = getFilteredExerciseCatalog(groupFilter);
                                                    return (
                                                        <div key={`exercise-${workoutIndex}-${exerciseIndex}`} className="bg-white border border-slate-200 rounded-xl p-4">
                                                            <p className="text-xs font-bold text-slate-500 uppercase mb-3">Exercicio {exerciseIndex + 1}</p>
                                                            <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                                                                <div className="md:col-span-2">
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                        <div>
                                                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Grupo muscular</label>
                                                                            <SearchableSelect
                                                                                value={groupFilter}
                                                                                options={exerciseGroupSelectOptions}
                                                                                onChange={(value) => updateExerciseField(workoutIndex, exerciseIndex, 'groupFilter', value)}
                                                                                placeholder="Todos os grupos"
                                                                                title="Selecionar grupo muscular"
                                                                                searchPlaceholder="Buscar grupo muscular..."
                                                                            />
                                                                        </div>
                                                                        <div>
                                                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nome</label>
                                                                            <SearchableSelect
                                                                                value={exercise.name || ''}
                                                                                options={filteredCatalog.map((ex) => ({
                                                                                    id: ex.id,
                                                                                    value: ex.nome,
                                                                                    label: ex.nome
                                                                                }))}
                                                                                onChange={(value) => {
                                                                                    updateExerciseField(workoutIndex, exerciseIndex, 'name', value);
                                                                                    const matched = filteredCatalog.find((ex) => ex.nome === value);
                                                                                    if (matched) {
                                                                                        updateExerciseFields(workoutIndex, exerciseIndex, {
                                                                                            gifUrl: matched.url_gif || matched.urlGif || '',
                                                                                            videoUrl: matched.url_video || matched.urlVideo || ''
                                                                                        });
                                                                                    } else {
                                                                                        updateExerciseFields(workoutIndex, exerciseIndex, {
                                                                                            gifUrl: '',
                                                                                            videoUrl: ''
                                                                                        });
                                                                                    }
                                                                                }}
                                                                                placeholder="Selecione ou busque"
                                                                                title="Selecionar exercicio"
                                                                                searchPlaceholder="Buscar exercicio..."
                                                                                allowCustom
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            <div className="md:col-span-2">
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Metodologia</label>
                                                                <SearchableSelect
                                                                    value={exercise.methodology || ''}
                                                                    options={methodologies.map((item) => ({
                                                                        id: item.name,
                                                                        value: item.name,
                                                                        label: item.name
                                                                    }))}
                                                                    onChange={(value) => handleMethodologyChange(workoutIndex, exerciseIndex, value)}
                                                                    placeholder="Selecione ou busque"
                                                                    title="Selecionar metodologia"
                                                                    searchPlaceholder="Buscar metodologia..."
                                                                    allowCustom
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Cadencia</label>
                                                                <input
                                                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    value={exercise.cadence || ''}
                                                                    onChange={(e) => updateExerciseField(workoutIndex, exerciseIndex, 'cadence', e.target.value)}
                                                                    placeholder="3010"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Series</label>
                                                                <input
                                                                    type="number"
                                                                    min="1"
                                                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    value={exercise.sets ?? ''}
                                                                    onChange={(e) => updateExerciseField(workoutIndex, exerciseIndex, 'sets', Number(e.target.value))}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Reps</label>
                                                                <input
                                                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    value={exercise.reps || ''}
                                                                    onChange={(e) => updateExerciseField(workoutIndex, exerciseIndex, 'reps', e.target.value)}
                                                                    placeholder="12"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tempo Intervalo</label>
                                                                <input
                                                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    value={exercise.rest || ''}
                                                                    onChange={(e) => updateExerciseField(workoutIndex, exerciseIndex, 'rest', e.target.value)}
                                                                    placeholder="60s"
                                                                />
                                                            </div>
                                                            <div className="md:col-span-6">
                                                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Observacao</label>
                                                                <input
                                                                    className="w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                                    value={exercise.notes || ''}
                                                                    onChange={(e) => updateExerciseField(workoutIndex, exerciseIndex, 'notes', e.target.value)}
                                                                    placeholder="Detalhes adicionais"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                                    <button
                                        onClick={() => {
                                            setShowWorkoutModal(false);
                                            setEditingWorkoutId(null);
                                        }}
                                        className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleCreateWorkouts}
                                        disabled={savingWorkouts}
                                        className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                                    >
                                        {savingWorkouts ? (
                                            <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span>
                                        ) : (
                                            editingWorkoutId ? 'Atualizar Treino' : 'Salvar Treinos'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {showAssessmentModal && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                        <ClipboardList className="w-5 h-5 text-blue-600" />
                                        Avaliacao Fisica
                                    </h3>
                                    <button onClick={() => setShowAssessmentModal(false)}><X className="text-slate-400 hover:text-red-500" /></button>
                                </div>
                                <div className="p-6 overflow-y-auto space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Data</label>
                                            <input
                                                type="date"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.date}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, date: e.target.value }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Peso (kg)</label>
                                            <input
                                                type="number"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.weight}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, weight: e.target.value }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Altura (cm)</label>
                                            <input
                                                type="number"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.height}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, height: e.target.value }))}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Gordura (%)</label>
                                            <input
                                                type="number"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.bodyFat}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, bodyFat: e.target.value }))}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Massa Muscular</label>
                                            <input
                                                type="number"
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.muscleMass}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, muscleMass: e.target.value }))}
                                            />
                                        </div>
                                        <div className="md:col-span-3">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Observacoes</label>
                                            <input
                                                className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={assessmentDraft.notes}
                                                onChange={(e) => setAssessmentDraft((prev) => ({ ...prev, notes: e.target.value }))}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Fotos</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="w-full border border-dashed border-slate-200 rounded-xl p-3 bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                                            onChange={handleAssessmentPhotoChange}
                                        />
                                        {(assessmentDraft.photos || []).length > 0 && (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                                                {(assessmentDraft.photos || []).map((photo: string, index: number) => (
                                                    <div key={`${photo}-${index}`} className="relative group">
                                                        <img
                                                            src={photo}
                                                            alt={`Foto ${index + 1}`}
                                                            className="w-full h-24 rounded-xl object-cover border border-slate-200"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveAssessmentPhoto(index)}
                                                            className="absolute top-2 right-2 bg-white/90 border border-slate-200 rounded-full p-1 text-slate-500 hover:text-red-500 shadow-sm"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-slate-500 uppercase mb-3">Medidas Corporais (cm)</p>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {Object.keys(measurementLabels).map((key) => (
                                                <div key={key}>
                                                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{measurementLabels[key]}</label>
                                                    <input
                                                        type="number"
                                                        className="w-full border border-slate-200 rounded-xl p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                                                        value={assessmentDraft.measurements[key] ?? ''}
                                                        onChange={(e) => setAssessmentDraft((prev) => ({
                                                            ...prev,
                                                            measurements: { ...prev.measurements, [key]: e.target.value }
                                                        }))}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                                    <button onClick={() => setShowAssessmentModal(false)} className="flex-1 py-3 text-slate-600 font-bold hover:bg-slate-200 rounded-xl transition-colors">Cancelar</button>
                                    <button
                                        onClick={handleSaveAssessment}
                                        disabled={savingAssessment}
                                        className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                                    >
                                        {savingAssessment ? <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></span> : 'Salvar Avaliacao'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
              )}
          </div>
      );
  }

  if (currentSubView === 'subscriptions') {
      return renderWithNotification(
          <div className="animate-fade-in pb-10">
              <PlansModal plans={plans} onClose={() => {}} onSave={handlePlanSave} onDelete={handlePlanDelete} />
          </div>
      );
  }

  // Settings View (Simplified)
  if (currentSubView === 'settings') {
      return renderWithNotification(
          <div className="animate-fade-in pb-10 max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Configurações da Conta</h2>
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
                  <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
                      <img src={trainer.avatar} className="w-20 h-20 rounded-full" alt="Profile" />
                      <div>
                          <button className="text-blue-600 font-bold text-sm hover:underline">Alterar Foto</button>
                          <p className="text-slate-400 text-xs mt-1">Recomendado: 400x400px</p>
                      </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nome</label>
                          <input className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-900" defaultValue={trainer.name} />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                          <input className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 text-slate-900" defaultValue={trainer.email} disabled />
                      </div>
                  </div>
                  <div className="pt-4 flex flex-col sm:flex-row gap-3">
                      <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-colors">
                        Salvar Alterações
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                            if (canInstallPwa) {
                                void promptInstallPwa();
                            } else {
                                showNotification('Abra no navegador do celular para instalar.', 'info');
                            }
                        }}
                        className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-xl font-bold shadow-sm hover:bg-slate-50 transition-colors"
                      >
                        Baixar atalho
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  return renderWithNotification(<div>Carregando...</div>);
};
