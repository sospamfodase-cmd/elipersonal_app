import { Student, Trainer } from '../types';

export const MOCK_STUDENTS: Student[] = [
  {
    id: 's1',
    name: 'Carlos Silva',
    email: 'carlos@example.com',
    birthDate: '1995-05-20',
    role: 'STUDENT',
    avatar: 'https://picsum.photos/100/100',
    phone: '11999999999',
    goals: 'Hipertrofia',
    anamnesis: [
      { id: 'q1', question: 'Possui alguma lesão?', answer: 'Não' },
      { id: 'q2', question: 'Toma algum medicamento?', answer: 'Não' },
      { id: 'q3', question: 'Qual seu nível de atividade diária?', answer: 'Sedentário (trabalho em escritório)' },
      { id: 'q4', question: 'Quantos dias pode treinar?', answer: '4 dias por semana' }
    ],
    subscription: {
      planName: 'Mensal',
      value: 150.00,
      startDate: '2023-10-01',
      endDate: '2025-12-01', // Active
      isActive: true,
    },
    initialAssessment: {
        date: '2023-09-01',
        weight: 80,
        height: 178,
        bodyFat: 22,
        muscleMass: 35,
        visceralFat: 8,
        basalMetabolicRate: 1850,
        measurements: {
            shoulders: 115,
            chest: 100,
            waist: 88,
            hips: 102,
            armLeft: 36,
            armRight: 36.5,
            forearmLeft: 29,
            forearmRight: 29.5,
            thighLeft: 58,
            thighRight: 58,
            calfLeft: 38,
            calfRight: 38
        },
        notes: 'Aluno iniciante, apresenta leve assimetria no braço direito. Objetivo principal é perda de gordura visceral e ganho de massa magra.',
        photos: []
    },
    logs: [
        { id: 'l1', workoutId: 'w1', workoutTitle: 'Treino A - Peito e Tríceps', date: '2023-10-25T10:00:00Z' },
        { id: 'l2', workoutId: 'w2', workoutTitle: 'Treino B - Costas e Bíceps', date: '2023-10-27T10:00:00Z' }
    ],
    workouts: [
      {
        id: 'w1',
        title: 'Treino A - Peito e Tríceps',
        description: 'Foco em força base e hipertrofia',
        assignedDate: '2023-10-25',
        status: 'ACTIVE',
        exercises: [
          { 
            name: 'Supino Reto com Barra', 
            methodology: 'Pirâmide Crescente',
            cadence: '3010',
            sets: 4, 
            reps: '12-10-8-6', 
            rest: '90s', 
            notes: 'Manter escápulas aduzidas e cotovelos levemente fechados.',
            gifUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjEx.../giphy.gif', // Placeholder link
            videoUrl: 'https://youtube.com/watch?v=...'
          },
          { 
            name: 'Crucifixo Inclinado', 
            methodology: 'Série Normal',
            cadence: '2020',
            sets: 3, 
            reps: '12', 
            rest: '60s',
            notes: 'Focar no alongamento do peitoral na descida.'
          },
          { 
            name: 'Tríceps Corda', 
            methodology: 'Drop-set na última',
            cadence: '2010',
            sets: 3, 
            reps: '15', 
            rest: '45s',
            gifUrl: 'https://media.giphy.com/media/...'
          },
          { 
            name: 'Tríceps Testa', 
            methodology: 'Falha Concêntrica',
            cadence: '3010',
            sets: 3, 
            reps: '10', 
            rest: '60s' 
          },
        ],
      },
      {
        id: 'w2',
        title: 'Treino B - Costas e Bíceps',
        description: 'Densidade e largura',
        assignedDate: '2023-10-26',
        status: 'ACTIVE',
        exercises: [
          { name: 'Puxada Alta', sets: 4, reps: '10', rest: '60s', cadence: '2020', methodology: 'Normal' },
          { name: 'Remada Curvada', sets: 3, reps: '12', rest: '60s', cadence: '2020', methodology: 'Normal' },
          { name: 'Rosca Direta', sets: 3, reps: '10', rest: '45s', cadence: '3030', methodology: 'Pico de Contração' },
        ],
      }
    ],
    progressions: [
      { 
        id: 'p1', 
        date: '2023-09-01', 
        type: 'WEIGHT', 
        value: 80, 
        notes: 'Início', 
        photos: [] 
      },
      { 
        id: 'p2', 
        date: '2023-10-01', 
        type: 'WEIGHT', 
        value: 78.5, 
        notes: 'Menos retenção', 
        photos: [] 
      },
      {
        id: 'p3',
        date: '2023-10-05',
        type: 'MEASUREMENT',
        bodyMeasurements: {
          shoulders: 120,
          chest: 105,
          waist: 85,
          hips: 100,
          armLeft: 38,
          armRight: 38.5,
          forearmLeft: 30,
          forearmRight: 30,
          thighLeft: 60,
          thighRight: 60,
          calfLeft: 40,
          calfRight: 40
        },
        notes: 'Primeira medição',
        photos: []
      }
    ]
  },
  {
    id: 's2',
    name: 'Ana Souza',
    email: 'ana@example.com',
    birthDate: '1990-12-12',
    role: 'STUDENT',
    avatar: 'https://picsum.photos/101/101',
    phone: '11988888888',
    goals: 'Perda de Peso',
    anamnesis: [],
    subscription: {
      planName: 'Trimestral',
      value: 400.00, // Total value
      startDate: '2023-08-01',
      endDate: '2023-10-28', // Expiring soon
      isActive: true,
    },
    logs: [],
    workouts: [],
    progressions: []
  },
  {
    id: 's3',
    name: 'Marcos Oliveira',
    email: 'marcos@example.com',
    birthDate: '1988-03-15',
    role: 'STUDENT',
    avatar: 'https://picsum.photos/102/102',
    phone: '11977777777',
    goals: 'Resistência',
    anamnesis: [],
    subscription: {
      planName: 'Mensal',
      value: 120.00,
      startDate: '2023-09-01',
      endDate: '2023-10-01', // Expired
      isActive: false,
    },
    logs: [],
    workouts: [],
    progressions: []
  }
];

export const MOCK_TRAINER: Trainer = {
  id: 't1',
  name: 'Eli Personal',
  email: 'eli@personal.com',
  role: 'TRAINER',
  avatar: 'https://picsum.photos/103/103',
  students: MOCK_STUDENTS
};