"use client";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { dec } from "@/lib/format";

type Item = { id: string; nome: string; objetivo: string; modalidade: string; alerta: boolean; porSemana: number; delta: number | null; pago: boolean | null };

export function BuscaAlunos({ itens }: { itens: Item[] }) {
  const [q, setQ] = useState("");
  const termo = q.toLowerCase();
  const lista = itens.filter((a) => `${a.nome} ${a.objetivo} ${a.modalidade}`.toLowerCase().includes(termo));
  return (
    <>
      <input className="input" style={{ maxWidth: 440, marginBottom: 18 }} value={q} onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar por nome, objetivo ou modalidade" aria-label="Buscar alunos" />
      {lista.length === 0 && <p className="mut">{itens.length ? "Nenhum aluno encontrado." : "Nenhum aluno cadastrado ainda."}</p>}
      <div className="cards">
        {lista.map((a) => (
          <Link key={a.id} className="scard" href={`/alunos/${a.id}`}>
            <span className="who" style={{ justifyContent: "space-between" }}>
              <Avatar nome={a.nome} size={48} />
              <span style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <span className="chip">{a.modalidade}</span>
                {a.alerta && <span className="chip warn">restrição</span>}
              </span>
            </span>
            <h3>{a.nome}</h3>
            <div className="mut">{a.objetivo || "Objetivo não informado"}</div>
            <div className="mini">
              <div><b>{a.porSemana}x</b><span>por semana</span></div>
              <div><b>{a.delta === null ? "—" : `${a.delta > 0 ? "+" : ""}${dec(a.delta)}`}</b><span>kg desde o início</span></div>
              <div><b style={{ color: a.pago === false ? "var(--coral)" : "var(--teal)" }}>{a.pago === null ? "—" : a.pago ? "Em dia" : "Pendente"}</b><span>mensalidade</span></div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
