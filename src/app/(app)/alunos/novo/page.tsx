import type { Metadata } from "next";
import Link from "next/link";
import { AlunoForm } from "@/components/AlunoForm";

export const metadata: Metadata = { title: "Novo aluno" };

export default function NovoAluno() {
  return (
    <>
      <p style={{ margin: "0 0 12px" }}><Link href="/alunos">← Alunos</Link></p>
      <h1 className="titulo" style={{ marginBottom: 16 }}>Novo aluno</h1>
      <AlunoForm />
    </>
  );
}
