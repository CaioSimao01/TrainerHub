import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { AvaliacaoForm } from "@/components/AvaliacaoForm";
import { ExcluirAluno } from "@/components/ExcluirAluno";
import { FichaEditor } from "@/components/FichaEditor";
import { IconWarn } from "@/components/Icons";
import { LineChart } from "@/components/LineChart";
import { SubmitButton } from "@/components/SubmitButton";
import { createClient } from "@/lib/supabase/server";
import { agoraSP, brl, dec, escreverHorarios, fdata, fmes, temAlerta } from "@/lib/format";
import type { Aluno, Avaliacao, Exercicio, Ficha, Historico, Horario, Mensalidade } from "@/lib/types";
import { desfazerPagamento, marcarPago } from "../../acoes";

type Completo = Aluno & {
  horarios: Horario[];
  fichas: (Ficha & { exercicios: Exercicio[] }) | (Ficha & { exercicios: Exercicio[] })[] | null;
  avaliacoes: Avaliacao[];
  mensalidades: Mensalidade[];
  historico: Historico[];
};

const ABAS = { ficha: "Ficha", avaliacoes: "Avaliações", pagamentos: "Pagamentos", historico: "Histórico" } as const;
type Aba = keyof typeof ABAS;

export default async function AlunoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ aba?: string }> }) {
  const { id } = await params;
  const { aba: abaParam } = await searchParams;
  const aba: Aba = abaParam && abaParam in ABAS ? (abaParam as Aba) : "ficha";
  const { hoje, mes } = agoraSP();

  const supabase = await createClient();
  await supabase.rpc("gerar_mensalidades", { p_mes: mes });
  const { data } = await supabase
    .from("alunos")
    .select("*, horarios(*), fichas(*, exercicios(*)), avaliacoes(*), mensalidades(*), historico(*)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const a = data as Completo;

  const ficha = Array.isArray(a.fichas) ? a.fichas[0] : a.fichas;
  const exercicios = [...(ficha?.exercicios ?? [])].sort((x, y) => (x.ordem ?? 0) - (y.ordem ?? 0));
  const avs = [...a.avaliacoes].sort((x, y) => x.data.localeCompare(y.data));
  const mens = [...a.mensalidades].sort((x, y) => y.mes.localeCompare(x.mes));
  const hist = [...a.historico].sort((x, y) => y.data.localeCompare(x.data));
  const atual = mens.find((m) => m.mes === mes);
  const dp = avs.length > 1 ? Number(avs[avs.length - 1].peso) - Number(avs[0].peso) : null;
  const alerta = temAlerta(a);

  const delta = (k: "peso" | "gordura", u: string) => {
    if (avs.length < 2) return null;
    const v = Number(avs[avs.length - 1][k]) - Number(avs[0][k]);
    return <span className="delta" style={{ color: v <= 0 ? "var(--teal)" : "var(--coral)" }}>{v > 0 ? "▲ +" : "▼ "}{dec(v)} {u} desde {fdata(avs[0].data)}</span>;
  };
  const campo = (label: string, valor: string | null) => (
    <div className="field"><div>{label}</div><div>{valor?.trim() || "—"}</div></div>
  );

  return (
    <>
      <p style={{ margin: "0 0 12px" }}><Link href="/alunos">← Alunos</Link></p>
      <section className="hero">
        <div className="htop">
          <div className="who" style={{ gap: 16 }}>
            <Avatar nome={a.nome} size={68} />
            <div>
              <h1 style={{ fontSize: "clamp(30px,4vw,42px)" }}>{a.nome}</h1>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                <span className="chip volt">{a.modalidade}</span>
                {a.objetivo && <span className="chip tile">{a.objetivo}</span>}
              </div>
            </div>
          </div>
        </div>
        <div className="stats">
          <div className="stat"><div><b>{a.horarios.length}x</b><small>treinos por semana</small></div></div>
          <div className="stat"><div><b>{exercicios.length}</b><small>exercícios na ficha atual</small></div></div>
          <div className="stat"><div><b>{dp === null ? "—" : `${dp > 0 ? "+" : ""}${dec(dp)}`}</b><small>kg desde a 1ª avaliação</small></div></div>
          <div className="stat"><div>
            <b style={{ color: atual && !atual.pago ? "var(--coral)" : "var(--hubc)" }}>{!atual ? "—" : atual.pago ? "Em dia" : "Pendente"}</b>
            <small>mensalidade de {fmes(mes)}</small></div></div>
        </div>
      </section>

      <div className="prof">
        <div className="card">
          {alerta && (
            <div className="alert"><IconWarn /><span><b>Atenção ao montar o treino</b><br />{a.restricoes || "—"}<br />
              <span className="mut">Lesões: {a.lesoes || "—"}</span></span></div>
          )}
          {campo("Objetivo", a.objetivo)}
          {campo("Preferências", a.preferencias)}
          {campo("Lesões e saúde", a.lesoes)}
          {campo("Restrições", a.restricoes)}
          {campo("Observações", a.observacoes)}
          {campo("Horários", escreverHorarios(a.horarios))}
          {campo("Contato", a.telefone)}
          <p className="mut" style={{ margin: "12px 0 4px" }}>Aluno desde {fdata(a.inicio)} · {brl(a.mensalidade)}/mês, vence dia {a.dia_vencimento}</p>
          <p className="mut" style={{ margin: 0 }}>
            {a.consentimento_saude
              ? `✓ Consentimento para dados de saúde registrado${a.consentimento_em ? ` em ${fdata(a.consentimento_em)}` : ""} (LGPD)`
              : "Sem consentimento para dados de saúde"}
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <Link className="btn ghost sm" href={`/alunos/${a.id}/editar`}>Editar perfil</Link>
            <ExcluirAluno id={a.id} nome={a.nome} />
          </div>
        </div>

        <div className="card">
          <nav className="seg" aria-label="Seções do aluno">
            {(Object.keys(ABAS) as Aba[]).map((k) => (
              <Link key={k} href={`/alunos/${a.id}?aba=${k}`} className={k === aba ? "on" : ""} aria-current={k === aba ? "page" : undefined} scroll={false}>
                {ABAS[k]}
              </Link>
            ))}
          </nav>

          {aba === "ficha" && (
            <>
              {alerta && <div className="alert"><IconWarn /><span><b>Lembre-se:</b> {[a.restricoes, a.lesoes].filter(Boolean).join(" · ")}</span></div>}
              <FichaEditor key={ficha?.atualizado_em ?? "nova"} alunoId={a.id} nomeInicial={ficha?.nome ?? "Ficha inicial"}
                exercicios={exercicios.map((e) => ({ nome: e.nome, series: e.series, repeticoes: e.repeticoes, carga: e.carga }))} />
            </>
          )}

          {aba === "avaliacoes" && (
            <>
              <div className="figs">
                <div><h3>Peso (kg)</h3>{delta("peso", "kg")}<LineChart cor="#13A89E" pontos={avs.map((v) => ({ data: v.data, valor: Number(v.peso) }))} /></div>
                <div><h3>Gordura corporal (%)</h3>{delta("gordura", "p.p.")}<LineChart cor="#FF6B4A" pontos={avs.map((v) => ({ data: v.data, valor: Number(v.gordura) }))} /></div>
              </div>
              {avs.length > 0 && (
                <table className="t">
                  <thead><tr><th>Data</th><th className="num">Peso (kg)</th><th className="num">Gordura (%)</th><th className="num">Cintura (cm)</th></tr></thead>
                  <tbody>
                    {[...avs].reverse().map((v) => (
                      <tr key={v.id}><td>{fdata(v.data)}</td><td className="num">{dec(v.peso)}</td><td className="num">{dec(v.gordura)}</td><td className="num">{dec(v.cintura)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              <AvaliacaoForm alunoId={a.id} hoje={hoje} />
            </>
          )}

          {aba === "pagamentos" && (
            mens.length === 0 ? <p className="mut">Nenhuma mensalidade gerada ainda.</p> : (
              <table className="t">
                <thead><tr><th>Mês</th><th className="num">Valor</th><th>Situação</th><th /></tr></thead>
                <tbody>
                  {mens.map((m) => (
                    <tr key={m.id}>
                      <td>{fmes(m.mes)}</td>
                      <td className="num">{brl(m.valor)}</td>
                      <td>{m.pago ? <span className="chip">pago em {fdata(m.pago_em)}</span> : <span className="chip warn">pendente</span>}</td>
                      <td style={{ textAlign: "right" }}>
                        <form action={m.pago ? desfazerPagamento : marcarPago}>
                          <input type="hidden" name="id" value={m.id} />
                          <SubmitButton className={m.pago ? "btn ghost sm" : "btn sm"} pendente="…">{m.pago ? "Desfazer" : "Marcar pago"}</SubmitButton>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {aba === "historico" && (
            <div className="tl">
              {hist.map((h) => (<div key={h.id}><b>{fdata(h.data)}</b><br />{h.descricao}</div>))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
