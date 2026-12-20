import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { IconWarn } from "@/components/Icons";
import { Ring } from "@/components/Ring";
import { SubmitButton } from "@/components/SubmitButton";
import { carregarCarteira } from "@/lib/dados";
import { DIAS, agoraSP, brl, fdata, fmes, hora, temAlerta } from "@/lib/format";
import { carregarExemplo, marcarPago } from "./acoes";

export default async function Painel() {
  const alunos = await carregarCarteira();
  const { hoje, mes, dow, hora: h } = agoraSP();
  const comMens = alunos.filter((a) => a.mensalidade_mes);
  const pend = comMens.filter((a) => !a.mensalidade_mes!.pago);
  const pagos = comMens.length - pend.length;
  const doDia = alunos
    .flatMap((a) => a.horarios.filter((x) => x.dia_semana === dow).map((x) => ({ a, hora: x.hora })))
    .sort((x, y) => x.hora.localeCompare(y.hora));
  const alerta = alunos.filter(temAlerta);
  const saudacao = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";

  return (
    <>
      <header className="dash-heading">
        <div>
          <span className="dash-eyebrow">SEU RESUMO</span>
          <h1>{saudacao}, <span>Bora treinar.</span></h1>
          <p className="mut">{DIAS[dow]}, {fdata(hoje)} <span className="date-dot">·</span> Aqui está o resumo do seu dia.</p>
        </div>
        <Link className="btn cta" href="/alunos/novo"><span aria-hidden="true">＋</span> Novo aluno</Link>
      </header>
      <section className="dash-stats" aria-label="Resumo da carteira">
        <div className="stat"><div><b>{doDia.length}</b><small>atendimentos hoje</small></div></div>
        <div className="stat"><Ring fracao={comMens.length ? pagos / comMens.length : 0} size={54} stroke={6} /><div><b>{pagos}<span className="metric-total">/{comMens.length}</span></b><small>mensalidades pagas em {fmes(mes)}</small></div></div>
        <div className="stat"><div><b>{alunos.length}</b><small>alunos ativos</small></div></div>
        <div className="stat"><div><b className="metric-alert">{alerta.length}</b><small>alunos com restrições</small></div></div>
      </section>

      {alunos.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 36 }}>
          <h2 style={{ fontSize: 30, textTransform: "uppercase" }}>Sua carteira está vazia</h2>
          <p className="mut">Cadastre o primeiro aluno ou carregue três alunos de exemplo para conhecer o app.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn" href="/alunos/novo">Cadastrar aluno</Link>
            <form action={carregarExemplo}><SubmitButton className="btn ghost" pendente="Carregando…">Carregar exemplos</SubmitButton></form>
          </div>
        </div>
      ) : (
        <>
          <div className="grid2">
            <div className="card">
              <div className="sec"><h2>Hoje</h2><Link href="/agenda">Ver agenda</Link></div>
              <ul className="list">
                {doDia.length ? doDia.map(({ a, hora: hh }) => (
                  <li key={a.id + hh}>
                    <span className="who"><Avatar nome={a.nome} />
                      <span><Link href={`/alunos/${a.id}`}>{a.nome}</Link><br />
                        <span className="mut">{a.fichas[0]?.nome ?? "Sem ficha"}</span>{" "}
                        {temAlerta(a) && <span className="chip warn">restrição</span>}
                      </span>
                    </span>
                    <span className="time">{hora(hh)}</span>
                  </li>
                )) : <li className="mut">Nenhum atendimento marcado para hoje.</li>}
              </ul>
            </div>
            <div className="card">
              <div className="sec"><h2>A receber</h2><b className="num" style={{ color: "var(--coral)" }}>{brl(pend.reduce((s, a) => s + Number(a.mensalidade_mes!.valor), 0))}</b></div>
              <ul className="list">
                {pend.length ? pend.map((a) => (
                  <li key={a.id}>
                    <span className="who"><Avatar nome={a.nome} />
                      <span><Link href={`/alunos/${a.id}`}>{a.nome}</Link><br />
                        <span className="mut">{brl(a.mensalidade_mes!.valor)} · vence dia {a.dia_vencimento}</span></span>
                    </span>
                    <form action={marcarPago}><input type="hidden" name="id" value={a.mensalidade_mes!.id} />
                      <SubmitButton className="btn sm" pendente="…">Pago</SubmitButton></form>
                  </li>
                )) : <li className="mut">Tudo em dia neste mês.</li>}
              </ul>
            </div>
          </div>
          {alerta.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="sec"><h2>Atenção ao montar treinos</h2></div>
              <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
                {alerta.map((a) => (
                  <Link key={a.id} className="alert" href={`/alunos/${a.id}`} style={{ margin: 0 }}>
                    <IconWarn /><span><b>{a.nome}</b><br /><span className="mut" style={{ color: "inherit" }}>{a.restricoes || a.lesoes}</span></span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
