import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0"

declare const Deno: any;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders, status: 200 })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: 'Edge Function sem SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY configurado.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      )
    }

    // Cria o cliente Admin (Service Role) para poder criar usuarios
    const supabaseAdmin = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const rawBody = await req.text()
    if (!rawBody) {
      return new Response(
        JSON.stringify({ error: 'Body vazio. Envie JSON com email, password, name e trainerId.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    let payload: any
    try {
      payload = JSON.parse(rawBody)
    } catch (_error) {
      return new Response(
        JSON.stringify({ error: 'JSON invalido no corpo da requisicao.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    const { email, password, name, trainerId, planId, birthDate } = payload

    if (!email || !password || !name || !trainerId) {
      return new Response(
        JSON.stringify({ error: 'Dados obrigatorios ausentes (email, password, name, trainerId).' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      )
    }

    // 1. Criar o usuário no Authentication
    const { data: user, error: userError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Já confirma o email para permitir login imediato
      user_metadata: {
        name: name,
        role: 'STUDENT',
        trainer_id: trainerId,
        birth_date: birthDate
      }
    })

    if (userError) {
        console.error("Erro auth:", userError)
        throw userError
    }

    // O Trigger do banco (handle_new_user) vai criar o perfil na tabela 'perfis' automaticamente
    // Mas precisamos esperar ou inserir a assinatura manualmente.

    // 2. Buscar detalhes do plano escolhido para criar a assinatura
    let planName = 'Personalizado';
    let planValue = 0;
    let duration = 1;

    if (planId) {
        const { data: plan } = await supabaseAdmin
            .from('planos')
            .select('*')
            .eq('id', planId)
            .single();
        
        if (plan) {
            planName = plan.nome;
            planValue = plan.preco;
            duration = plan.duracao_meses;
        }
    }

    // Calcular data de fim
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + duration);

    // 3. Criar a assinatura na tabela 'assinaturas'
    const { error: subError } = await supabaseAdmin
        .from('assinaturas')
        .insert({
            aluno_id: user.user.id,
            treinador_id: trainerId,
            plano_id: planId,
            nome_plano: planName,
            valor: planValue,
            data_inicio: startDate.toISOString(),
            data_fim: endDate.toISOString(),
            ativa: true
        })

    if (subError) {
        console.error("Erro assinatura:", subError)
        // Não jogamos erro fatal aqui, pois o usuário já foi criado
    }

    return new Response(
      JSON.stringify({ user: user.user, message: "Aluno criado com sucesso!" }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
