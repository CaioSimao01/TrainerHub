import type { Metadata } from "next";
import Link from "next/link";
import { carregarCarteira, deltaPeso } from "@/lib/dados";
import { BuscaAlunos } from "./BuscaAlunos";

export const metadata: Metadata = { title: "Alunos" };

export default async function Alunos() {
  const alunos = await carregarCarteira();
  const itens = alunos.map((a) => ({
    id: a.id, nome: a.nome, objetivo: a.objetivo ?? "", modalidade: a.modalidade,
    alerta: Boolean(a.restricoes?.trim() || (a.lesoes?.trim() && !/^nenhuma/i.test(a.lesoes))),
    porSemana: a.horarios.length, delta: deltaPeso(a),
    pago: a.mensalidade_mes ? a.mensalidade_mes.pago : null,
  }));
  return (
    <>
      <div className="sec" style={{ marginBottom: 16, alignItems: "center" }}>
        <h1 className="titulo">Alunos</h1>
        <Link className="btn cta" href="/alunos/novo">+ Novo aluno</Link>
      </div>
      <BuscaAlunos itens={itens} />
    </>
  );
}
