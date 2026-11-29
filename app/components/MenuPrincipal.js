"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const rotas = [
  { nome: "Início", caminho: "/" },
  { nome: "Eventos", caminho: "/eventos" },
  { nome: "Notas fiscais", caminho: "/protocolo" },
  { nome: "Ordens de compra", caminho: "/compras" },
  { nome: "Financeiro", caminho: "/financeiro" },
  { nome: "Salvados", caminho: "/salvados" },
];

export default function MenuPrincipal() {
  const pathname = usePathname();

  return (
    <header style={{
      width: "100%",
      background: "linear-gradient(110deg,#071a35,#0c2d55)",
      color: "white",
      boxShadow: "0 2px 8px rgba(0,0,0,.14)",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      <div className="menu-wrap">
        <Link href="/" className="menu-brand">
          <span className="brand-mark">PM</span>
          <span><strong>PORTAL DE EVENTOS</strong><small>PORTO MAIS</small></span>
        </Link>
        <nav aria-label="Navegação principal">
          {rotas.map((rota) => {
            const ativo = rota.caminho === "/"
              ? pathname === "/"
              : pathname === rota.caminho || pathname.startsWith(rota.caminho + "/");
            return (
              <Link key={rota.caminho} href={rota.caminho} aria-current={ativo ? "page" : undefined}
                className={ativo ? "nav-link active" : "nav-link"}>
                {rota.nome}
              </Link>
            );
          })}
        </nav>
      </div>
      <style jsx>{`
        .menu-wrap{max-width:1500px;min-height:66px;margin:auto;padding:8px 24px;display:flex;align-items:center;justify-content:space-between;gap:22px}
        .menu-brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;flex-shrink:0}
        .brand-mark{width:34px;height:34px;border-radius:8px;background:#fff;color:#0b3d75;display:grid;place-items:center;font-size:11px;font-weight:900;letter-spacing:-.5px}
        .menu-brand strong{display:block;font-size:11px;letter-spacing:.8px}
        .menu-brand small{display:block;font-size:9px;letter-spacing:1.8px;color:#a9bfd9;margin-top:3px}
        nav{display:flex;align-items:center;gap:5px;overflow-x:auto;scrollbar-width:thin}
        .nav-link{white-space:nowrap;text-decoration:none;color:#c5d3e4;font-size:11px;font-weight:600;padding:10px 12px;border-radius:7px;transition:background .15s,color .15s}
        .nav-link:hover{background:#ffffff12;color:#fff}
        .nav-link.active{background:#fff;color:#123d70;box-shadow:inset 0 -2px #e3424c}
        @media(max-width:760px){.menu-wrap{align-items:flex-start;flex-direction:column;gap:9px;padding:10px 14px}.menu-brand{gap:8px}.brand-mark{width:30px;height:30px}nav{width:100%;padding-bottom:2px}.nav-link{padding:8px 10px;font-size:10px}}
      `}</style>
    </header>
  );
}
