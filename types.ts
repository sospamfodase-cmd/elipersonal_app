
export type Role = 'TRAINER' | 'STUDENT';
export type ProgressionType = 'WEIGHT' | 'MEASUREMENT' | 'STRENGTH';

export interface Plan {
  id: string;
  name: string; // Ex: Mensal, Trimestral
  price: number;
  durationMonths: number;
  active: boolean;
}

export interface Subscription {
  planName: string;
  value: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface BodyMeasurements {
  shoulders: number;
  chest: number;
  waist: number;
  hips: number;
  armLeft: number; // biceps
  armRight: number;
  forearmLeft: number;
  forearmRight: number;
  thighLeft: number; // coxa
  thighRight: number;
  calfLeft: number; // panturrilha
  calfRight: number;
}

export interface Assessment {
  date: string;
  weight: number;
  height: number; // em cm
  bodyFat?: number; // %
  muscleMass?: number; // % ou kg
  visceralFat?: number;
  basalMetabolicRate?: number; // kcal
  measurements: BodyMeasurements;
  notes?: string;
  photos?: string[];
}

export interface Progression {
  id: string;
  date: string;
  type: ProgressionType;
  title?: string; // Novo campo para nome da avaliação
  value?: number; // Used for single value like Weight or Strength score
  height?: number;
  bodyFat?: number;
  muscleMass?: number;
  bodyMeasurements?: BodyMeasurements; // Used for full body measurements
  notes?: string;
  photos: string[];
}

export interface Exercise {
  name: string; // EXERCÍCIO
  methodology?: string; // METODOLOGIA (Ex: Bi-set, Drop-set)
  cadence?: string; // CADÊNCIA (Ex: 3010)
  sets: number; // SÉRIES
  reps: string; // REPS
  rest: string; // TEMPO INTERVALO (Ex: "60s")
  notes?: string; // OBSERVAÇÃO
  gifUrl?: string; // LINK GIF
  videoUrl?: string; // LINK VIDEO
  isDone?: boolean; // UI state
}

export interface MethodologyDetails {
  name: string;
  cadence?: string | null;
  sets?: string | null;
  reps?: string | null;
  rest?: string | null;
  notes?: string | null;
}

export interface Workout {
  id: string;
  title: string;
  description: string;
  exercises: Exercise[];
  assignedDate: string;
  status: 'ACTIVE' | 'ARCHIVED'; // Novo campo para controle de ativo/inativo
}

// Estrutura para salvar o peso usado em cada série
export interface ExerciseExecutionLog {
    exerciseName: string;
    sets: {
        setNumber: number;
        weightKg: number;
        reps?: number;
    }[];
}

export interface WorkoutLog {
  id: string;
  workoutId: string;
  workoutTitle: string;
  date: string; // ISO Date
  durationSeconds?: number;
  executionData?: ExerciseExecutionLog[]; // Dados detalhados de carga
}

export interface AnamnesisQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
}

export interface Student extends User {
  birthDate: string; // YYYY-MM-DD
  phone: string;
  subscription: Subscription;
  workouts: Workout[];
  progressions: Progression[];
  initialAssessment?: Assessment; // Novas medidas iniciais completas
  logs: WorkoutLog[]; // Histórico de treinos realizados
  goals: string;
  anamnesis: AnamnesisQuestion[];
}

export interface Trainer extends User {
  students: Student[];
  plans?: Plan[]; // Configuração de planos do treinador
}
