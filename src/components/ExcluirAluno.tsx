"use client";
import { useState } from "react";
import { excluirAluno } from "@/app/(app)/acoes";
import { SubmitButton } from "./SubmitButton";

export function ExcluirAluno({ id, nome }: { id: string; nome: string }) {
  const [confirmando, setConfirmando] = useState(false);
  if (!confirmando)
    return <button type="button" className="btn ghost sm" onClick={() => setConfirmando(true)}>Excluir</button>;
  return (
    <form action={excluirAluno} className="alert" style={{ width: "100%", flexDirection: "column", margin: "8px 0 0" }}>
      <input type="hidden" name="id" value={id} />
      <span><b>Excluir {nome}?</b><br />Perfil, fichas, avaliações e pagamentos serão apagados de forma definitiva.</span>
      <span style={{ display: "flex", gap: 8 }}>
        <button type="button" className="btn ghost sm" onClick={() => setConfirmando(false)}>Cancelar</button>
        <SubmitButton className="btn danger sm" pendente="Excluindo…">Excluir de vez</SubmitButton>
      </span>
    </form>
  );
}
