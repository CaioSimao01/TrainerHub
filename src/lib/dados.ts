import "server-only";
import { createClient } from "@/lib/supabase/server";
import { agoraSP } from "@/lib/format";
import type { Aluno, Avaliacao, Horario, Mensalidade } from "@/lib/types";

export type AlunoResumo = Aluno & {
  horarios: Horario[];
  avaliacoes: Pick<Avaliacao, "data" | "peso">[];
  fichas: { nome: string; exercicios: { id: string }[] }[];
  mensalidade_mes: Mensalidade | null;
};

/** Garante que existam as mensalidades do mês atual e devolve a carteira completa */
export async function carregarCarteira() {
  const supabase = await createClient();
  const { mes } = agoraSP();
  await supabase.rpc("gerar_mensalidades", { p_mes: mes });

  const [{ data: alunos, error }, { data: mens }] = await Promise.all([
    supabase
      .from("alunos")
      .select("*, horarios(*), avaliacoes(data, peso), fichas(nome, exercicios(id))")
      .order("nome"),
    supabase.from("mensalidades").select("*").eq("mes", mes),
  ]);
  if (error) throw new Error(error.message);

  const porAluno = new Map((mens ?? []).map((m) => [m.aluno_id as string, m as Mensalidade]));
  return (alunos ?? []).map((a) => ({
    ...(a as Aluno),
    horarios: (a.horarios ?? []) as Horario[],
    avaliacoes: ((a.avaliacoes ?? []) as Pick<Avaliacao, "data" | "peso">[]).sort((x, y) => x.data.localeCompare(y.data)),
    fichas: (a.fichas ? (Array.isArray(a.fichas) ? a.fichas : [a.fichas]) : []) as AlunoResumo["fichas"],
    mensalidade_mes: porAluno.get(a.id as string) ?? null,
  })) as AlunoResumo[];
}

export const deltaPeso = (a: { avaliacoes: { peso: number }[] }) =>
  a.avaliacoes.length > 1 ? Number(a.avaliacoes[a.avaliacoes.length - 1].peso) - Number(a.avaliacoes[0].peso) : null;
