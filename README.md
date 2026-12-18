# TrainerHub

Web app de gestão para personal trainers: alunos, perfil com restrições de saúde, fichas de treino com histórico, avaliações físicas com gráficos, mensalidades e agenda.

**Stack:** Next.js 15 (React 19, TypeScript) · Supabase (PostgreSQL, Auth, Row Level Security) · Tailwind CSS · Vercel · PWA

## Rodar no seu computador

1. Instale o **Node.js 22 LTS** (https://nodejs.org).
2. Crie um projeto no **Supabase** (https://supabase.com) na região **South America (São Paulo)**.
3. No Supabase, abra **SQL Editor → New query**, cole todo o arquivo `supabase/schema.sql` e clique em **Run**.
4. Em **Authentication → Sign In / Providers → Email**, desative **Confirm email** para testar sem precisar confirmar o e-mail (opcional).
5. Copie `.env.example` para `.env.local` e preencha com a **Project URL** e a chave **anon / publishable** (em **Project Settings → API Keys** e **Data API**).
6. No terminal, dentro desta pasta:

   ```bash
   npm install
   npm run dev
   ```

7. Abra http://localhost:3000, crie sua conta e clique em **Carregar exemplos** no painel.

## Estrutura

```
supabase/schema.sql        tabelas, regras de segurança (RLS), gatilhos e funções
src/middleware.ts          protege as páginas: sem login, vai para /login
src/lib/supabase/          clientes do Supabase (servidor e middleware)
src/lib/dados.ts           consultas da carteira de alunos
src/lib/format.ts          datas, moeda, horários (fuso de Brasília)
src/app/login/             login, cadastro e sair
src/app/auth/callback/     confirmação de e-mail
src/app/(app)/             telas internas: painel, alunos, agenda, financeiro
src/app/(app)/acoes.ts     ações do servidor (salvar aluno, ficha, avaliação, pagamento)
src/components/            componentes de interface e identidade visual
public/                    ícones e manifesto do PWA
```

## Publicar na Vercel

1. Envie a pasta para um repositório no GitHub (o `.env.local` não vai junto, pelo `.gitignore`).
2. Na Vercel: **Add New → Project**, importe o repositório.
3. Em **Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Depois do deploy, no Supabase, em **Authentication → URL Configuration**, coloque a URL da Vercel em **Site URL** e adicione `https://SEU-APP.vercel.app/auth/callback` em **Redirect URLs**.

O plano gratuito (Hobby) da Vercel é só para uso pessoal ou não comercial. Projetos gratuitos do Supabase são pausados após uma semana sem uso.

## Segurança e LGPD

- Cada tabela tem Row Level Security: um personal só lê e grava os próprios dados, mesmo que alguém use a chave pública diretamente.
- O banco recusa lesões ou restrições sem o consentimento do aluno marcado, e grava a data do consentimento.
- A plataforma organiza informações; não faz diagnóstico nem prescrição médica.
