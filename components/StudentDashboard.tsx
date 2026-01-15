import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Student, Workout, Progression, WorkoutLog, ExerciseExecutionLog, AnamnesisQuestion } from '../types';
import { 
  X,
  PlayCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  Dumbbell,
  CreditCard,
  ArrowLeft,
  CheckCircle,
  Ruler,
  Plus,
  Video,
  FileText,
  FileVideo,
  Search,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Info,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  SkipForward,
  Award,
  Zap,
  Calendar as CalendarIcon,
  Filter,
  Layers,
  Camera,
  User,
  Edit2,
  ChevronRight,
  ExternalLink,
  ClipboardList,
  Bell,
  Lock,
  HelpCircle,
  LogOut,
  Activity,
  Scale,
  Calendar,
  Save,
  Check
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { studentService, authService } from '../services/dbService'; // Import
import { NotificationPopup } from './NotificationPopup';
import Model, { MuscleType, IMuscleStats, IExerciseData } from 'react-body-highlighter';
import { usePwaInstall } from './usePwaInstall';

interface StudentDashboardProps {
  student: Student;
  currentSubView: string;
  onRefreshData?: () => void;
}

const MEASUREMENT_LABELS: Record<string, string> = {
  shoulders: 'Ombros',
  chest: 'Peitoral',
  waist: 'Cintura',
  hips: 'Quadril',
  armLeft: 'Braco Esq.',
  armRight: 'Braco Dir.',
  forearmLeft: 'Antebraco Esq.',
  forearmRight: 'Antebraco Dir.',
  thighLeft: 'Coxa Esq.',
  thighRight: 'Coxa Dir.',
  calfLeft: 'Panturrilha Esq.',
  calfRight: 'Panturrilha Dir.',
};
const getDelta = (c: number, p: number | undefined) => ({ val: 0, percent: 0, icon: Minus, color: '' });
const ExerciseTimer = ({defaultTime, onComplete}: any) => <div>Timer (Simulado)</div>;

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ student: initialStudent, currentSubView, onRefreshData }) => {
  const [student, setStudent] = useState(initialStudent); 
  const { canInstall, promptInstall } = usePwaInstall();
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [executionData, setExecutionData] = useState<Record<number, Record<number, string>>>({});
  const [currentExercise, setCurrentExercise] = useState(0);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(0);
  const [completedSets, setCompletedSets] = useState<Record<number, number>>({});
  const [restTimer, setRestTimer] = useState(0);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [selectedProgression, setSelectedProgression] = useState<Progression | null>(null);
  const [selectedWorkoutLog, setSelectedWorkoutLog] = useState<WorkoutLog | null>(null);
  const [showTrainingCalendar, setShowTrainingCalendar] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);
  const [trainingQuery, setTrainingQuery] = useState('');
  const [trainingTypeFilter, setTrainingTypeFilter] = useState('Todos');
  const [trainingCategoryFilter, setTrainingCategoryFilter] = useState('Todas');
  const [settingsView, setSettingsView] = useState<'main' | 'profile' | 'notifications' | 'security' | 'support'>('main');
  const [profileDraft, setProfileDraft] = useState({
    name: initialStudent.name,
    email: initialStudent.email,
    phone: initialStudent.phone,
    birthDate: initialStudent.birthDate,
    goals: initialStudent.goals
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState({
    workoutReminders: true,
    progressUpdates: true,
    appNews: false
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [securityDraft, setSecurityDraft] = useState({
    password: '',
    confirmPassword: ''
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [showAnamnesisModal, setShowAnamnesisModal] = useState(false);
  const [anamnesisDraft, setAnamnesisDraft] = useState<AnamnesisQuestion[]>(initialStudent.anamnesis || []);
  const [savingAnamnesis, setSavingAnamnesis] = useState(false);
  const [showSelfAssessmentModal, setShowSelfAssessmentModal] = useState(false);
  const [selfAssessmentDraft, setSelfAssessmentDraft] = useState<Record<string, string>>({});
  const [selfAssessmentWeight, setSelfAssessmentWeight] = useState('');
  const [savingSelfAssessment, setSavingSelfAssessment] = useState(false);
  const [activeBodyRegion, setActiveBodyRegion] = useState<'torso' | 'arms' | 'legs' | null>(null);
  const [measurementGroupFilter, setMeasurementGroupFilter] = useState<'all' | 'torso' | 'arms' | 'legs'>('all');
  const [isMobileView, setIsMobileView] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    variant?: 'success' | 'error' | 'info';
    title?: string;
  } | null>(null);

  const showNotification = (message: string, variant: 'success' | 'error' | 'info' = 'info', title?: string) => {
    setNotification({ message, variant, title });
  };
  
  // Update local state if props change (re-fetch)
  useEffect(() => {
      setStudent(initialStudent);
      setProfileDraft({
        name: initialStudent.name,
        email: initialStudent.email,
        phone: initialStudent.phone,
        birthDate: initialStudent.birthDate,
        goals: initialStudent.goals
      });
      setAnamnesisDraft(initialStudent.anamnesis || []);
  }, [initialStudent]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const key = `elipersonal_notifications_${initialStudent.id}`;
    const stored = localStorage.getItem(key);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored);
      setNotificationPrefs((prev) => ({ ...prev, ...parsed }));
    } catch (error) {
      console.warn('Erro ao carregar preferencias de notificacao.', error);
    }
  }, [initialStudent.id]);

  useEffect(() => {
    if (currentSubView !== 'settings') {
      setSettingsView('main');
    }
  }, [currentSubView]);

  useEffect(() => {
    setSelectedCalendarDay(null);
  }, [calendarMonth]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const handleChange = () => setIsMobileView(mediaQuery.matches);
    handleChange();
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (!activeWorkout) return;
    setCurrentExercise(0);
    setExpandedExercise(0);
    setCompletedSets({});
    setRestTimer(0);
    setWorkoutTimer(0);
    if (typeof window === 'undefined') return;
    const key = `elipersonal_weights_${student.id}_${activeWorkout.id}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        setExecutionData(JSON.parse(stored));
        return;
      }
    } catch (error) {
      console.warn('Nao foi possivel restaurar pesos.', error);
    }
    setExecutionData({});
  }, [activeWorkout?.id]);

  useEffect(() => {
    if (!activeWorkout || typeof window === 'undefined') return;
    const key = `elipersonal_weights_${student.id}_${activeWorkout.id}`;
    try {
      localStorage.setItem(key, JSON.stringify(executionData));
    } catch (error) {
      console.warn('Nao foi possivel salvar pesos.', error);
    }
  }, [executionData, activeWorkout?.id, student.id]);

  useEffect(() => {
    if (!activeWorkout) return;
    const interval = setInterval(() => {
      setWorkoutTimer((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [activeWorkout]);

  useEffect(() => {
    if (restTimer <= 0) return;
    const interval = setInterval(() => {
      setRestTimer((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [restTimer]);

  // Derived
  const activeWorkouts = (student.workouts || []).filter(w => w.status === 'ACTIVE');
  const archivedWorkouts = (student.workouts || []).filter(w => w.status === 'ARCHIVED');
  const sortedProgressions = (student.progressions || [])
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const sortedLogs = (student.logs || [])
    .slice()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const recentLogs = sortedLogs.slice(0, 3);
  const latestProgression = sortedProgressions[0];
  const nextWorkout = (() => {
    if (activeWorkouts.length === 0) return null;
    if (!sortedLogs.length) return activeWorkouts[0];
    const lastLog = sortedLogs[0];
    const lastIndex = activeWorkouts.findIndex((workout) => workout.id === lastLog.workoutId);
    if (lastIndex === -1) return activeWorkouts[0];
    const nextIndex = (lastIndex + 1) % activeWorkouts.length;
    return activeWorkouts[nextIndex] || activeWorkouts[0];
  })();
  const firstName = student.name.split(' ')[0] || student.name;
  const trainingContents = (student as any).trainingContents || (student as any).trainings || [];
  const notificationPopup = notification ? (
    <NotificationPopup
      message={notification.message}
      variant={notification.variant}
      title={notification.title}
      onClose={() => setNotification(null)}
    />
  ) : null;

  const measurementKeys = Object.keys(MEASUREMENT_LABELS);

  const renderWithNotification = (content: JSX.Element) => (
    <>
      {content}
      {notificationPopup}
    </>
  );

  const formatDate = (value?: string) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('pt-BR');
  };

  const formatDayKey = (value: string | Date) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds?: number) => {
    if (seconds === undefined || seconds === null) return '-';
    return formatTime(seconds);
  };

  const getWorkoutLetter = (title?: string) => {
    if (!title) return '';
    const directMatch = title.match(/treino\s+([a-z])/i);
    const fallbackMatch = title.match(/([a-z])\s*$/i);
    return (directMatch?.[1] || fallbackMatch?.[1] || '').toUpperCase();
  };

  const formatShortDate = (value?: string) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  };

  const parseRestSeconds = (rest?: string) => {
    if (!rest) return 60;
    const normalized = rest.toLowerCase();
    const numbers = normalized.match(/\d+/g)?.map((val) => Number(val)) || [];
    if (!numbers.length) return 60;
    if (normalized.includes(':') && numbers.length >= 2) {
      return Math.max(1, numbers[0] * 60 + numbers[1]);
    }
    if (normalized.includes('min')) {
      const minutes = numbers[0] || 0;
      const seconds = normalized.includes('seg') && numbers.length > 1 ? numbers[1] : 0;
      return Math.max(1, minutes * 60 + seconds);
    }
    return Math.max(1, numbers[0]);
  };

  const getGifSource = (exercise: any) => exercise.gifUrl || exercise.url_gif || exercise.urlGif || '';
  const getVideoSource = (exercise: any) => exercise.videoUrl || exercise.url_video || exercise.urlVideo || '';
  const preloadGifUrls = (urls: string[]) => {
    const uniqueUrls = Array.from(new Set(urls)).filter(Boolean);
    uniqueUrls.forEach((url) => {
      const img = new Image();
      img.src = url;
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });
  };

  useEffect(() => {
    if (!activeWorkout) return;
    const urls = (activeWorkout.exercises || [])
      .map(getGifSource)
      .filter(Boolean) as string[];
    if (!urls.length) return;
    urls.forEach((url) => {
      const img = new Image();
      img.src = url;
      if (img.decode) {
        img.decode().catch(() => {});
      }
    });
  }, [activeWorkout]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const activeUrls = activeWorkouts
      .flatMap((workout) => (workout.exercises || []).map(getGifSource))
      .filter(Boolean) as string[];
    if (!activeUrls.length) return;
    const timer = window.setTimeout(() => {
      preloadGifUrls(activeUrls);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [activeWorkouts]);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await studentService.updateProfile(student.id, profileDraft);
      setStudent((prev) => ({
        ...prev,
        name: profileDraft.name,
        email: profileDraft.email,
        phone: profileDraft.phone,
        birthDate: profileDraft.birthDate,
        goals: profileDraft.goals
      }));
      if (onRefreshData) onRefreshData();
      showNotification('Dados atualizados com sucesso!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Erro ao salvar dados.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveNotifications = () => {
    setSavingNotifications(true);
    try {
      const key = `elipersonal_notifications_${student.id}`;
      localStorage.setItem(key, JSON.stringify(notificationPrefs));
      showNotification('Preferencias salvas!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Erro ao salvar preferencias.', 'error');
    } finally {
      setSavingNotifications(false);
    }
  };

  const handleSavePassword = async () => {
    if (!securityDraft.password || securityDraft.password.length < 6) {
      showNotification('A senha deve ter pelo menos 6 caracteres.', 'error');
      return;
    }
    if (securityDraft.password !== securityDraft.confirmPassword) {
      showNotification('As senhas nao conferem.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await studentService.updatePassword(securityDraft.password);
      showNotification('Senha atualizada com sucesso!', 'success');
      setSecurityDraft({ password: '', confirmPassword: '' });
    } catch (error) {
      console.error(error);
      showNotification('Erro ao atualizar senha.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      window.location.reload();
    } catch (error) {
      console.error(error);
      showNotification('Erro ao sair da conta.', 'error');
    }
  };

  const handleAddAnamnesisItem = () => {
    setAnamnesisDraft((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, question: '', answer: '' }
    ]);
  };

  const handleUpdateAnamnesisItem = (id: string, field: 'question' | 'answer', value: string) => {
    setAnamnesisDraft((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveAnamnesisItem = (id: string) => {
    setAnamnesisDraft((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveAnamnesis = async () => {
    setSavingAnamnesis(true);
    try {
      await studentService.saveAnamnesis(student.id, anamnesisDraft);
      setStudent((prev) => ({ ...prev, anamnesis: anamnesisDraft }));
      setShowAnamnesisModal(false);
      showNotification('Anamnese salva com sucesso!', 'success');
    } catch (error) {
      console.error(error);
      showNotification('Erro ao salvar anamnese.', 'error');
    } finally {
      setSavingAnamnesis(false);
    }
  };


  // Logic
  const normalizeWeightInput = (value: string) => {
    const cleaned = value.replace(',', '.').replace(/[^\d.]/g, '');
    if (!cleaned) return '';
    const [intPart, ...decParts] = cleaned.split('.');
    if (!decParts.length) return intPart;
    return `${intPart}.${decParts.join('')}`;
  };

  const handleWeightChange = (exerciseIdx: number, setNum: number, val: string) => {
    setExecutionData(prev => ({
        ...prev,
        [exerciseIdx]: { ...(prev[exerciseIdx] || {}), [setNum]: val }
    }));
  };

  const handleWeightBlur = (exerciseIdx: number, setNum: number) => {
    const current = executionData[exerciseIdx]?.[setNum] || '';
    const normalized = normalizeWeightInput(String(current));
    setExecutionData(prev => ({
      ...prev,
      [exerciseIdx]: { ...(prev[exerciseIdx] || {}), [setNum]: normalized }
    }));
  };

  const applyWeightDelta = (exerciseIdx: number, setNum: number, delta: number) => {
    const currentRaw = executionData[exerciseIdx]?.[setNum] || '';
    const current = Number(normalizeWeightInput(String(currentRaw)));
    const base = Number.isFinite(current) ? current : 0;
    const next = Math.max(0, base + delta);
    const formatted = Number.isInteger(next) ? String(next) : next.toFixed(1);
    setExecutionData(prev => ({
      ...prev,
      [exerciseIdx]: { ...(prev[exerciseIdx] || {}), [setNum]: formatted }
    }));
  };

  const copyPreviousWeight = (exerciseIdx: number, setNum: number) => {
    if (setNum <= 1) return;
    const previous = executionData[exerciseIdx]?.[setNum - 1] || '';
    if (!previous) return;
    setExecutionData(prev => ({
      ...prev,
      [exerciseIdx]: { ...(prev[exerciseIdx] || {}), [setNum]: String(previous) }
    }));
  };

  const handleFinishWorkout = async () => {
    if (!activeWorkout) return;
    
    // Prepare Execution Log
    const executionLogs: ExerciseExecutionLog[] = activeWorkout.exercises.map((ex, idx) => {
        const setsData = executionData[idx] || {};
        const setsList = Object.keys(setsData)
            .map(setNum => {
                const raw = String(setsData[parseInt(setNum)] || '');
                const parsed = Number(normalizeWeightInput(raw));
                if (!Number.isFinite(parsed)) return null;
                return { setNumber: parseInt(setNum), weightKg: parsed };
            })
            .filter(Boolean) as { setNumber: number; weightKg: number }[];
        return { exerciseName: ex.name, sets: setsList };
    });

    const newLog: WorkoutLog = {
        id: Math.random().toString(), // Will be ignored by DB
        workoutId: activeWorkout.id,
        workoutTitle: activeWorkout.title,
        date: new Date().toISOString(),
        durationSeconds: workoutTimer,
        executionData: executionLogs
    };

    try {
        await studentService.logWorkout(student.id, newLog);
        if (typeof window !== 'undefined') {
          localStorage.removeItem(`elipersonal_weights_${student.id}_${activeWorkout.id}`);
        }
        showNotification('Treino finalizado com sucesso!', 'success');
        setActiveWorkout(null);
        setSelectedWorkoutLog(newLog);
        if (onRefreshData) onRefreshData();
    } catch (e) {
        showNotification('Erro ao salvar treino.', 'error');
        console.error(e);
    }
  };

  const renderWorkoutCard = (workout: Workout, variant: 'active' | 'archived' = 'active') => {
    const isArchived = variant === 'archived';
    const totalSets = workout.exercises.reduce((sum, exercise) => sum + (exercise.sets || 0), 0);
    const totalRestSeconds = workout.exercises.reduce(
      (sum, exercise) => sum + parseRestSeconds(exercise.rest),
      0
    );
    const averageRest = workout.exercises.length
      ? Math.round(totalRestSeconds / workout.exercises.length)
      : 0;
    const lastLog = (student.logs || [])
      .filter((log) => log.workoutId === workout.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const previewExercises = workout.exercises.slice(0, 3);
    const extraCount = Math.max(0, workout.exercises.length - previewExercises.length);

    return (
      <div
        key={workout.id}
        className={`bg-white border rounded-2xl p-5 shadow-sm transition-all hover:shadow-lg ${
          isArchived ? 'border-slate-200' : 'border-blue-100'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-lg text-slate-900">{workout.title}</h3>
              <span
                className={`text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full ${
                  isArchived ? 'bg-slate-100 text-slate-500' : 'bg-blue-100 text-blue-600'
                }`}
              >
                {isArchived ? 'Arquivado' : 'Ativo'}
              </span>
            </div>
            <p className="text-slate-600 text-sm">{workout.description || 'Treino personalizado'}</p>
          </div>
          <div className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full text-sm font-medium">
            {workout.exercises.length} exercicios
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <p className="text-xs text-slate-500">Series</p>
            <p className="text-lg font-bold text-slate-900">{totalSets || '-'}</p>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <p className="text-xs text-slate-500">Descanso medio</p>
            <p className="text-lg font-bold text-slate-900">{averageRest ? `${averageRest}s` : '-'}</p>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <p className="text-xs text-slate-500">Ultimo treino</p>
            <p className="text-sm font-semibold text-slate-900">
              {lastLog ? formatDate(lastLog.date) : '-'}
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
            <p className="text-xs text-slate-500">Criado em</p>
            <p className="text-sm font-semibold text-slate-900">
              {workout.assignedDate ? formatDate(workout.assignedDate) : '-'}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {previewExercises.map((exercise) => (
            <span
              key={`${workout.id}-${exercise.name}`}
              className="px-3 py-1 rounded-full bg-slate-100 text-xs text-slate-600"
            >
              {exercise.name}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-blue-50 text-xs text-blue-600">
              +{extraCount} exercicios
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            {lastLog ? `Ultima execucao: ${formatDate(lastLog.date)}` : 'Sem execucoes ainda'}
          </p>
          <button
            onClick={() => setActiveWorkout(workout)}
            className={`px-6 py-2.5 rounded-xl font-medium shadow-md transition-all flex items-center gap-2 ${
              isArchived
                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Play className="w-4 h-4" />
            {isArchived ? 'Revisar' : 'Iniciar'}
          </button>
        </div>
      </div>
    );
  };

  // Views Logic
  if (activeWorkout) {
      const exercises = activeWorkout.exercises || [];
      const totalExercises = exercises.length;
      const completedExercises = exercises.filter((ex, idx) => (completedSets[idx] || 0) >= ex.sets).length;
      const progress = totalExercises ? (completedExercises / totalExercises) * 100 : 0;

      const startRest = (seconds: number) => {
        setRestTimer(seconds);
      };

      const completeSet = (exerciseIndex: number) => {
        const current = completedSets[exerciseIndex] || 0;
        const limit = exercises[exerciseIndex]?.sets || 0;
        const nextValue = Math.min(current + 1, limit);
        setCompletedSets({
          ...completedSets,
          [exerciseIndex]: nextValue
        });
        if (nextValue >= limit) {
          const nextIndex = exerciseIndex + 1;
          if (nextIndex < exercises.length) {
            setCurrentExercise(nextIndex);
            setExpandedExercise(nextIndex);
          } else {
            setExpandedExercise(null);
          }
        }
      };

      const skipExercise = () => {
        if (currentExercise < exercises.length - 1) {
          const nextIndex = currentExercise + 1;
          setCurrentExercise(nextIndex);
          setExpandedExercise(nextIndex);
        }
      };

      return renderWithNotification(
        <div className="fixed inset-0 bg-gradient-to-br from-blue-50 via-white to-sky-50 text-slate-900 z-50 overflow-y-auto pb-24">
          <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-blue-100 z-20 shadow-sm">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h1 className="font-bold text-lg">{activeWorkout.title}</h1>
                  <p className="text-sm text-slate-600">{activeWorkout.description || 'Treino personalizado'}</p>
                </div>
                <button
                  onClick={() => setActiveWorkout(null)}
                  className="bg-slate-100 hover:bg-slate-200 p-2 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-600">
                      <strong className="text-blue-600">{completedExercises}</strong>/{totalExercises} exercicios
                    </span>
                    <span className="text-slate-600 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatTime(workoutTimer)}
                    </span>
                  </div>
                  <span className="font-bold text-blue-600">{progress.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {restTimer > 0 && (
            <div className="sticky top-[120px] bg-gradient-to-r from-blue-600 to-sky-500 p-5 shadow-lg z-10 animate-pulse">
              <div className="flex items-center justify-between max-w-4xl mx-auto">
                <div className="flex items-center gap-3">
                  <Timer className="w-6 h-6 text-white" />
                  <div>
                    <p className="text-sm text-blue-100">Descansando</p>
                    <p className="text-2xl font-bold text-white">{formatTime(restTimer)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setRestTimer(0)}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur text-white px-6 py-2 rounded-lg transition-all"
                >
                  Pular
                </button>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto p-6 space-y-4">
            {exercises.map((ex, index) => {
              const completed = completedSets[index] || 0;
              const isCompleted = completed >= ex.sets;
              const isCurrent = index === currentExercise;
              const isExpanded = expandedExercise === index;
              const restSeconds = parseRestSeconds(ex.rest);
              const gifSource = getGifSource(ex);
              const videoSource = getVideoSource(ex);
              const hasGif = Boolean(gifSource);
              const hasVideo = Boolean(videoSource);

              return (
                <div
                  key={`${ex.name}-${index}`}
                  className={`
                    rounded-2xl border-2 overflow-hidden transition-all
                    ${isCurrent ? 'border-blue-600 shadow-lg' : 'border-blue-100'}
                    ${isCompleted ? 'opacity-70' : ''}
                    bg-white
                  `}
                >
                  <button
                    onClick={() => {
                      setExpandedExercise(isExpanded ? null : index);
                      setCurrentExercise(index);
                    }}
                    className="w-full p-5 flex items-start justify-between text-left hover:bg-blue-50 transition-all"
                  >
                    <div className="flex gap-4 flex-1">
                      <div className="relative">
                        {hasGif ? (
                          <img
                            src={gifSource}
                            alt={ex.name}
                            className="w-20 h-20 object-contain rounded-lg bg-slate-100"
                            loading="eager"
                            decoding="async"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-blue-100 to-sky-100 flex items-center justify-center">
                            <Dumbbell className="w-8 h-8 text-blue-500" />
                          </div>
                        )}
                        {isCompleted && (
                          <div className="absolute inset-0 bg-blue-600/80 rounded-lg flex items-center justify-center">
                            <Check className="w-8 h-8 text-white" />
                          </div>
                        )}
                        {hasVideo && (
                          <div className="absolute -bottom-2 -right-2 bg-white border border-blue-100 text-blue-600 rounded-full p-1 shadow">
                            <Video className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-bold text-lg">{ex.name}</h3>
                          {isCurrent && !isCompleted && (
                            <div className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded-full text-xs">
                              <Zap className="w-3 h-3" />
                              Atual
                            </div>
                          )}
                          {isCompleted && (
                            <div className="flex items-center gap-1 bg-green-500 text-white px-3 py-1 rounded-full text-xs">
                              <Award className="w-3 h-3" />
                              Completo
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-3">
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">
                            {ex.sets} series
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                            {ex.reps} reps
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                            {ex.rest || `${restSeconds}s`} descanso
                          </span>
                          {ex.methodology && (
                            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                              {ex.methodology}
                            </span>
                          )}
                          {ex.cadence && (
                            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                              Cadencia {ex.cadence}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {Array.from({ length: ex.sets }).map((_, i) => (
                            <div
                              key={`${ex.name}-set-${i}`}
                              className={`
                                w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold
                                ${i < completed ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-300'}
                              `}
                            >
                              {i + 1}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0 ml-2" />
                    )}
                  </button>

                  <div
                    className={`border-t border-blue-100 bg-blue-50/50 transition-all duration-300 ease-out overflow-hidden ${
                      isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className={`p-6 space-y-4 transition-transform duration-300 ${isExpanded ? 'scale-100' : 'scale-95'}`}>
                      <div className="rounded-xl overflow-hidden">
                        {hasGif ? (
                          <img
                            src={gifSource}
                            alt={ex.name}
                            className="w-full h-64 object-contain bg-slate-100"
                            loading="eager"
                            decoding="async"
                          />
                        ) : (
                          <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-sky-100 flex items-center justify-center">
                            <Dumbbell className="w-12 h-12 text-blue-500" />
                          </div>
                        )}
                      </div>

                      {hasVideo && (
                        <a
                          href={videoSource}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full bg-white border border-blue-200 hover:bg-blue-50 text-blue-600 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                        >
                          <Video className="w-5 h-5" />
                          Assistir video no YouTube
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-white border border-blue-100 rounded-xl p-3">
                          <p className="text-xs text-slate-500">Series x reps</p>
                          <p className="text-lg font-bold text-slate-900">{ex.sets} x {ex.reps}</p>
                        </div>
                        <div className="bg-white border border-blue-100 rounded-xl p-3">
                          <p className="text-xs text-slate-500">Descanso</p>
                          <p className="text-lg font-bold text-slate-900">{restSeconds}s</p>
                        </div>
                        <div className="bg-white border border-blue-100 rounded-xl p-3">
                          <p className="text-xs text-slate-500">Metodologia</p>
                          <p className="text-lg font-bold text-slate-900">{ex.methodology || 'Serie normal'}</p>
                        </div>
                        <div className="bg-white border border-blue-100 rounded-xl p-3">
                          <p className="text-xs text-slate-500">Cadencia</p>
                          <p className="text-lg font-bold text-slate-900">{ex.cadence || '-'}</p>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Timer className="w-4 h-4 text-indigo-600" />
                          <p className="text-sm font-bold text-indigo-700">Tempo de execucao</p>
                        </div>
                        <p className="text-lg font-bold text-indigo-900">{ex.cadence || 'Cadencia nao informada'}</p>
                        <p className="text-xs text-indigo-600 mt-1">Excentrica - Pausa - Concentrica - Pausa</p>
                      </div>

                      <div className="bg-white border border-blue-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-sm text-blue-700">Carga por serie (kg)</p>
                          <span className="text-xs text-slate-400">Salvamento automatico</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {Array.from({ length: ex.sets }).map((_, i) => {
                            const setNumber = i + 1;
                            return (
                              <div key={`${ex.name}-input-${i}`} className="rounded-xl border border-slate-200 p-3 bg-slate-50">
                                <div className="flex items-center justify-between mb-2">
                                  <label className="text-xs font-semibold text-slate-600">Serie {setNumber}</label>
                                  <button
                                    type="button"
                                    onClick={() => copyPreviousWeight(index, setNumber)}
                                    disabled={setNumber === 1}
                                    className="text-[10px] text-blue-600 disabled:text-slate-300"
                                  >
                                    Copiar anterior
                                  </button>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => applyWeightDelta(index, setNumber, -2.5)}
                                    className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                  >
                                    -2.5
                                  </button>
                                  <div className="flex-1 relative">
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      className="w-full text-center border border-slate-200 rounded-lg py-2.5 bg-white text-slate-900 pr-8"
                                      placeholder="0.0"
                                      value={executionData[index]?.[setNumber] || ''}
                                      onChange={(event) => handleWeightChange(index, setNumber, event.target.value)}
                                      onBlur={() => handleWeightBlur(index, setNumber)}
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                                      kg
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => applyWeightDelta(index, setNumber, 2.5)}
                                    className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                  >
                                    +2.5
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {ex.notes && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                          <p className="font-bold text-sm text-amber-700 mb-2">Observacao importante</p>
                          <p className="text-sm text-amber-900">{ex.notes}</p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <button
                          onClick={() => completeSet(index)}
                          disabled={isCompleted}
                          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400"
                        >
                          <Check className="w-5 h-5" />
                          Completar serie {Math.min(completed + 1, ex.sets)}/{ex.sets}
                        </button>
                        <button
                          onClick={() => startRest(restSeconds)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-4 font-bold text-slate-700 shadow-sm transition-all hover:border-blue-200 hover:bg-blue-50"
                        >
                          <Timer className="w-5 h-5" />
                          Iniciar descanso • {restSeconds}s
                        </button>
                      </div>

                      {!isCompleted && index < exercises.length - 1 && (
                        <button
                          onClick={skipExercise}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
                        >
                          <SkipForward className="w-4 h-4" />
                          Pular exercicio
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {progress === 100 ? (
              <button
                onClick={handleFinishWorkout}
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-md"
              >
                Finalizar e salvar
              </button>
            ) : (
              <button
                onClick={() => setActiveWorkout(null)}
                className="w-full mt-6 bg-white border-2 border-blue-200 hover:bg-blue-50 text-blue-600 py-4 rounded-xl font-bold text-lg transition-all"
              >
                Sair do treino
              </button>
            )}
          </div>
        </div>
      )
  }

  if (selectedWorkoutLog) {
      const logExercises = selectedWorkoutLog.executionData || [];
      const totalSets = logExercises.reduce((sum, item) => sum + (item.sets?.length || 0), 0);
      const totalWeight = logExercises.reduce(
        (sum, item) => sum + (item.sets || []).reduce((acc, set) => acc + (set.weightKg || 0), 0),
        0
      );

      return renderWithNotification(
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 text-slate-900 p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            <button
              type="button"
              onClick={() => setSelectedWorkoutLog(null)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </button>

            <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Resumo do treino</p>
                <h1 className="text-2xl font-bold text-slate-900">{selectedWorkoutLog.workoutTitle}</h1>
                <p className="text-sm text-slate-500">{formatDate(selectedWorkoutLog.date)}</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <p className="text-xs text-slate-400">Tempo total</p>
                  <p className="text-lg font-bold">{formatDuration(selectedWorkoutLog.durationSeconds)}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <p className="text-xs text-slate-400">Exercicios</p>
                  <p className="text-lg font-bold">{logExercises.length}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <p className="text-xs text-slate-400">Series feitas</p>
                  <p className="text-lg font-bold">{totalSets}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <p className="text-xs text-slate-400">Peso total</p>
                  <p className="text-lg font-bold">{totalWeight.toFixed(1)} kg</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900">Exercicios executados</h2>
              {logExercises.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-5 text-slate-500 text-sm">
                  Nenhum detalhe de execucao registrado.
                </div>
              ) : (
                logExercises.map((exercise, index) => (
                  <div key={`${exercise.exerciseName}-${index}`} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold text-slate-900">{exercise.exerciseName}</h3>
                      <span className="text-xs font-semibold text-blue-600">
                        {(exercise.sets || []).length} series
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(exercise.sets || []).map((set) => (
                        <div key={`${exercise.exerciseName}-${set.setNumber}`} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                          <p className="text-xs text-slate-400">Serie {set.setNumber}</p>
                          <p className="text-lg font-bold text-slate-900">{set.weightKg || 0} kg</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      );
  }

  // Dashboard View
  if (currentSubView === 'dashboard') {
    const trainingsThisMonth = (student.logs || []).filter((log) => {
      const logDate = new Date(log.date);
      const now = new Date();
      return logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear();
    }).length;

    const heroTitle = nextWorkout
      ? `${nextWorkout.title}${nextWorkout.description ? ` - ${nextWorkout.description}` : ''}`
      : 'Sem treino programado';
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const monthEnd = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0);
    const monthDays = monthEnd.getDate();
    const monthOffset = monthStart.getDay();
    const monthLogs = (student.logs || []).filter((log) => {
      const date = new Date(log.date);
      return date.getMonth() === calendarMonth.getMonth() && date.getFullYear() === calendarMonth.getFullYear();
    });
    const logsByDay = monthLogs.reduce<Record<string, WorkoutLog[]>>((acc, log) => {
      const key = formatDayKey(log.date);
      if (!key) return acc;
      if (!acc[key]) acc[key] = [];
      acc[key].push(log);
      return acc;
    }, {});
    const calendarCells = [
      ...Array.from({ length: monthOffset }).map(() => null),
      ...Array.from({ length: monthDays }).map((_, index) => index + 1)
    ];
    const selectedDayLogs = selectedCalendarDay
      ? (logsByDay[selectedCalendarDay] || []).slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      : [];

    return renderWithNotification(
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 text-slate-900 p-6 rounded-3xl shadow-sm border border-blue-100">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent mb-1">
            Eli Personal
          </h1>
          <p className="text-slate-600">Ola {firstName}, pronto para treinar hoje?</p>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-sky-500 rounded-3xl p-6 mb-6 shadow-xl text-white">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-blue-100 text-sm mb-1">Treino de Hoje</p>
              <h2 className="text-2xl font-bold mb-2">{heroTitle}</h2>
              <div className="flex items-center gap-4 text-sm text-blue-100">
                <span>{nextWorkout ? `${nextWorkout.exercises.length} exercicios` : 'Sem treino'}</span>
                <span>•</span>
                <span>{nextWorkout ? '45-60 min' : 'Consulte seu personal'}</span>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
              <Dumbbell className="w-8 h-8" />
            </div>
          </div>
          <button
            onClick={() => nextWorkout && setActiveWorkout(nextWorkout)}
            disabled={!nextWorkout}
            className="w-full bg-white text-blue-600 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5 fill-current" />
            Iniciar Treino Agora
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-5 shadow-md border border-blue-100">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-100 p-2.5 rounded-xl">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <p className="text-slate-500 text-sm mb-1">Plano Atual</p>
            <p className="text-2xl font-bold text-slate-900">{student.subscription?.planName || 'Sem plano'}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowTrainingCalendar(true)}
            className="bg-white rounded-2xl p-5 shadow-md border border-blue-100 text-left hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-sky-100 p-2.5 rounded-xl">
                <Calendar className="w-5 h-5 text-sky-600" />
              </div>
            </div>
            <p className="text-slate-500 text-sm mb-1">Treinos no Mes</p>
            <p className="text-2xl font-bold text-slate-900">{trainingsThisMonth}</p>
          </button>
        </div>

        <button
          onClick={() => nextWorkout && setActiveWorkout(nextWorkout)}
          disabled={!nextWorkout}
          className="w-full bg-white hover:bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 mb-6 transition-all flex items-center justify-center gap-3 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Calendar className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-blue-600">Registrar Treino do Dia</span>
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4 text-slate-900">Seus Treinos</h2>
          <div className="space-y-4">
            {activeWorkouts.length === 0 && (
              <div className="bg-white border border-blue-100 rounded-2xl p-5 text-slate-500 text-sm">
                Nenhum treino ativo no momento.
              </div>
            )}
            {activeWorkouts.map((workout) => {
              const lastLog = (student.logs || [])
                .filter((log) => log.workoutId === workout.id)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

              return (
                <div
                  key={workout.id}
                  className="bg-white border border-blue-100 rounded-2xl p-5 hover:shadow-lg transition-all shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg text-slate-900">{workout.title}</h3>
                        <div className="bg-blue-500 w-2 h-2 rounded-full"></div>
                      </div>
                      <p className="text-slate-600">{workout.description || 'Treino personalizado'}</p>
                    </div>
                    <div className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full text-sm font-medium">
                      {workout.exercises.length} exercicios
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                      Ultimo treino: {lastLog ? formatDate(lastLog.date) : '-'}
                    </p>
                    <button
                      onClick={() => setActiveWorkout(workout)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 transition-all font-medium shadow-md"
                    >
                      <Play className="w-4 h-4" />
                      Iniciar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {showTrainingCalendar && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center z-50 p-4 py-6 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Calendario de Treinos</h3>
                  <p className="text-xs text-slate-500">
                    {calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTrainingCalendar(false)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}
                    className="text-slate-500 hover:text-blue-600"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="font-semibold text-slate-700">
                    {calendarMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}
                    className="text-slate-500 hover:text-blue-600"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-2 text-xs text-slate-400 font-semibold">
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'].map((label) => (
                    <div key={label} className="text-center">
                      {label}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {calendarCells.map((day, index) => {
                    if (!day) {
                      return <div key={`empty-${index}`} className="h-14" />;
                    }
                    const dayDate = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day);
                    const key = formatDayKey(dayDate);
                    const dayLogs = logsByDay[key] || [];
                    const lastLog = dayLogs.length
                      ? dayLogs.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
                      : null;
                    const workoutLetter = lastLog ? getWorkoutLetter(lastLog.workoutTitle) : '';
                    const isSelected = selectedCalendarDay === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedCalendarDay(key)}
                        className={`min-h-[72px] rounded-xl border text-xs font-semibold flex flex-col items-center justify-start gap-1 px-1 py-1 ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 text-slate-700 hover:border-blue-300'
                        }`}
                        title={lastLog?.workoutTitle || ''}
                      >
                        <span className="text-sm">{day}</span>
                        {workoutLetter && (
                          <span className="text-xs text-blue-600 font-bold">{workoutLetter}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedCalendarDay && (
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <h4 className="text-sm font-semibold text-slate-700">
                      Treinos em {formatDate(`${selectedCalendarDay}T00:00:00`)}
                    </h4>
                    {selectedDayLogs.length === 0 ? (
                      <p className="text-sm text-slate-500">Nenhum treino registrado neste dia.</p>
                    ) : (
                      <div className="space-y-2">
                        {selectedDayLogs.map((log) => (
                          <button
                            key={log.id}
                            type="button"
                            onClick={() => {
                              setSelectedWorkoutLog(log);
                              setShowTrainingCalendar(false);
                            }}
                            className="w-full flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-left hover:border-blue-200"
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{log.workoutTitle}</p>
                              <p className="text-xs text-slate-500">{formatDuration(log.durationSeconds)}</p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentSubView === 'workouts') {
    const totalActiveExercises = activeWorkouts.reduce((sum, workout) => sum + workout.exercises.length, 0);
    const totalActiveSets = activeWorkouts.reduce(
      (sum, workout) => sum + workout.exercises.reduce((setsSum, ex) => setsSum + (ex.sets || 0), 0),
      0
    );
    const lastLog = sortedLogs[0];
    return renderWithNotification(
      <div className="space-y-8 animate-fade-in">
        <header>
          <h2 className="text-2xl font-bold text-slate-800">Treinos</h2>
          <p className="text-slate-500 text-sm">Selecione um treino para iniciar.</p>
        </header>

        <section className="space-y-4">
          <h3 className="text-lg font-bold text-slate-800">Resumo das fichas</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-400 font-bold">Treinos ativos</p>
              <p className="text-2xl font-bold text-slate-900 mt-2">{activeWorkouts.length}</p>
              <p className="text-xs text-slate-400 mt-1">fichas</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-400 font-bold">Exercicios ativos</p>
              <p className="text-2xl font-bold text-slate-900 mt-2">{totalActiveExercises}</p>
              <p className="text-xs text-slate-400 mt-1">total</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-400 font-bold">Series totais</p>
              <p className="text-2xl font-bold text-slate-900 mt-2">{totalActiveSets}</p>
              <p className="text-xs text-slate-400 mt-1">estimadas</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-400 font-bold">Ultimo treino</p>
              <p className="text-sm font-semibold text-slate-900 mt-2 truncate">
                {lastLog ? lastLog.workoutTitle : 'Sem registros'}
              </p>
              <p className="text-xs text-slate-400 mt-1">{lastLog ? formatDate(lastLog.date) : '-'}</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Ativos</h3>
            <span className="text-xs text-slate-400">{activeWorkouts.length} fichas</span>
          </div>
          {activeWorkouts.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
              Nenhum treino ativo.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeWorkouts.map((workout) => renderWorkoutCard(workout, 'active'))}
            </div>
          )}
        </section>
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Arquivados</h3>
            <span className="text-xs text-slate-400">{archivedWorkouts.length} fichas</span>
          </div>
          {archivedWorkouts.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
              Nenhum treino arquivado.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {archivedWorkouts.map((workout) => renderWorkoutCard(workout, 'archived'))}
            </div>
          )}
        </section>
      </div>
    );
  }

  if (currentSubView === 'progression') {
    const weightSeries = sortedProgressions.filter((item) => typeof item.value === 'number');
    const fatSeries = sortedProgressions.filter((item) => typeof item.bodyFat === 'number');
    const muscleSeries = sortedProgressions.filter((item) => typeof item.muscleMass === 'number');
    const measurementEntries = sortedProgressions.filter((item) =>
      item.bodyMeasurements && Object.values(item.bodyMeasurements).some((value) => typeof value === 'number')
    );
    const latestMeasuresAssessment = measurementEntries[0] || null;
    const previousMeasuresAssessment = measurementEntries[1] || null;
    const latestMeasures = latestMeasuresAssessment?.bodyMeasurements || {};
    const previousMeasures = previousMeasuresAssessment?.bodyMeasurements || {};
    const latestWeightValue = weightSeries[0]?.value;
    const measureGroups = [
      {
        id: 'torso',
        label: 'Tronco',
        color: '#3b82f6',
        textClass: 'text-blue-600',
        bgClass: 'bg-blue-50',
        keys: ['shoulders', 'chest', 'waist', 'hips'],
        marker: { x: '52%', y: '30%' }
      },
      {
        id: 'arms',
        label: 'Bracos',
        color: '#10b981',
        textClass: 'text-emerald-600',
        bgClass: 'bg-emerald-50',
        keys: ['armLeft', 'armRight', 'forearmLeft', 'forearmRight'],
        marker: { x: '24%', y: '42%' }
      },
      {
        id: 'legs',
        label: 'Pernas',
        color: '#6366f1',
        textClass: 'text-indigo-600',
        bgClass: 'bg-indigo-50',
        keys: ['thighLeft', 'thighRight', 'calfLeft', 'calfRight'],
        marker: { x: '58%', y: '72%' }
      }
    ];
    const activeGroup = activeBodyRegion
      ? measureGroups.find((group) => group.id === activeBodyRegion) || null
      : null;
    const filteredGroup = measurementGroupFilter === 'all'
      ? null
      : measureGroups.find((group) => group.id === measurementGroupFilter) || null;
    const selectedMeasureGroup = activeGroup || filteredGroup;

    const getDeltaValue = (values: number[]) => {
      if (values.length < 2) return null;
      return values[0] - values[values.length - 1];
    };
    const getDeltaTone = (value: number | null) => {
      if (value === null) return 'text-slate-500';
      if (value > 0) return 'text-emerald-600';
      if (value < 0) return 'text-rose-600';
      return 'text-slate-500';
    };

    const weightValues = weightSeries.map((item) => item.value as number);
    const fatValues = fatSeries.map((item) => item.bodyFat as number);
    const muscleValues = muscleSeries.map((item) => item.muscleMass as number);

    const weightDelta = getDeltaValue(weightValues);
    const fatDelta = getDeltaValue(fatValues);
    const muscleDelta = getDeltaValue(muscleValues);

    const weightLabel = weightDelta !== null && weightDelta < 0 ? 'Peso perdido' : 'Peso ganho';
    const fatLabel = fatDelta !== null && fatDelta < 0 ? 'Gordura reduzida' : 'Gordura aumentou';
    const muscleLabel = muscleDelta !== null && muscleDelta > 0 ? 'Musculo ganho' : 'Musculo perdido';

    const weightDisplay = weightDelta !== null ? Math.abs(weightDelta).toFixed(1) : '-';
    const fatDisplay = fatDelta !== null ? Math.abs(fatDelta).toFixed(1) : '-';
    const muscleDisplay = muscleDelta !== null ? Math.abs(muscleDelta).toFixed(1) : '-';
    const weightTone = getDeltaTone(weightDelta);
    const fatTone = getDeltaTone(fatDelta);
    const muscleTone = getDeltaTone(muscleDelta);
    const lastMeasureDate = latestMeasuresAssessment?.date;

    const openSelfAssessmentModal = () => {
      const nextDraft: Record<string, string> = {};
      measurementKeys.forEach((key) => {
        const value = (latestMeasures as any)[key];
        nextDraft[key] = typeof value === 'number' ? String(value) : '';
      });
      setSelfAssessmentDraft(nextDraft);
      setSelfAssessmentWeight(
        typeof latestWeightValue === 'number' ? String(latestWeightValue) : ''
      );
      setShowSelfAssessmentModal(true);
    };

    const handleSaveSelfAssessment = async () => {
      const weightValue = selfAssessmentWeight.trim();
      const hasWeight = weightValue !== '' && !Number.isNaN(Number(weightValue));
      const measurementEntries = measurementKeys
        .map((key) => [key, selfAssessmentDraft[key]] as const)
        .filter(([, value]) => value !== undefined && value !== '' && !Number.isNaN(Number(value)));
      const hasMeasurements = measurementEntries.length > 0;

      if (!hasWeight && !hasMeasurements) {
        showNotification('Informe peso ou medidas corporais.', 'error');
        return;
      }

      const bodyMeasurements = hasMeasurements
        ? Object.fromEntries(measurementEntries.map(([key, value]) => [key, Number(value)]))
        : undefined;

      const newProgression: Progression = {
        id: `local-${Date.now()}`,
        date: new Date().toISOString(),
        type: hasMeasurements ? 'MEASUREMENT' : 'WEIGHT',
        value: hasWeight ? Number(weightValue) : undefined,
        bodyMeasurements,
        photos: [],
        notes: undefined
      };

      setSavingSelfAssessment(true);
      try {
        await studentService.saveMeasurement(student.id, newProgression);
        setStudent((prev) => ({
          ...prev,
          progressions: [newProgression, ...(prev.progressions || [])]
        }));
        setShowSelfAssessmentModal(false);
        showNotification('Medidas atualizadas com sucesso!', 'success');
        if (onRefreshData) onRefreshData();
      } catch (error) {
        console.error(error);
        showNotification('Erro ao salvar medidas.', 'error');
      } finally {
        setSavingSelfAssessment(false);
      }
    };

    const weightChartData = weightSeries
      .slice(0, 10)
      .reverse()
      .map((item) => ({
        date: formatShortDate(item.date),
        peso: item.value
      }));

    const formatMeasure = (value?: number) => (typeof value === 'number' ? `${value} cm` : '--');
    const getMeasureDelta = (key: string) => {
      const current = (latestMeasures as any)[key];
      const previous = (previousMeasures as any)[key];
      if (typeof current !== 'number' || typeof previous !== 'number') return null;
      return current - previous;
    };
    const formatDeltaValue = (value: number | null) => {
      if (value === null) return 'Sem comparacao';
      const sign = value > 0 ? '+' : '';
      return `${sign}${value.toFixed(1)} cm`;
    };
    const getMeasureTone = (value: number | null) => {
      if (value === null) return 'text-slate-500';
      if (value > 0) return 'text-emerald-600';
      if (value < 0) return 'text-rose-600';
      return 'text-slate-500';
    };

    const BodyDiagram = () => {
      const muscleGroups: Record<'torso' | 'arms' | 'legs', (typeof MuscleType)[keyof typeof MuscleType][]> = {
        torso: [MuscleType.CHEST, MuscleType.ABS, MuscleType.OBLIQUES, MuscleType.NECK],
        arms: [MuscleType.BICEPS, MuscleType.TRICEPS, MuscleType.FOREARM, MuscleType.FRONT_DELTOIDS],
        legs: [MuscleType.QUADRICEPS, MuscleType.HAMSTRING, MuscleType.CALVES, MuscleType.ABDUCTORS]
      };

      const activeGroupData: IExerciseData[] = activeBodyRegion
        ? [
            {
              name: activeGroup?.label || 'Medidas',
              muscles: muscleGroups[activeBodyRegion],
              frequency: 1
            }
          ]
        : [];

      const handleBodyClick = ({ muscle }: IMuscleStats) => {
        const isTorso = muscleGroups.torso.includes(muscle);
        const isArms = muscleGroups.arms.includes(muscle);
        const isLegs = muscleGroups.legs.includes(muscle);
        const nextRegion = isTorso ? 'torso' : isArms ? 'arms' : isLegs ? 'legs' : null;
        if (!nextRegion) return;
        if (isMobileView) {
          setActiveBodyRegion((prev) => (prev === nextRegion ? null : nextRegion));
          setMeasurementGroupFilter((prev) => (prev === nextRegion ? 'all' : nextRegion));
          return;
        }
        setActiveBodyRegion(nextRegion);
        setMeasurementGroupFilter(nextRegion);
      };

      const highlightColor = activeGroup?.color || '#60a5fa';

      return (
        <div className="relative">
          <style>{`
            .rbh polygon:hover {
              fill: ${highlightColor} !important;
              transition: fill 150ms ease;
            }
          `}</style>
          <Model
            data={activeGroupData}
            onClick={handleBodyClick}
            bodyColor="#e2e8f0"
            highlightedColors={[highlightColor]}
            style={{ width: '100%', maxWidth: '320px', margin: '0 auto' }}
            svgStyle={{ width: '100%', height: 'auto' }}
            type="anterior"
          />

          {isMobileView && activeGroup && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur px-4 py-3 shadow-lg min-w-[180px]"
              style={{ left: activeGroup.marker.x, top: activeGroup.marker.y }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={`h-2.5 w-2.5 rounded-full ${activeGroup.bgClass}`} />
                <p className={`text-sm font-semibold ${activeGroup.textClass}`}>{activeGroup.label}</p>
              </div>
              <div className="space-y-1">
                {activeGroup.keys.map((key) => {
                  const value = (latestMeasures as any)[key];
                  const deltaValue = getMeasureDelta(key);
                  const deltaTone = getMeasureTone(deltaValue);
                  return (
                    <div key={key} className="flex items-center justify-between text-xs text-slate-600">
                      <span>{MEASUREMENT_LABELS[key] || key}</span>
                      <span className="font-semibold text-slate-900">
                        {typeof value === 'number' ? `${value} cm` : '-'}
                      </span>
                      <span className={`ml-2 ${deltaTone}`}>{deltaValue === null ? '' : formatDeltaValue(deltaValue)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    };

    const getImc = (item: Progression) => {
      if (!item.value || !item.height) return null;
      const heightMeters = item.height / 100;
      if (!heightMeters) return null;
      return item.value / (heightMeters * heightMeters);
    };

    const ProgressCard = ({ avaliacao }: { avaliacao: Progression }) => {
      const imc = getImc(avaliacao);
      return (
        <button
          onClick={() => setSelectedProgression(avaliacao)}
          className="w-full bg-white border border-blue-100 rounded-xl p-5 hover:shadow-lg transition-all text-left shadow-sm"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span className="text-blue-600 font-medium">{formatDate(avaliacao.date)}</span>
              </div>
              <h3 className="font-bold text-lg">{avaliacao.title || 'Avaliacao Fisica'}</h3>
            </div>
            <Ruler className="w-5 h-5 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-slate-500">Peso</p>
              <p className="text-xl font-bold">{avaliacao.value ?? '-'} kg</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Gordura</p>
              <p className="text-xl font-bold">{avaliacao.bodyFat ?? '-'}%</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Musculo</p>
              <p className="text-xl font-bold">{avaliacao.muscleMass ?? '-'}%</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">IMC</p>
              <p className="text-xl font-bold">{imc ? imc.toFixed(1) : '-'}</p>
            </div>
          </div>
        </button>
      );
    };

    const ProgressModal = ({ avaliacao }: { avaliacao: Progression }) => {
      const imc = getImc(avaliacao);
      const circunferencias = avaliacao.bodyMeasurements || {};
      const progressionIndex = sortedProgressions.findIndex((item) => item.id === avaliacao.id);
      const previous = progressionIndex >= 0 ? sortedProgressions[progressionIndex + 1] : null;

      const computeDelta = (current?: number, prev?: number) => {
        if (typeof current !== 'number' || typeof prev !== 'number') return null;
        return current - prev;
      };

      const formatDelta = (value: number | null, suffix: string) => {
        if (value === null) return 'Sem comparacao';
        const sign = value > 0 ? '+' : '';
        return `${sign}${value.toFixed(1)} ${suffix} vs anterior`;
      };

      const deltaClass = (value: number | null) => {
        if (value === null) return 'text-slate-400';
        if (value > 0) return 'text-emerald-600';
        if (value < 0) return 'text-rose-600';
        return 'text-slate-500';
      };

      const weightDeltaValue = computeDelta(avaliacao.value, previous?.value);
      const fatDeltaValue = computeDelta(avaliacao.bodyFat, previous?.bodyFat);
      const muscleDeltaValue = computeDelta(avaliacao.muscleMass, previous?.muscleMass);

      return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center z-50 p-4 py-6 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-blue-100 max-w-3xl w-full shadow-2xl my-6 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-gradient-to-r from-blue-600 to-sky-500 text-white p-6 shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-blue-100 text-sm mb-1">Avaliacao Fisica</p>
                  <h2 className="text-2xl font-bold">{avaliacao.title || 'Avaliacao Fisica'}</h2>
                  <div className="flex flex-wrap gap-2 mt-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      {formatDate(avaliacao.date)}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
                      <Activity className="w-3.5 h-3.5" />
                      {avaliacao.type === 'WEIGHT' ? 'Peso' : 'Medidas'}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
                      <Ruler className="w-3.5 h-3.5" />
                      {avaliacao.height ?? '-'} cm
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1">
                      <Camera className="w-3.5 h-3.5" />
                      {(avaliacao.photos || []).length} fotos
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProgression(null)}
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-blue-700 mb-2">
                    <Scale className="w-4 h-4 text-blue-600" />
                    <span>Peso</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{avaliacao.value ?? '-'}</p>
                  <p className={`text-xs mt-1 ${deltaClass(weightDeltaValue)}`}>
                    {formatDelta(weightDeltaValue, 'kg')}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-sky-50 to-white border border-sky-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-sky-700 mb-2">
                    <TrendingDown className="w-4 h-4 text-sky-600" />
                    <span>Gordura</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{avaliacao.bodyFat ?? '-'}</p>
                  <p className={`text-xs mt-1 ${deltaClass(fatDeltaValue)}`}>
                    {formatDelta(fatDeltaValue, '%')}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-indigo-700 mb-2">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    <span>Musculo</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{avaliacao.muscleMass ?? '-'}</p>
                  <p className={`text-xs mt-1 ${deltaClass(muscleDeltaValue)}`}>
                    {formatDelta(muscleDeltaValue, '%')}
                  </p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-blue-700 mb-2">
                    <Ruler className="w-4 h-4 text-blue-600" />
                    <span>IMC</span>
                  </div>
                  <p className="text-3xl font-bold text-slate-900">{imc ? imc.toFixed(1) : '-'}</p>
                  <p className="text-xs text-slate-400 mt-1">Indice corporal</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Ruler className="w-4 h-4 text-blue-600" />
                    <h3 className="font-bold text-lg">Circunferencias (cm)</h3>
                  </div>
                  {Object.keys(circunferencias).length === 0 ? (
                    <p className="text-sm text-slate-500">Sem medidas registradas.</p>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(circunferencias).map(([parte, valor]) => (
                        <div key={parte} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                          <span className="text-slate-500 text-sm">{MEASUREMENT_LABELS[parte] || parte}</span>
                          <span className="font-semibold text-slate-900">{valor as number} cm</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <ClipboardList className="w-4 h-4 text-blue-600" />
                      <h3 className="font-bold text-lg">Observacoes do Personal</h3>
                    </div>
                    <p className="text-slate-700">
                      {avaliacao.notes || 'Nenhuma observacao registrada.'}
                    </p>
                  </div>

                  {(avaliacao.photos || []).length > 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <Camera className="w-4 h-4 text-blue-600" />
                        <h3 className="font-bold text-lg">Fotos</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {(avaliacao.photos || []).map((photo, index) => (
                          <img
                            key={`${avaliacao.id}-photo-${index}`}
                            src={photo}
                            alt={`Foto da avaliacao ${index + 1}`}
                            className="w-full h-28 rounded-xl object-cover border border-slate-200"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-5 text-sm text-slate-500">
                      Nenhuma foto anexada nesta avaliacao.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };

    return renderWithNotification(
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 text-slate-900 p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold">Meu Progresso</h1>
              </div>
              <p className="text-slate-400">Acompanhe sua evolucao atraves das avaliacoes fisicas</p>
            </div>
            <button
              type="button"
              onClick={openSelfAssessmentModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Atualizar medidas
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <p className={`text-sm mb-1 ${weightTone}`}>{weightLabel}</p>
              <p className={`text-3xl font-bold ${weightTone}`}>{weightDisplay} kg</p>
              <p className="text-xs text-slate-500 mt-1">Ultimos registros</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <p className={`text-sm mb-1 ${fatTone}`}>{fatLabel}</p>
              <p className={`text-3xl font-bold ${fatTone}`}>{fatDisplay}%</p>
              <p className="text-xs text-slate-500 mt-1">Ultimos registros</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <p className={`text-sm mb-1 ${muscleTone}`}>{muscleLabel}</p>
              <p className={`text-3xl font-bold ${muscleTone}`}>{muscleDisplay}%</p>
              <p className="text-xs text-slate-500 mt-1">Ultimos registros</p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Historico de Avaliacoes</h2>
            {sortedProgressions.length === 0 ? (
              <div className="bg-white border border-blue-100 rounded-xl p-5 text-slate-500 text-sm">
                Nenhuma avaliacao registrada.
              </div>
            ) : (
              <div className="space-y-4">
                {sortedProgressions.map((item) => (
                  <ProgressCard key={item.id} avaliacao={item} />
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold mb-4">Evolucao do Peso</h2>
            {weightChartData.length === 0 ? (
              <div className="bg-white border border-blue-100 rounded-xl p-5 text-slate-500 text-sm">
                Sem registros de peso.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weightChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="peso" stroke="#3b82f6" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Medidas Corporais</h2>
                <p className="text-xs text-slate-500">
                  {lastMeasureDate ? `Atualizado em ${formatDate(lastMeasureDate)}` : 'Sem medidas registradas.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {measureGroups.map((group) => {
                    const isSelected = measurementGroupFilter === group.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => {
                          setMeasurementGroupFilter((prev) => (prev === group.id ? 'all' : group.id));
                          setActiveBodyRegion((prev) => (prev === group.id ? null : group.id));
                        }}
                        className={`rounded-2xl border px-3 py-3 text-center transition-all ${
                          isSelected ? 'border-transparent shadow-md' : 'border-slate-100 hover:border-slate-200'
                        } ${isSelected ? group.bgClass : 'bg-white'}`}
                      >
                        <p className={`text-xs font-semibold ${group.textClass}`}>{group.label}</p>
                        <p className="text-xs text-slate-400 mt-2">Ver medidas</p>
                      </button>
                    );
                  })}
                </div>
                <BodyDiagram />
                {isMobileView && (
                  <p className="mt-4 text-xs text-slate-500 text-center">
                    Toque em uma regiao para ver as medidas.
                  </p>
                )}
                {!measurementEntries.length ? (
                  <p className="text-sm text-slate-500 text-center">Nenhuma medida corporal registrada.</p>
                ) : selectedMeasureGroup ? (
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${selectedMeasureGroup?.bgClass}`} />
                      <p className={`text-sm font-semibold ${selectedMeasureGroup?.textClass}`}>{selectedMeasureGroup?.label}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(selectedMeasureGroup?.keys || []).map((key) => {
                        const currentValue = (latestMeasures as any)[key];
                        const deltaValue = getMeasureDelta(key);
                        const deltaTone = getMeasureTone(deltaValue);
                        return (
                          <div key={key} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                            <span className="text-xs text-slate-500">{MEASUREMENT_LABELS[key] || key}</span>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-slate-900">
                                {typeof currentValue === 'number' ? `${currentValue} cm` : '-'}
                              </p>
                              <p className={`text-[11px] ${deltaTone}`}>{formatDeltaValue(deltaValue)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-500 text-center">
                    {isMobileView ? 'Toque em tronco, bracos ou pernas para ver os valores.' : 'Clique em tronco, bracos ou pernas para ver os valores.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {selectedProgression && <ProgressModal avaliacao={selectedProgression} />}
        {showSelfAssessmentModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center z-50 p-4 py-6 overflow-y-auto">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Atualizar medidas</h3>
                  <p className="text-sm text-slate-500">Preencha peso e/ou medidas corporais.</p>
                </div>
                <button type="button" onClick={() => setShowSelfAssessmentModal(false)}>
                  <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
                </button>
              </div>
              <div className="p-6 space-y-6 overflow-y-auto">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                    value={selfAssessmentWeight}
                    onChange={(event) => setSelfAssessmentWeight(event.target.value)}
                    placeholder="Ex: 80.5"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3">Medidas corporais (cm)</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {measurementKeys.map((key) => (
                      <div key={key}>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                          {MEASUREMENT_LABELS[key] || key}
                        </label>
                        <input
                          type="number"
                          className="w-full border border-slate-200 rounded-xl p-2.5 bg-white text-slate-900"
                          value={selfAssessmentDraft[key] || ''}
                          onChange={(event) =>
                            setSelfAssessmentDraft((prev) => ({ ...prev, [key]: event.target.value }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-slate-100 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowSelfAssessmentModal(false)}
                  className="flex-1 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveSelfAssessment}
                  disabled={savingSelfAssessment}
                  className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-xl shadow disabled:opacity-60"
                >
                  {savingSelfAssessment ? 'Salvando...' : 'Salvar medidas'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (currentSubView === 'anamnesis') {
    return (
      <div className="space-y-6 animate-fade-in">
        {(() => {
          const normalizedQuery = trainingQuery.trim().toLowerCase();
          const availableCategories = Array.from(
            new Set(trainingContents.map((item: any) => item.category).filter(Boolean))
          );
          const categoryOptions = ['Todas', ...availableCategories];
          const typeOptions = ['Todos', 'Video', 'Apostila', 'Guia'];
          const filteredTrainings = trainingContents.filter((item: any) => {
            const title = String(item.title || '').toLowerCase();
            const description = String(item.description || '').toLowerCase();
            const type = String(item.type || '').toLowerCase();
            const category = String(item.category || '');
            const matchesQuery = !normalizedQuery || title.includes(normalizedQuery) || description.includes(normalizedQuery);
            const matchesType = trainingTypeFilter === 'Todos' || type === trainingTypeFilter.toLowerCase();
            const matchesCategory = trainingCategoryFilter === 'Todas' || category === trainingCategoryFilter;
            return matchesQuery && matchesType && matchesCategory;
          });

          return (
            <>
              <header>
                <h2 className="text-2xl font-bold text-slate-800">Treinamentos</h2>
                <p className="text-slate-500 text-sm">Conteudos enviados pelo treinador para voce.</p>
              </header>

              <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-3 bg-slate-50">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    className="w-full bg-transparent text-sm text-slate-700 focus:outline-none"
                    placeholder="Buscar por titulo, tema ou instrucao"
                    value={trainingQuery}
                    onChange={(event) => setTrainingQuery(event.target.value)}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {typeOptions.map((type) => (
                    <button
                      key={type}
                      onClick={() => setTrainingTypeFilter(type)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                        trainingTypeFilter === type
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {categoryOptions.map((category) => (
                    <button
                      key={category}
                      onClick={() => setTrainingCategoryFilter(category)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                        trainingCategoryFilter === category
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </section>

              {filteredTrainings.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-500 text-sm">
                  Nenhum treinamento cadastrado ainda.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTrainings.map((item: any) => {
                    const type = String(item.type || 'Video');
                    const isVideo = type.toLowerCase() === 'video';
                    return (
                      <div key={item.id || item.title} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-bold text-slate-900">{item.title || 'Treinamento'}</h3>
                            <p className="text-sm text-slate-600">{item.description || 'Conteudo preparado pelo treinador.'}</p>
                          </div>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-600">
                            {type}
                          </span>
                        </div>

                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {isVideo ? (
                              <Video className="w-6 h-6 text-blue-600" />
                            ) : (
                              <FileText className="w-6 h-6 text-slate-500" />
                            )}
                            <div>
                              <p className="text-xs text-slate-500">Categoria</p>
                              <p className="text-sm font-semibold text-slate-900">{item.category || 'Geral'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500">Duracao</p>
                            <p className="text-sm font-semibold text-slate-900">{item.duration || '-'}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Nivel: {item.level || 'Livre'}</span>
                          <span>Instrutor: {item.author || 'Treinador'}</span>
                        </div>

                        {item.videoUrl ? (
                          <a
                            href={item.videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all"
                          >
                            <Play className="w-4 h-4" />
                            Assistir treinamento
                          </a>
                        ) : (
                          <button className="w-full bg-slate-100 text-slate-600 py-2.5 rounded-xl font-semibold">
                            Conteudo em breve
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          );
        })()}
      </div>
    );
  }

  if (currentSubView === 'settings') {
    const userInfo = {
      name: student.name,
      email: student.email,
      plan: student.subscription?.planName || '-',
      personal: (student as any).trainerName || (student as any).trainer?.name || 'Treinador'
    };

    const initials = userInfo.name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const SettingItem = ({ icon: Icon, title, subtitle, onClick }: any) => (
      <button
        type="button"
        onClick={onClick}
        className="w-full bg-white border border-blue-100 rounded-xl p-5 hover:shadow-lg transition-all flex items-center justify-between shadow-sm"
      >
        <div className="flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-lg">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-bold">{title}</h3>
            {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </button>
    );

    const renderBackButton = () => (
      <button
        type="button"
        onClick={() => setSettingsView('main')}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>
    );

    return renderWithNotification(
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 text-slate-900 p-6">
        <div className="max-w-2xl mx-auto space-y-8">
          {settingsView !== 'main' && renderBackButton()}

          {settingsView === 'main' && (
            <>
              <h1 className="text-3xl font-bold">Configuracoes</h1>

              <div className="bg-gradient-to-br from-blue-500/10 to-sky-500/10 border border-blue-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-gradient-to-br from-blue-600 to-sky-500 w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                    {initials || 'EP'}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{userInfo.name}</h2>
                    <p className="text-blue-600">{userInfo.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-white/10">
                  <div>
                    <p className="text-sm text-slate-400">Plano</p>
                    <p className="font-bold">{userInfo.plan}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Personal Trainer</p>
                    <p className="font-bold">{userInfo.personal}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <SettingItem
                  icon={User}
                  title="Dados pessoais"
                  subtitle="Edite suas informacoes"
                  onClick={() => setSettingsView('profile')}
                />
                <SettingItem
                  icon={Bell}
                  title="Notificacoes"
                  subtitle="Gerencie alertas e lembretes"
                  onClick={() => setSettingsView('notifications')}
                />
                <SettingItem
                  icon={Lock}
                  title="Privacidade e seguranca"
                  subtitle="Senha e autenticacao"
                  onClick={() => setSettingsView('security')}
                />
                <SettingItem
                  icon={HelpCircle}
                  title="Ajuda e suporte"
                  subtitle="FAQ e contato"
                  onClick={() => setSettingsView('support')}
                />
                <SettingItem
                  icon={ExternalLink}
                  title="Baixar atalho"
                  subtitle="Instale o app no celular"
                  onClick={() => {
                    if (canInstall) {
                      void promptInstall();
                    } else {
                      setNotificationMessage('Abra no navegador do celular para instalar.');
                      setShowNotification(true);
                    }
                  }}
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-bold text-slate-800">Anamnese</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAnamnesisModal(true)}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold shadow"
                  >
                    {(student.anamnesis || []).length ? 'Alterar anamnese' : 'Registrar anamnese'}
                  </button>
                </div>
                {(student.anamnesis || []).length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 text-slate-500 text-sm shadow-sm">
                    Nenhuma anamnese registrada.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {student.anamnesis.map((item) => (
                      <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                        <p className="text-xs text-slate-400 font-bold uppercase mb-2">Pergunta</p>
                        <p className="text-sm text-slate-700 font-semibold">{item.question}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase mt-4 mb-2">Resposta</p>
                        <p className="text-sm text-slate-600">{item.answer || 'Nao respondido'}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full bg-red-50 border border-red-200 rounded-xl p-5 hover:bg-red-100 transition-all flex items-center justify-center gap-3 text-red-600 shadow-sm"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-bold">Sair da conta</span>
              </button>

              <div className="text-center text-sm text-slate-500">
                <p>Eli Personal v1.0.0</p>
                <p className="mt-1">(c) 2024 Todos os direitos reservados</p>
              </div>
            </>
          )}

          {settingsView === 'profile' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Dados pessoais</h1>
                <p className="text-sm text-slate-500">Atualize suas informacoes principais.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nome completo</label>
                  <input
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                    value={profileDraft.name}
                    onChange={(event) => setProfileDraft((prev) => ({ ...prev, name: event.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                    value={profileDraft.email}
                    onChange={(event) => setProfileDraft((prev) => ({ ...prev, email: event.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Telefone</label>
                    <input
                      className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                      value={profileDraft.phone}
                      onChange={(event) => setProfileDraft((prev) => ({ ...prev, phone: event.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Data de nascimento</label>
                    <input
                      type="date"
                      className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                      value={profileDraft.birthDate}
                      onChange={(event) => setProfileDraft((prev) => ({ ...prev, birthDate: event.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Objetivos</label>
                  <textarea
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900 min-h-[96px]"
                    value={profileDraft.goals}
                    onChange={(event) => setProfileDraft((prev) => ({ ...prev, goals: event.target.value }))}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow disabled:opacity-60"
              >
                {savingProfile ? 'Salvando...' : 'Salvar alteracoes'}
              </button>
            </div>
          )}

          {settingsView === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Notificacoes</h1>
                <p className="text-sm text-slate-500">Controle quais alertas deseja receber.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                {[
                  {
                    key: 'workoutReminders',
                    title: 'Lembrete de treino',
                    subtitle: 'Avisos antes do horario planejado'
                  },
                  {
                    key: 'progressUpdates',
                    title: 'Resumo semanal',
                    subtitle: 'Receba seu progresso semanal'
                  },
                  {
                    key: 'appNews',
                    title: 'Novidades e conteudos',
                    subtitle: 'Atualizacoes e novos treinamentos'
                  }
                ].map((item) => (
                  <label key={item.key} className="flex items-center justify-between gap-4 border border-slate-100 rounded-xl p-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.subtitle}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={(notificationPrefs as any)[item.key]}
                      onChange={(event) =>
                        setNotificationPrefs((prev) => ({ ...prev, [item.key]: event.target.checked }))
                      }
                      className="h-5 w-5 text-blue-600"
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveNotifications}
                disabled={savingNotifications}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow disabled:opacity-60"
              >
                {savingNotifications ? 'Salvando...' : 'Salvar preferencias'}
              </button>
            </div>
          )}

          {settingsView === 'security' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Privacidade e seguranca</h1>
                <p className="text-sm text-slate-500">Atualize sua senha e proteja sua conta.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Nova senha</label>
                  <input
                    type="password"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                    value={securityDraft.password}
                    onChange={(event) => setSecurityDraft((prev) => ({ ...prev, password: event.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Confirmar senha</label>
                  <input
                    type="password"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-white text-slate-900"
                    value={securityDraft.confirmPassword}
                    onChange={(event) => setSecurityDraft((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleSavePassword}
                disabled={savingPassword}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow disabled:opacity-60"
              >
                {savingPassword ? 'Salvando...' : 'Atualizar senha'}
              </button>
            </div>
          )}

          {settingsView === 'support' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold">Ajuda e suporte</h1>
                <p className="text-sm text-slate-500">Precisa de ajuda? Fale com seu treinador.</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Email</p>
                  <p className="text-sm font-semibold text-slate-900">suporte@elipersonal.com</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Whatsapp</p>
                  <p className="text-sm font-semibold text-slate-900">(00) 00000-0000</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase font-bold">Horario</p>
                  <p className="text-sm font-semibold text-slate-900">Seg a Sex - 08:00 as 18:00</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {showAnamnesisModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <h3 className="text-lg font-bold">Anamnese</h3>
                <button type="button" onClick={() => setShowAnamnesisModal(false)}>
                  <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
                </button>
              </div>
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                {anamnesisDraft.length === 0 && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-500">
                    Nenhuma pergunta adicionada ainda.
                  </div>
                )}
                {anamnesisDraft.map((item) => (
                  <div key={item.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Pergunta</label>
                      <input
                        className="w-full border border-slate-200 rounded-lg p-2.5"
                        value={item.question}
                        onChange={(event) => handleUpdateAnamnesisItem(item.id, 'question', event.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Resposta</label>
                      <textarea
                        className="w-full border border-slate-200 rounded-lg p-2.5 min-h-[72px]"
                        value={item.answer}
                        onChange={(event) => handleUpdateAnamnesisItem(item.id, 'answer', event.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAnamnesisItem(item.id)}
                      className="text-xs text-red-600 font-semibold"
                    >
                      Remover
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddAnamnesisItem}
                  className="w-full border border-dashed border-slate-300 rounded-xl p-3 text-sm text-slate-600 hover:border-blue-400"
                >
                  Adicionar pergunta
                </button>
              </div>
              <div className="p-6 border-t border-slate-100 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAnamnesisModal(false)}
                  className="flex-1 py-3 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveAnamnesis}
                  disabled={savingAnamnesis}
                  className="flex-1 py-3 bg-blue-600 text-white font-semibold rounded-xl shadow disabled:opacity-60"
                >
                  {savingAnamnesis ? 'Salvando...' : 'Salvar anamnese'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return renderWithNotification(
    <div className="p-10 text-slate-500">Selecione uma opcao no menu.</div>
  );
};
