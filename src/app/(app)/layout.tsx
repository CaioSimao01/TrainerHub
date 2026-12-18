import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoMark, Wordmark } from "@/components/Logo";
import { Nav } from "@/components/Nav";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconLogout } from "@/components/Icons";
import { getUser } from "@/lib/supabase/server";
import { sair } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  const { data: prof } = await supabase.from("profissionais").select("nome").eq("id", user.id).maybeSingle();

  return (
    <div className="app">
      <aside className="side">
        <Link className="brand" href="/" aria-label="TrainerHub, início">
          <LogoMark />
          <Wordmark />
        </Link>
        <Nav />
        <div className="side-foot">
          <ThemeToggle />
          <form action={sair}>
            <button className="tbtn" type="submit" style={{ width: "100%", background: "transparent" }}>
              <IconLogout />
              Sair
            </button>
          </form>
          <p className="mut" style={{ margin: "4px 8px 0", fontSize: 12.5 }}>
            {prof?.nome || user.email}
          </p>
        </div>
      </aside>
      <main className="main">
        <div className="mhead">
          <LogoMark size={32} />
          <Wordmark />
          <ThemeToggle compacto />
          <form action={sair}>
            <button className="tbtn" type="submit" aria-label="Sair" style={{ width: 44, padding: 0, justifyContent: "center" }}>
              <IconLogout />
            </button>
          </form>
        </div>
        {children}
      </main>
    </div>
  );
}
