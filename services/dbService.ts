
import { supabase } from './supabase';
import { Student, Trainer, User, Role, Workout, Subscription, Progression, AnamnesisQuestion, WorkoutLog, Plan, MethodologyDetails } from '../types';

// --- HELPERS DE MAPEAMENTO (DB snake_case -> App camelCase) ---

const mapProfileToUser = (profile: any): User => ({
  id: profile.id,
  name: profile.nome || 'Usuário',
  email: profile.email,
  role: profile.tipo_usuario as Role,
  avatar: profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.nome}&background=random`
});

const mapSubscription = (sub: any): Subscription => ({
  planName: sub.nome_plano,
  value: Number(sub.valor),
  startDate: sub.data_inicio,
  endDate: sub.data_fim,
  isActive: sub.ativa
});

const mapPlan = (p: any): Plan => ({
    id: p.id,
    name: p.nome,
    price: Number(p.preco),
    durationMonths: p.duracao_meses,
    active: p.ativo
});

const mapWorkout = (w: any): Workout => ({
  id: w.id,
  title: w.titulo,
  description: w.descricao,
  exercises: w.exercicios || [], // JSONB já vem como objeto
  assignedDate: w.data_atribuicao,
  status: w.status === 'ATIVO' ? 'ACTIVE' : 'ARCHIVED'
});

const mapLog = (l: any): WorkoutLog => ({
  id: l.id,
  workoutId: l.treino_id,
  workoutTitle: l.titulo_treino || 'Treino Removido',
  date: l.data_conclusao,
  durationSeconds: l.duracao_segundos,
  executionData: l.dados_execucao || []
});

const mapProgression = (p: any): Progression => ({
  id: p.id,
  date: p.data,
  type: p.tipo === 'PESO' ? 'WEIGHT' : 'MEASUREMENT',
  title: p.titulo,
  value: p.peso !== null && p.peso !== undefined ? Number(p.peso) : undefined,
  height: p.altura ? Number(p.altura) : undefined,
  bodyFat: p.gordura_corporal ? Number(p.gordura_corporal) : undefined,
  muscleMass: p.massa_muscular ? Number(p.massa_muscular) : undefined,
  bodyMeasurements: p.medidas_corporais,
  notes: p.observacoes,
  photos: p.fotos || []
});

// --- SERVICES ---

const STORAGE_KEY_VIRTUAL_USER = 'elipersonal_virtual_user';

export const authService = {
  async login(email: string, password: string): Promise<{ user: User | null, error: string | null }> {
    const cleanEmail = email.toLowerCase().trim();
    
    // 1. Tentar Login Real no Supabase
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    
    if (!error && authData.user) {
        // Login Real com Sucesso
        const { data: profile } = await supabase.from('perfis').select('*').eq('id', authData.user.id).single();
        if (profile) {
            localStorage.removeItem(STORAGE_KEY_VIRTUAL_USER); // Limpa virtual se existir
            return { user: mapProfileToUser(profile), error: null };
        }
    }

    // 2. Fallback: "Virtual Login" para alunos criados manualmente sem Auth
    // Verifica se o email existe na tabela perfis e se é STUDENT
    const { data: profile } = await supabase
        .from('perfis')
        .select('*')
        .eq('email', cleanEmail)
        .eq('tipo_usuario', 'STUDENT')
        .single();

    if (profile) {
        // Validação Simplificada de Senha: Data de Nascimento (ddmmyyyy)
        // A data no banco vem como YYYY-MM-DD
        if (profile.data_nascimento) {
            const birthDateParts = profile.data_nascimento.split('-'); // [YYYY, MM, DD]
            const expectedPassword = `${birthDateParts[2]}${birthDateParts[1]}${birthDateParts[0]}`; // DDMMYYYY
            
            if (password === expectedPassword) {
                const user = mapProfileToUser(profile);
                // Persistir login virtual no LocalStorage
                localStorage.setItem(STORAGE_KEY_VIRTUAL_USER, JSON.stringify(user));
                return { user, error: null };
            } else {
                return { user: null, error: "Credenciais inválidas (Senha incorreta)." };
            }
        }
    }

    return { user: null, error: error?.message || "Usuário não encontrado" };
  },

  async signUp(email: string, password: string, name: string, role: Role): Promise<{ user: User | null, error: string | null }> {
    const cleanEmail = email.toLowerCase().trim();
    const { data: authData, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          name,
          role
        }
      }
    });

    if (error) return { user: null, error: error.message };
    
    // Se a sessão for criada imediatamente
    if (authData.session?.user) {
        await new Promise(r => setTimeout(r, 1000));

        const { data: profile } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', authData.session.user.id)
        .single();
        
        if (profile) return { user: mapProfileToUser(profile), error: null };
    }

    return { user: null, error: null };
  },

  async logout() {
    localStorage.removeItem(STORAGE_KEY_VIRTUAL_USER);
    return await supabase.auth.signOut();
  },

  async getCurrentUser(): Promise<User | null> {
    // 1. Tentar Sessão Real
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
        const { data: profile } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .single();
        return profile ? mapProfileToUser(profile) : null;
    }

    // 2. Tentar Sessão Virtual (Fallback)
    const virtualUserStr = localStorage.getItem(STORAGE_KEY_VIRTUAL_USER);
    if (virtualUserStr) {
        try {
            return JSON.parse(virtualUserStr) as User;
        } catch (e) {
            localStorage.removeItem(STORAGE_KEY_VIRTUAL_USER);
        }
    }

    return null;
  }
};

export const trainerService = {
  async getExerciseCatalog(trainerId: string) {
      const { data, error } = await supabase
        .from('catalogo_exercicios')
        .select('*')
        .eq('treinador_id', trainerId)
        .order('nome', { ascending: true });
      if (error) {
          console.error("Erro ao buscar catalogo de exercicios:", error);
          return [];
      }
      return data || [];
  },

  async getMethodologies(trainerId: string): Promise<MethodologyDetails[]> {
      const defaultOptions: MethodologyDetails[] = [
          { name: 'Serie Normal' },
          { name: 'Bi-set' },
          { name: 'Drop-set' },
          { name: 'Piramide' },
          { name: 'Pico de Contracao' },
          { name: 'Isometria' }
      ];

      const { data, error } = await supabase
        .from('metodologias')
        .select('nome, cadencia, series, reps, tempo_intervalo, observacao')
        .eq('treinador_id', trainerId)
        .order('nome', { ascending: true });

      if (error) {
          console.warn("Tabela de metodologias nao encontrada ou sem permissao. Usando padrao.", error);
          return defaultOptions;
      }

      const items = (data || []).map((m: any) => ({
          name: m.nome,
          cadence: m.cadencia ?? null,
          sets: m.series ?? null,
          reps: m.reps ?? null,
          rest: m.tempo_intervalo ?? null,
          notes: m.observacao ?? null
      })).filter((item: any) => item.name);

      return items.length ? items : defaultOptions;
  },

  async getStudents(trainerId: string): Promise<Student[]> {
    const { data: studentsData, error } = await supabase
      .from('perfis')
      .select(`
        *,
        assinaturas:assinaturas!aluno_id(*),
        treinos:treinos!aluno_id(*),
        avaliacoes:avaliacoes!aluno_id(*),
        historico_treinos(*),
        anamneses(*)
      `)
      .eq('treinador_id', trainerId)
      .eq('tipo_usuario', 'STUDENT');

    if (error) {
        console.error('Erro ao buscar alunos:', JSON.stringify(error, null, 2));
        return [];
    }

    return studentsData.map((s: any) => {
      const activeSub = s.assinaturas?.find((a: any) => a.ativa) || s.assinaturas?.[0]; 
      
      const student: Student = {
        ...mapProfileToUser(s),
        birthDate: s.data_nascimento || '2000-01-01',
        phone: s.telefone || '',
        goals: s.objetivos || 'Não definido',
        
        subscription: activeSub ? mapSubscription(activeSub) : {
            planName: 'Sem Plano',
            value: 0,
            startDate: new Date().toISOString(),
            endDate: new Date().toISOString(),
            isActive: false
        },
        
        workouts: (s.treinos || []).map(mapWorkout),
        progressions: (s.avaliacoes || []).map(mapProgression),
        logs: (s.historico_treinos || []).map(mapLog),
        anamnesis: s.anamneses?.[0]?.perguntas_respostas || [], 
        initialAssessment: undefined 
      };
      
      return student;
    });
  },
  
  async getPlans(trainerId: string): Promise<Plan[]> {
      const { data, error } = await supabase
        .from('planos')
        .select('*')
        .eq('treinador_id', trainerId)
        .order('preco', { ascending: true });
        
      if (error) {
          console.error("Erro ao buscar planos:", error);
          return [];
      }
      return data.map(mapPlan);
  },

  async createPlan(trainerId: string, plan: Partial<Plan>) {
      const { error } = await supabase.from('planos').insert({
          treinador_id: trainerId,
          nome: plan.name,
          preco: plan.price,
          duracao_meses: plan.durationMonths,
          ativo: plan.active ?? true
      });
      if (error) throw error;
  },

  async deletePlan(planId: string) {
      const { error } = await supabase.from('planos').delete().eq('id', planId);
      if (error) throw error;
  },

  async updatePlan(planId: string, updates: Partial<Plan>) {
      const { error } = await supabase.from('planos').update({
          nome: updates.name,
          preco: updates.price,
          duracao_meses: updates.durationMonths,
          ativo: updates.active
      }).eq('id', planId);
      if (error) throw error;
  },

  async addPhysicalAssessment(studentId: string, trainerId: string, assessment: {
      date: string;
      weight?: number;
      height?: number;
      bodyFat?: number;
      muscleMass?: number;
      measurements?: any;
      photos?: string[];
      notes?: string;
  }) {
      const { error } = await supabase.from('avaliacoes').insert({
          aluno_id: studentId,
          treinador_id: trainerId,
          data: assessment.date,
          tipo: 'MEDIDAS',
          peso: assessment.weight,
          altura: assessment.height,
          gordura_corporal: assessment.bodyFat,
          massa_muscular: assessment.muscleMass,
          medidas_corporais: assessment.measurements,
          fotos: assessment.photos,
          observacoes: assessment.notes
      });
      if (error) throw error;
  },

  async createStudent(trainerId: string, data: any, plan: Plan) {
      const password = data.birthDate.split('-').reverse().join('');
      const cleanEmail = data.email.toLowerCase().trim();

      if (!plan?.id) {
          throw new Error("Selecione um plano válido antes de criar o aluno.");
      }

      try {
          const { data: responseData, error } = await supabase.functions.invoke('create-user', {
              body: {
                  email: cleanEmail,
                  password: password,
                  name: data.name,
                  trainerId: trainerId,
                  planId: plan.id,
                  birthDate: data.birthDate
              }
          });

          if (error) {
              console.error("Erro na Edge Function create-user:", error);
              throw new Error(error.message || "Falha ao invocar Edge Function create-user.");
          }

          if (responseData?.error) {
              throw new Error(responseData.error);
          }

          const authUserId = responseData?.user?.id;
          if (!authUserId) {
              throw new Error("Falha ao criar o usuario no Auth. ID nao retornado pela Edge Function.");
          }

          const { data: existingSub } = await supabase
              .from('assinaturas')
              .select('id, ativa')
              .eq('aluno_id', authUserId)
              .eq('treinador_id', trainerId)
              .maybeSingle();

          const startDate = new Date();
          const endDate = new Date(startDate);
          endDate.setMonth(endDate.getMonth() + (plan.durationMonths || 1));

          if (!existingSub) {
              const { error: subError } = await supabase.from('assinaturas').insert({
                  aluno_id: authUserId,
                  treinador_id: trainerId,
                  plano_id: plan.id,
                  nome_plano: plan.name,
                  valor: plan.price,
                  data_inicio: startDate.toISOString(),
                  data_fim: endDate.toISOString(),
                  ativa: true
              });
              if (subError) {
                  console.error("Erro ao criar assinatura do aluno:", subError);
              }
          } else if (existingSub.ativa === false) {
              const { error: subError } = await supabase
                  .from('assinaturas')
                  .update({ ativa: true })
                  .eq('id', existingSub.id);
              if (subError) {
                  console.error("Erro ao reativar assinatura do aluno:", subError);
              }
          }

          return responseData;
      } catch (err: any) {
          console.error("Falha ao criar aluno via Edge Function:", err);
          throw new Error(err?.message || "Nao foi possivel criar o aluno. Verifique a Edge Function create-user.");
      }
  },

  async createWorkoutsBatch(studentId: string, trainerId: string, workouts: Partial<Workout>[]) {
      const { error } = await supabase.from('treinos').insert(
          workouts.map(w => ({
              aluno_id: studentId,
              treinador_id: trainerId,
              titulo: w.title,
              descricao: w.description,
              exercicios: w.exercises, // JSONB array
              status: 'ATIVO',
              data_atribuicao: new Date().toISOString()
          }))
      );
      if (error) throw error;
  },

  async archiveOldWorkouts(studentId: string) {
      await supabase.from('treinos')
        .update({ status: 'ARQUIVADO' })
        .eq('aluno_id', studentId)
        .eq('status', 'ATIVO');
  }
};

export const studentService = {
  async getDashboardData(studentId: string): Promise<Student | null> {
    const { data: s, error } = await supabase
      .from('perfis')
      .select(`
        *,
        assinaturas:assinaturas!aluno_id(*),
        treinos:treinos!aluno_id(*),
        avaliacoes:avaliacoes!aluno_id(*),
        historico_treinos(*),
        anamneses(*)
      `)
      .eq('id', studentId)
      .single();

    if (error) {
        console.error("Error fetching dashboard data:", JSON.stringify(error, null, 2));
        // Fallback: tentar buscar apenas o perfil simples se o join falhar
        const { data: simpleProfile } = await supabase.from('perfis').select('*').eq('id', studentId).single();
        if (simpleProfile) {
            return {
                 ...mapProfileToUser(simpleProfile),
                birthDate: simpleProfile.data_nascimento || '',
                phone: simpleProfile.telefone || '',
                goals: simpleProfile.objetivos || '',
                subscription: { planName: 'Sem Plano', value: 0, startDate: '', endDate: '', isActive: false },
                workouts: [],
                progressions: [],
                logs: [],
                anamnesis: []
            } as Student;
        }
        return null;
    }

    if (!s) return null;

    const activeSub = s.assinaturas?.find((a: any) => a.ativa) || s.assinaturas?.[0];

    return {
        ...mapProfileToUser(s),
        birthDate: s.data_nascimento || '',
        phone: s.telefone || '',
        goals: s.objetivos || '',
        subscription: activeSub ? mapSubscription(activeSub) : {
            planName: 'Expirado', value: 0, startDate: '', endDate: '', isActive: false
        },
        workouts: (s.treinos || []).map(mapWorkout),
        progressions: (s.avaliacoes || []).map(mapProgression),
        logs: (s.historico_treinos || []).map(mapLog),
        anamnesis: s.anamneses?.[0]?.perguntas_respostas || []
    } as Student;
  },

  async updateProfile(studentId: string, updates: { name: string; email: string; phone: string; birthDate: string; goals: string }) {
      const { error } = await supabase
        .from('perfis')
        .update({
            nome: updates.name,
            email: updates.email,
            telefone: updates.phone,
            data_nascimento: updates.birthDate,
            objetivos: updates.goals
        })
        .eq('id', studentId);
      if (error) throw error;

      if (updates.email) {
          try {
              const { data } = await supabase.auth.getUser();
              if (data?.user && data.user.email !== updates.email) {
                  await supabase.auth.updateUser({ email: updates.email });
              }
          } catch (authError) {
              console.warn('Nao foi possivel atualizar o email no auth.', authError);
          }
      }
  },

  async updatePassword(password: string) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
  },

  async updateWorkout(workoutId: string, updates: Partial<Workout>) {
      const { error } = await supabase
        .from('treinos')
        .update({
            titulo: updates.title,
            descricao: updates.description,
            exercicios: updates.exercises
        })
        .eq('id', workoutId);
      if (error) throw error;
  },

  async logWorkout(studentId: string, log: WorkoutLog) {
      const { error } = await supabase.from('historico_treinos').insert({
          aluno_id: studentId,
          treino_id: log.workoutId,
          titulo_treino: log.workoutTitle,
          data_conclusao: log.date,
          dados_execucao: log.executionData, // JSONB
          duracao_segundos: log.durationSeconds
      });
      if (error) throw error;
  },

  async saveMeasurement(studentId: string, progression: Progression) {
      const { error } = await supabase.from('avaliacoes').insert({
          aluno_id: studentId,
          data: progression.date,
          tipo: progression.type === 'WEIGHT' ? 'PESO' : 'MEDIDAS',
          peso: progression.value,
          medidas_corporais: progression.bodyMeasurements, // JSONB
          observacoes: progression.notes
      });
      if (error) throw error;
  },

  async saveAnamnesis(studentId: string, questions: AnamnesisQuestion[]) {
      const { data: existing } = await supabase.from('anamneses').select('id').eq('aluno_id', studentId).single();
      
      if (existing) {
          await supabase.from('anamneses').update({
              perguntas_respostas: questions,
              atualizado_em: new Date().toISOString()
          }).eq('id', existing.id);
      } else {
          await supabase.from('anamneses').insert({
              aluno_id: studentId,
              perguntas_respostas: questions
          });
      }
  }
};
