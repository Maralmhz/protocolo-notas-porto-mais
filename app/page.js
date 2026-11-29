'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import AuthGate from './components/AuthGate';

const modulos = [
  { nome: 'Controle de eventos', desc: 'Acompanhamento dos processos e etapas do setor.', href: '/eventos', icon: '◈', tag: 'Operação', active: true },
  { nome: 'Notas fiscais', desc: 'Lançamento, conferência e confirmação de recebimento.', href: '/protocolo', icon: '▤', tag: 'Documentos', active: true },
  { nome: 'Ordens de compra', desc: 'Solicitações, peças, serviços e aprovações.', href: '/compras', icon: '▧', tag: 'Suprimentos', active: true },
  { nome: 'Financeiro', desc: 'Lançamentos, urgências e acompanhamento financeiro.', href: '/financeiro', icon: '◫', tag: 'Financeiro', active: true },
  { nome: 'Salvados', desc: 'Veículos vendidos, valores e recuperação financeira.', href: '/salvados', icon: '◆', tag: 'Patrimônio', active: true },
  { nome: 'Roubo e furto', desc: 'Controle de ocorrências, documentos e prazos.', icon: '⌕', tag: 'Em implantação', active: false },
  { nome: 'Autorizações de reparo', desc: 'Geração e acompanhamento de autorizações em PDF.', icon: '▣', tag: 'Em implantação', active: false },
  { nome: 'Documentos internos', desc: 'Modelos, declarações e arquivos do setor.', icon: '▱', tag: 'Em implantação', active: false },
];

export default function Home() {
  const [dataHoje, setDataHoje] = useState('');
  useEffect(() => {
    setDataHoje(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }));
  }, []);

  return (
    <AuthGate>
      <div className="portal">
        <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
          <filter id="logo-sem-fundo" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.3333 -0.3333 -0.3333 0 1" />
            <feComponentTransfer><feFuncA type="linear" slope="5" intercept="0" /></feComponentTransfer>
          </filter>
        </svg>
        <aside className="sidebar">
          <div className="brand">
            <Image src="/pmais.jpeg" alt="Porto Mais" width={150} height={72} priority />
            <div><strong>PORTAL DE EVENTOS</strong><span>PORTO MAIS</span></div>
          </div>
          <div className="nav-title">PAINEL PRINCIPAL</div>
          <nav>
            <a className="selected" href="#inicio"><i>▦</i>Visão geral</a>
            <Link href="/eventos"><i>◈</i>Controle de eventos</Link>
            <Link href="/protocolo"><i>▤</i>Notas fiscais</Link>
            <Link href="/compras"><i>▧</i>Ordens de compra</Link>
            <Link href="/financeiro"><i>◫</i>Financeiro</Link>
            <Link href="/salvados"><i>◆</i>Salvados</Link>
          </nav>
          <div className="side-bottom">Clube de Benefícios Porto Mais<br />Desenvolvido por Douglas Amaral</div>
        </aside>

        <main className="main" id="inicio">
          <header className="topbar">
            <div className="breadcrumb">Porto Mais <span>/</span> <b>Visão geral</b></div>
            <div className="top-user"><span>Acesso interno</span><div className="avatar">DA</div></div>
          </header>

          <div className="content">
            <section className="welcome">
              <div><div className="eyebrow">CENTRAL DE OPERAÇÕES</div><h1>Bem-vindo ao Portal de Eventos</h1><p>As ferramentas do setor reunidas em um só ambiente.</p></div>
              <div className="date">{dataHoje}</div>
            </section>

            <section className="stats">
              <div className="stat"><span>Eventos em andamento</span><b>—</b><small>Indicador será conectado à base</small></div>
              <div className="stat"><span>Notas para conferir</span><b>—</b><small>Consulte o módulo de notas fiscais</small></div>
              <div className="stat"><span>Ordens de compra</span><b>—</b><small>Consulte o módulo de compras</small></div>
              <div className="stat"><span>Itens financeiros</span><b>—</b><small>Consulte o módulo financeiro</small></div>
            </section>

            <div className="section-heading"><h2>Módulos do setor</h2><span>Acesse uma ferramenta para continuar</span></div>
            <section className="modules">
              {modulos.map((m) => {
                const card = <><div className="module-icon">{m.icon}</div><div className="module-copy"><span className="module-tag">{m.tag}</span><h3>{m.nome}</h3><p>{m.desc}</p></div><span className="arrow">{m.active ? '›' : '•'}</span></>;
                return m.active
                  ? <Link className="module-card" href={m.href} key={m.nome}>{card}</Link>
                  : <div className="module-card disabled" key={m.nome}>{card}</div>;
              })}
            </section>

            <section className="bottom-grid">
              <div className="panel"><h3>Central de acesso</h3><p>Os módulos existentes continuam utilizando seus fluxos atuais. A integração será feita por etapas, preservando os registros e o histórico.</p><div className="status-line"><span className="status-dot" /> Ambiente de desenvolvimento</div></div>
              <div className="panel"><h3>Próximas etapas</h3><ul><li>Integrar os módulos existentes à navegação central.</li><li>Revisar autenticação e permissões.</li><li>Adicionar os novos módulos operacionais.</li></ul></div>
            </section>
            <footer>Desenvolvido por Douglas Amaral · Porto Mais</footer>
          </div>
        </main>
      </div>
      <style jsx>{`
        *{box-sizing:border-box}.portal{min-height:100vh;background:#f3f6fa;color:#17243a;font-family:Inter,Arial,sans-serif;display:flex}
        .sidebar{width:248px;position:fixed;inset:0 auto 0 0;background:linear-gradient(180deg,#071a35,#0a2343);color:#d9e5f4;padding:24px 16px;display:flex;flex-direction:column;z-index:5}
        .brand{display:flex;align-items:center;gap:10px;padding:4px 8px 24px;border-bottom:1px solid #ffffff20}.brand :global(img){width:54px;height:46px;object-fit:contain;filter:url(#logo-sem-fundo)}.brand strong{display:block;color:#fff;font-size:12px;letter-spacing:.7px}.brand span{font-size:10px;color:#9db3ce;letter-spacing:1.5px}
        .nav-title{font-size:9px;letter-spacing:1.8px;color:#7892b1;padding:25px 12px 10px}.sidebar nav{display:grid;gap:4px}.sidebar nav a{color:#b4c4d8;text-decoration:none;font-size:12px;padding:12px;border-radius:8px;display:flex;align-items:center;gap:12px}.sidebar nav a:hover,.sidebar nav a.selected{background:#ffffff16;color:#fff}.sidebar nav a.selected{box-shadow:inset 3px 0 #e3424c}.sidebar nav i{font-style:normal;width:20px;text-align:center;font-size:16px}
        .side-bottom{margin-top:auto;border-top:1px solid #ffffff20;padding:17px 10px 0;color:#91a8c4;font-size:10px;line-height:1.8}
        .main{margin-left:248px;width:calc(100% - 248px);min-width:0}.topbar{height:68px;background:#fff;border-bottom:1px solid #e8edf4;display:flex;align-items:center;justify-content:space-between;padding:0 34px;position:sticky;top:0;z-index:3}.breadcrumb{font-size:12px;color:#718096}.breadcrumb span{padding:0 8px;color:#b7c2cf}.breadcrumb b{color:#23334b}.top-user{display:flex;align-items:center;gap:14px;font-size:11px;color:#65758b}.avatar{width:34px;height:34px;border-radius:50%;background:#e8eff8;color:#174d89;display:grid;place-items:center;font-weight:700}
        .content{max-width:1440px;margin:auto;padding:30px 34px 28px}.welcome{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:24px}.eyebrow{font-size:10px;letter-spacing:1.8px;color:#1557a5;font-weight:800}.welcome h1{font-size:25px;letter-spacing:-.7px;margin:7px 0 5px;color:#12233b}.welcome p{font-size:12px;color:#718096;margin:0}.date{font-size:11px;color:#53657c;background:#fff;border:1px solid #e8edf4;border-radius:9px;padding:11px 14px}
        .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}.stat{background:#fff;border:1px solid #e8edf4;border-radius:11px;padding:16px 18px;display:flex;flex-direction:column;gap:7px}.stat span{font-size:11px;color:#68788e}.stat b{font-size:26px;color:#142944}.stat small{font-size:10px;color:#8996a8}
        .section-heading{display:flex;justify-content:space-between;align-items:center;margin:28px 0 14px}.section-heading h2{font-size:15px;margin:0;color:#1b2d45}.section-heading span{font-size:10px;color:#8290a2}
        .modules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.module-card{background:#fff;border:1px solid #e8edf4;border-radius:12px;padding:17px;display:flex;gap:13px;align-items:flex-start;min-height:108px;text-decoration:none;color:inherit;transition:transform .18s,box-shadow .18s,border-color .18s}.module-card:not(.disabled):hover{transform:translateY(-2px);box-shadow:0 9px 24px #102a4d12;border-color:#cbd9ea}.module-icon{width:39px;height:39px;flex-shrink:0;border-radius:10px;background:#edf3fb;color:#1e5b9e;display:grid;place-items:center;font-size:18px}.module-copy{min-width:0}.module-tag{font-size:9px;color:#66809f;text-transform:uppercase;letter-spacing:1px}.module-copy h3{font-size:12px;margin:5px 0;color:#1b2d45}.module-copy p{font-size:10px;color:#7b899b;line-height:1.5;margin:0}.arrow{margin-left:auto;color:#a5b1c0;font-size:18px}.disabled{opacity:.65;background:#fbfcfe}
        .bottom-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:13px;margin-top:16px}.panel{background:#fff;border:1px solid #e8edf4;border-radius:11px;padding:18px}.panel h3{font-size:13px;margin:0 0 10px;color:#1b2d45}.panel p,.panel li{font-size:11px;line-height:1.6;color:#718096}.panel ul{padding-left:18px;margin:0}.status-line{font-size:10px;color:#16865b;margin-top:14px;display:flex;align-items:center;gap:7px}.status-dot{width:7px;height:7px;border-radius:50%;background:#16865b}footer{text-align:center;color:#9aa6b4;font-size:9px;padding:20px}
        @media(max-width:1050px){.stats{grid-template-columns:repeat(2,1fr)}.modules{grid-template-columns:repeat(2,1fr)}.bottom-grid{grid-template-columns:1fr}}
        @media(max-width:700px){.sidebar{width:64px;padding:18px 7px}.brand{padding:0 2px 18px;justify-content:center}.brand :global(img){width:44px}.brand div,.nav-title,.sidebar nav a:not(.selected),.side-bottom{display:none}.sidebar nav a.selected{justify-content:center;font-size:0;padding:13px 5px}.sidebar nav a.selected i{font-size:18px}.main{margin-left:64px;width:calc(100% - 64px)}.topbar{padding:0 14px;height:58px}.top-user span{display:none}.content{padding:22px 14px}.welcome{display:block}.date{display:inline-block;margin-top:14px}.stats{gap:8px}.stat{padding:12px}.stat b{font-size:22px}.stat small{line-height:1.4}.modules{grid-template-columns:1fr;gap:9px}.module-card{min-height:85px;padding:14px}.section-heading span{display:none}.bottom-grid{gap:9px}}
      `}</style>
    </AuthGate>
  );
}
