"use client";
import { useActionState, useEffect, useRef } from "react";
import { registrarAvaliacao } from "@/app/(app)/acoes";
import { SubmitButton } from "./SubmitButton";

export function AvaliacaoForm({ alunoId, hoje }: { alunoId: string; hoje: string }) {
  const [estado, acao] = useActionState(registrarAvaliacao, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estado?.ok) ref.current?.reset(); }, [estado]);
  return (
    <form ref={ref} action={acao} style={{ marginTop: 16 }}>
      <input type="hidden" name="aluno_id" value={alunoId} />
      {estado?.erro && <p className="erro" role="alert">{estado.erro}</p>}
      {estado?.ok && <p className="erro" role="status" style={{ background: "var(--soft)", color: "var(--teal)" }}>{estado.ok}</p>}
      <div className="row2" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(120px,1fr))", alignItems: "end" }}>
        <label className="lbl">Data<input className="input" type="date" name="data" defaultValue={hoje} max={hoje} required /></label>
        <label className="lbl">Peso (kg)<input className="input" name="peso" inputMode="decimal" required /></label>
        <label className="lbl">Gordura (%)<input className="input" name="gordura" inputMode="decimal" required /></label>
        <label className="lbl">Cintura (cm)<input className="input" name="cintura" inputMode="decimal" required /></label>
        <div style={{ marginBottom: 12 }}><SubmitButton>Registrar</SubmitButton></div>
      </div>
    </form>
  );
}
