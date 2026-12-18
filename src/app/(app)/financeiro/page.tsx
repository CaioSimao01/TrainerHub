import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { Ring } from "@/components/Ring";
import { SubmitButton } from "@/components/SubmitButton";
import { carregarCarteira } from "@/lib/dados";
import { agoraSP, brl, fmes } from "@/lib/format";
import { desfazerPagamento, marcarPago } from "../acoes";

export const metadata: Metadata = { title: "Financeiro" };

export default async function Financeiro() {
  const alunos = (await carregarCarteira()).filter((a) => a.mensalidade_mes).sort((x, y) => x.dia_vencimento - y.dia_vencimento);
  const { mes } = agoraSP();
  const rec = alunos.filter((a) => a.mensalidade_mes!.pago).reduce((s, a) => s + Number(a.mensalidade_mes!.valor), 0);
  const pen = alunos.filter((a) => !a.mensalidade_mes!.pago).reduce((s, a) => s + Number(a.mensalidade_mes!.valor), 0);
  const tot = rec + pen;
  return (
    <>
      <section className="hero">
        <div className="htop"><div><h1>Financeiro <i>{fmes(mes)}</i></h1><p className="mut" style={{ margin: "6px 0 0" }}>Mensalidades do mês atual</p></div></div>
        <div className="stats">
          <div className="stat"><Ring fracao={tot ? rec / tot : 0} size={72} /><div><b>{tot ? Math.round((rec / tot) * 100) : 0}%</b><small>do previsto já recebido</small></div></div>
          <div className="stat"><div><b style={{ fontSize: "clamp(26px,3.4vw,36px)" }}>{brl(rec)}</b><small>recebido</small></div></div>
          <div className="stat"><div><b style={{ fontSize: "clamp(26px,3.4vw,36px)", color: "var(--coral)" }}>{brl(pen)}</b><small>a receber</small></div></div>
        </div>
      </section>
      <div className="card">
        {alunos.length === 0 ? <p className="mut">Nenhum aluno cadastrado ainda.</p> : (
          <table className="t stack">
            <thead><tr><th>Aluno</th><th className="num">Valor</th><th>Vencimento</th><th>Situação</th><th /></tr></thead>
            <tbody>
              {alunos.map((a) => {
                const m = a.mensalidade_mes!;
                return (
                  <tr key={a.id}>
                    <td><span className="who"><Avatar nome={a.nome} size={34} /><Link href={`/alunos/${a.id}?aba=pagamentos`}>{a.nome}</Link></span></td>
                    <td className="num">{brl(m.valor)}</td>
                    <td>dia {a.dia_vencimento}</td>
                    <td>{m.pago ? <span className="chip">pago</span> : <span className="chip warn">pendente</span>}</td>
                    <td style={{ textAlign: "right" }}>
                      <form action={m.pago ? desfazerPagamento : marcarPago}>
                        <input type="hidden" name="id" value={m.id} />
                        <SubmitButton className={m.pago ? "btn ghost sm" : "btn sm"} pendente="…">{m.pago ? "Desfazer" : "Marcar pago"}</SubmitButton>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
