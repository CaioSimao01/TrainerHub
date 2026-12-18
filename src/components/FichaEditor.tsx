"use client";
import { useState, useTransition } from "react";
import { salvarFicha } from "@/app/(app)/acoes";
import type { EstadoForm, Exercicio } from "@/lib/types";

export function FichaEditor({ alunoId, nomeInicial, exercicios }: { alunoId: string; nomeInicial: string; exercicios: Exercicio[] }) {
  const [nome, setNome] = useState(nomeInicial);
  const [lista, setLista] = useState<Exercicio[]>(exercicios.length ? exercicios : []);
  const [nota, setNota] = useState("");
  const [estado, setEstado] = useState<EstadoForm>(null);
  const [pendente, iniciar] = useTransition();

  const mudar = (i: number, k: keyof Exercicio, v: string) =>
    setLista((l) => l.map((e, j) => (j === i ? { ...e, [k]: v } : e)));

  function salvar() {
    iniciar(async () => {
      const r = await salvarFicha(alunoId, nome, lista.filter((e) => e.nome.trim()), nota);
      setEstado(r);
      if (r?.ok) setNota("");
    });
  }

  return (
    <div>
      <label className="lbl">Nome da ficha<input className="input" value={nome} onChange={(e) => setNome(e.target.value)} /></label>
      <div className="exh"><span>#</span><span>Exercício</span><span>Séries</span><span>Repetições</span><span>Carga</span><span /></div>
      <div className="exl">
        {lista.length === 0 && <p className="mut">Nenhum exercício ainda. Adicione o primeiro abaixo.</p>}
        {lista.map((e, i) => (
          <div className="exr" key={i}>
            <span className="n">{i + 1}</span>
            <input className="input a" value={e.nome} onChange={(ev) => mudar(i, "nome", ev.target.value)} placeholder="Exercício" aria-label="Exercício" />
            <div className="s">
              <input className="input" value={e.series ?? ""} onChange={(ev) => mudar(i, "series", ev.target.value)} placeholder="Séries" aria-label="Séries" />
              <input className="input" value={e.repeticoes ?? ""} onChange={(ev) => mudar(i, "repeticoes", ev.target.value)} placeholder="Reps" aria-label="Repetições" />
              <input className="input" value={e.carga ?? ""} onChange={(ev) => mudar(i, "carga", ev.target.value)} placeholder="Carga" aria-label="Carga" />
            </div>
            <button type="button" className="x" onClick={() => setLista((l) => l.filter((_, j) => j !== i))} aria-label="Remover exercício">✕</button>
          </div>
        ))}
      </div>
      <button type="button" className="btn ghost" style={{ marginBottom: 16 }}
        onClick={() => setLista((l) => [...l, { nome: "", series: "3", repeticoes: "12", carga: "" }])}>
        + Adicionar exercício
      </button>
      <label className="lbl">O que mudou e por quê (vai para o histórico)
        <input className="input" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ex.: troquei saltos por elevação pélvica por causa do tornozelo" />
      </label>
      {estado?.erro && <p className="erro" role="alert">{estado.erro}</p>}
      {estado?.ok && <p className="erro" role="status" style={{ background: "var(--soft)", color: "var(--teal)" }}>{estado.ok}</p>}
      <button type="button" className="btn" onClick={salvar} disabled={pendente}>{pendente ? "Salvando…" : "Salvar ficha"}</button>
    </div>
  );
}
