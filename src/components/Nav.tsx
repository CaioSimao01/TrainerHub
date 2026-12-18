"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconHome, IconUsers, IconWallet } from "./Icons";

const ITENS = [
  { href: "/", label: "Painel", Icon: IconHome },
  { href: "/alunos", label: "Alunos", Icon: IconUsers },
  { href: "/agenda", label: "Agenda", Icon: IconCalendar },
  { href: "/financeiro", label: "Financeiro", Icon: IconWallet },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="nav">
      {ITENS.map(({ href, label, Icon }) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
            <Icon />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
