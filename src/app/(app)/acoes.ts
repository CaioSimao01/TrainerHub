"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { agoraSP, brl, fmes, lerHorarios } from "@/lib/format";
import type { EstadoForm, Exercicio } from "@/lib/types";

const txt = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (s: string) => (s.includes(",") ? Number(s.replace(/\./g, "").replace(",", ".")) : Number(s)) || 0;
const dec = (s: string) => Number(s.replace(",", "."));

/** Cria ou atualiza um aluno (com horários e ficha inicial) */
export async function salvarAluno(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const id = txt(form, "id");
  const dados = {
    nome: txt(form, "nome"),
    telefone: txt(form, "telefone") || null,
    modalidade: txt(form, "modalidade") === "Online" ? "Online" : "Presencial",
    mensalidade: num(txt(form, "mensalidade")),
    dia_vencimento: Math.min(28, Math.max(1, Math.round(num(txt(form, "dia_vencimento")) || 10))),
    objetivo: txt(form, "objetivo") || null,
    preferencias: txt(form, "preferencias") || null,
    lesoes: txt(form, "lesoes") || null,
    restricoes: txt(form, "restricoes") || null,
    observacoes: txt(form, "observacoes") || null,
    consentimento_saude: form.get("consentimento_saude") === "on",
  };
  if (!dados.nome) return { erro: "Informe o nome do aluno." };
  if ((dados.lesoes || dados.restricoes) && !dados.consentimento_saude)
    return { erro: "Para registrar lesões ou restrições, marque o consentimento do aluno (LGPD)." };

  const textoHorarios = txt(form, "horarios");
  const horarios = lerHorarios(textoHorarios);
  if (textoHorarios && horarios.length === 0)
    return { erro: "Não entendi os horários. Use o formato: Seg 07:00, Qui 18:30" };

  let alunoId = id;
  if (id) {
    const { error } = await supabase.from("alunos").update(dados).eq("id", id);
    if (error) return { erro: error.message };
    await supabase.from("horarios").delete().eq("aluno_id", id);
    await supabase.from("historico").insert({ aluno_id: id, descricao: "Perfil atualizado." });
  } else {
    const { data, error } = await supabase.from("alunos").insert(dados).select("id").single();
    if (error) return { erro: error.message };
    alunoId = data.id;
    await supabase.from("fichas").insert({ aluno_id: alunoId, nome: "Ficha inicial" });
    await supabase.from("historico").insert({ aluno_id: alunoId, descricao: "Aluno cadastrado." });
  }
  if (horarios.length) {
    const { error } = await supabase.from("horarios").insert(horarios.map((h) => ({ ...h, aluno_id: alunoId })));
    if (error) return { erro: error.message };
  }
  revalidatePath("/", "layout");
  redirect(`/alunos/${alunoId}`);
}

export async function excluirAluno(form: FormData) {
  const supabase = await createClient();
  await supabase.from("alunos").delete().eq("id", txt(form, "id"));
  revalidatePath("/", "layout");
  redirect("/alunos");
}

/** Salva a ficha inteira de uma vez (função salvar_ficha no banco) */
export async function salvarFicha(alunoId: string, nome: string, exercicios: Exercicio[], nota: string): Promise<EstadoForm> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("salvar_ficha", {
    p_aluno: alunoId,
    p_nome: nome,
    p_exercicios: exercicios.map((e) => ({ nome: e.nome, series: e.series, repeticoes: e.repeticoes, carga: e.carga })),
    p_nota: nota,
  });
  if (error) return { erro: error.message };
  revalidatePath(`/alunos/${alunoId}`);
  return { ok: "Ficha salva e registrada no histórico." };
}

export async function registrarAvaliacao(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const supabase = await createClient();
  const alunoId = txt(form, "aluno_id");
  const peso = dec(txt(form, "peso")), gordura = dec(txt(form, "gordura")), cintura = dec(txt(form, "cintura"));
  const data = txt(form, "data") || agoraSP().hoje;
  if ([peso, gordura, cintura].some((v) => !Number.isFinite(v) || v <= 0))
    return { erro: "Preencha peso, gordura e cintura com números (ex.: 64,5)." };
  if (gordura >= 100) return { erro: "O percentual de gordura deve ser menor que 100." };

  const { error } = await supabase.from("avaliacoes").insert({ aluno_id: alunoId, data, peso, gordura, cintura });
  if (error) return { erro: error.message };
  const f = (v: number) => v.toLocaleString("pt-BR");
  await supabase.from("historico").insert({
    aluno_id: alunoId,
    descricao: `Avaliação física registrada: ${f(peso)} kg, ${f(gordura)}% de gordura, cintura ${f(cintura)} cm.`,
  });
  revalidatePath(`/alunos/${alunoId}`);
  return { ok: "Avaliação registrada." };
}

export async function marcarPago(form: FormData) {
  const supabase = await createClient();
  const id = txt(form, "id");
  const { hoje } = agoraSP();
  const { data, error } = await supabase
    .from("mensalidades").update({ pago: true, pago_em: hoje }).eq("id", id)
    .select("aluno_id, mes, valor").single();
  if (!error && data) {
    await supabase.from("historico").insert({
      aluno_id: data.aluno_id,
      descricao: `Mensalidade de ${fmes(data.mes)} registrada como paga (${brl(data.valor)}).`,
    });
  }
  revalidatePath("/", "layout");
}

export async function desfazerPagamento(form: FormData) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("mensalidades").update({ pago: false, pago_em: null }).eq("id", txt(form, "id"))
    .select("aluno_id, mes").single();
  if (data) await supabase.from("historico").insert({ aluno_id: data.aluno_id, descricao: `Pagamento de ${fmes(data.mes)} desfeito.` });
  revalidatePath("/", "layout");
}

/** Cria alunos fictícios para demonstração */
export async function carregarExemplo() {
  const supabase = await createClient();
  const { hoje } = agoraSP();
  const dia = (n: number) => {
    const d = new Date(`${hoje}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const exemplos = [
    { nome: "Mariana Souza (exemplo)", modalidade: "Presencial", mensalidade: 280, dia_vencimento: 5, objetivo: "Hipertrofia de membros inferiores",
      preferencias: "Treinos curtos de manhã; gosta de agachamento livre", lesoes: "Entorse no tornozelo direito (2025)",
      restricoes: "Evitar saltos e pliometria por enquanto", observacoes: "Prefere mensagens por WhatsApp.",
      horarios: "Seg 06:30, Qua 06:30, Sex 06:30", ficha: "Treino A – Inferiores",
      ex: [["Agachamento livre", "4", "8-10", "40 kg"], ["Leg press 45°", "4", "12", "120 kg"], ["Cadeira extensora", "3", "15", "35 kg"], ["Elevação pélvica", "4", "10", "60 kg"]],
      av: [[62.8, 27, 76], [63.5, 25.5, 74], [64, 24, 72]] },
    { nome: "Carlos Henrique Lima (exemplo)", modalidade: "Presencial", mensalidade: 320, dia_vencimento: 10, objetivo: "Emagrecimento e condicionamento",
      preferencias: "Prefere circuito", lesoes: "Lombalgia recorrente", restricoes: "Sem levantamento terra pesado; priorizar core",
      observacoes: "Medir pressão antes do treino.", horarios: "Ter 18:00, Qui 18:00", ficha: "Treino Circuito",
      ex: [["Remada baixa", "3", "12", "45 kg"], ["Prancha frontal", "3", "40 s", "—"], ["Bicicleta ergométrica", "1", "15 min", "moderado"]],
      av: [[96.5, 32, 105], [94, 30.5, 103], [92, 29, 101]] },
    { nome: "Juliana Rocha (exemplo)", modalidade: "Online", mensalidade: 180, dia_vencimento: 15, objetivo: "Preparação para corrida de 10 km",
      preferencias: "Treina em casa com elásticos e kettlebell", lesoes: "", restricoes: "", observacoes: "Envia vídeos da execução aos domingos.",
      horarios: "Sáb 09:00", ficha: "Força para corrida",
      ex: [["Afundo búlgaro", "3", "10 cada", "kettlebell 12 kg"], ["Ponte unilateral", "3", "12", "—"], ["Panturrilha em pé", "4", "15", "—"]],
      av: [[59.8, 24, 69], [58.8, 22.5, 67], [58, 21, 66]] },
  ];

  for (const e of exemplos) {
    const { data: a, error } = await supabase.from("alunos").insert({
      nome: e.nome, modalidade: e.modalidade, mensalidade: e.mensalidade, dia_vencimento: e.dia_vencimento, objetivo: e.objetivo,
      preferencias: e.preferencias, lesoes: e.lesoes || null, restricoes: e.restricoes || null, observacoes: e.observacoes,
      consentimento_saude: true, inicio: dia(-120),
    }).select("id").single();
    if (error || !a) continue;
    await supabase.from("horarios").insert(lerHorarios(e.horarios).map((h) => ({ ...h, aluno_id: a.id })));
    await supabase.rpc("salvar_ficha", {
      p_aluno: a.id, p_nome: e.ficha, p_nota: "ficha de exemplo",
      p_exercicios: e.ex.map(([nome, series, repeticoes, carga]) => ({ nome, series, repeticoes, carga })),
    });
    await supabase.from("avaliacoes").insert(e.av.map(([peso, gordura, cintura], i) => ({ aluno_id: a.id, data: dia([-90, -45, -5][i]), peso, gordura, cintura })));
  }
  revalidatePath("/", "layout");
}
