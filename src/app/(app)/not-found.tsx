import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="card" style={{ textAlign: "center", padding: 36 }}>
      <h1 className="titulo">Não encontrado</h1>
      <p className="mut">Este aluno não existe ou foi excluído.</p>
      <Link className="btn" href="/alunos">Voltar para Alunos</Link>
    </div>
  );
}
