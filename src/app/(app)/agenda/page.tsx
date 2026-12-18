import type { Metadata } from "next";
import Link from "next/link";
import { carregarCarteira } from "@/lib/dados";
import { DIAS, agoraSP, hora } from "@/lib/format";

export const metadata: Metadata = { title: "Agenda" };

export default async function Agenda() {
  const alunos = await carregarCarteira();
  const { dow } = agoraSP();
  return (
    <>
      <div className="sec" style={{ marginBottom: 16 }}><h1 className="titulo">Agenda da semana</h1></div>
      <div className="week">
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const lista = alunos
            .flatMap((a) => a.horarios.filter((h) => h.dia_semana === d).map((h) => ({ a, hora: h.hora })))
            .sort((x, y) => x.hora.localeCompare(y.hora));
          if (d === 0 && lista.length === 0) return null;
          return (
            <div key={d} className={`day${d === dow ? " today" : ""}`}>
              <h3>{DIAS[d]} {d === dow && <span className="chip volt" style={{ fontStyle: "normal", fontFamily: "var(--font-barlow)" }}>hoje</span>}</h3>
              {lista.length ? lista.map(({ a, hora: h }) => (
                <Link key={a.id + h} className="slot" href={`/alunos/${a.id}`}><b>{hora(h)}</b>{a.nome.split(" ")[0]} · {a.modalidade}</Link>
              )) : <p className="mut">Livre</p>}
            </div>
          );
        })}
      </div>
    </>
  );
}
