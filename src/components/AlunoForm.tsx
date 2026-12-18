"use client";
import Link from "next/link";
import { useActionState } from "react";
import { salvarAluno } from "@/app/(app)/acoes";
import { SubmitButton } from "./SubmitButton";
import type { Aluno } from "@/lib/types";

export function AlunoForm({ aluno, horarios }: { aluno?: Aluno; horarios?: string }) {
  const [estado, acao] = useActionState(salvarAluno, null);
  const a = aluno;
  const campo = (name: keyof Aluno, label: string, ph = "") => (
    <label className="lbl">{label}
      <input className="input" name={name} defaultValue={(a?.[name] as string | null) ?? ""} placeholder={ph} />
    </label>
  );
  return (
    <form action={acao} className="card" style={{ maxWidth: 720 }}>
      {a && <input type="hidden" name="id" value={a.id} />}
      {estado?.erro && <p className="erro" role="alert">{estado.erro}</p>}
      <label className="lbl">Nome completo<input className="input" name="nome" defaultValue={a?.nome ?? ""} required /></label>
      <div className="row2">
        {campo("telefone", "Telefone", "(75) 99999-9999")}
        <label className="lbl">Modalidade
          <select className="input" name="modalidade" defaultValue={a?.modalidade ?? "Presencial"}>
            <option>Presencial</option><option>Online</option>
          </select>
        </label>
        <label className="lbl">Mensalidade (R$)<input className="input" name="mensalidade" inputMode="decimal" defaultValue={a ? String(a.mensalidade).replace(".", ",") : "250"} /></label>
        <label className="lbl">Dia de vencimento<input className="input" name="dia_vencimento" type="number" min={1} max={28} defaultValue={a?.dia_vencimento ?? 10} /></label>
      </div>
      {campo("objetivo", "Objetivo", "Ex.: hipertrofia, emagrecimento")}
      {campo("preferencias", "Preferências de treino")}
      {campo("lesoes", "Histórico de lesões e saúde", "Deixe em branco se não houver")}
      {campo("restricoes", "Restrições e recomendações")}
      {campo("observacoes", "Observações")}
      <label className="lbl">Horários fixos
        <input className="input" name="horarios" defaultValue={horarios ?? ""} placeholder="Ex.: Seg 07:00, Qui 18:30" />
      </label>
      <label className="lbl chk">
        <input type="checkbox" name="consentimento_saude" defaultChecked={a?.consentimento_saude ?? false} />
        <span>O aluno autorizou o registro de informações de saúde para planejar os treinos (consentimento específico, LGPD).</span>
      </label>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
        <Link className="btn ghost" href={a ? `/alunos/${a.id}` : "/alunos"}>Cancelar</Link>
        <SubmitButton>Salvar</SubmitButton>
      </div>
    </form>
  );
}
