import Link from "next/link";
import { notFound } from "next/navigation";
import { AlunoForm } from "@/components/AlunoForm";
import { createClient } from "@/lib/supabase/server";
import { escreverHorarios } from "@/lib/format";
import type { Aluno, Horario } from "@/lib/types";

export default async function EditarAluno({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("alunos").select("*, horarios(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const aluno = data as Aluno & { horarios: Horario[] };
  return (
    <>
      <p style={{ margin: "0 0 12px" }}><Link href={`/alunos/${id}`}>← {aluno.nome}</Link></p>
      <h1 className="titulo" style={{ marginBottom: 16 }}>Editar perfil</h1>
      <AlunoForm aluno={aluno} horarios={escreverHorarios(aluno.horarios)} />
    </>
  );
}
