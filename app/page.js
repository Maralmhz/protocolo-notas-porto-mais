'use client';
import Link from 'next/link';
import Image from 'next/image';
import PortalIntro from './components/PortalIntro';
import { useEffect, useState } from 'react';

const modulos = [
  { nome: 'Controle de eventos', desc: 'Acompanhamento dos processos e etapas do setor.', href: '/controledeeventos', icon: '◈', tag: 'Operação', active: true },
  { nome: 'Notas fiscais', desc: 'Lançamento, conferência e confirmação de recebimento.', href: '/notasfiscais', icon: '▤', tag: 'Documentos', active: true },
  { nome: 'Ordens de compra', desc: 'Solicitações, peças, serviços e aprovações.', href: '/ordensdecompra', icon: '▧', tag: 'Suprimentos', active: true },
  { nome: 'Financeiro', desc: 'Lançamentos, urgências e acompanhamento financeiro.', href: '/financeiro', icon: '◫', tag: 'Financeiro', active: true },
  { nome: 'Salvados', desc: 'Veículos vendidos, valores e recuperação financeira.', href: '/salvados', icon: '◆', tag: 'Patrimônio', active: true },
  { nome: 'Roubo e furto', desc: 'Controle de ocorrências, documentos e prazos.', icon: '⌕', tag: 'Em implantação', active: false },
  { nome: 'Autorizações de reparo', desc: 'Geração e acompanhamento de autorizações em PDF.', icon: '▣', tag: 'Em implantação', active: false },
  { nome: 'Documentos internos', desc: 'Modelos, declarações e arquivos do setor.', icon: '▱', tag: 'Em implantação', active: false },
  { nome: 'Indicadores', desc: 'Produtividade, prazos, volume de trabalho e resultados.', icon: '◷', tag: 'Dashboard', active: false },
];

export default function Home() {
  const [dataHoje, setDataHoje] = useState('');
  const [menuAberto, setMenuAberto] = useState(false);
  const [pinSistema, setPinSistema] = useState('');
  const [erroSistema, setErroSistema] = useState('');
  const [sistemaLiberado, setSistemaLiberado] = useState(false);
  const [portalLiberado, setPortalLiberado] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  async function entrarSistema() {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinSistema, scope: 'system' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível liberar o acesso.');
      setSistemaLiberado(true);
      setPortalLiberado(true);
      setErroSistema('');
      setPinSistema('');
    } catch (error) {
      setErroSistema(error.message || 'Senha incorreta. Tente novamente.');
    }
  }

  useEffect(() => {
    let ativo = true;
    setDataHoje(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }));
    fetch('/api/auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!ativo) return;
        setPortalLiberado(Boolean(data.authenticated));
        setSistemaLiberado(data.scope === 'system');
        if (data.authenticated) {
          fetch('/api/dashboard', { cache: 'no-store' })
            .then((res) => res.ok ? res.json() : null)
            .then((stats) => { if (ativo && stats) setDashboard(stats); })
            .catch(() => {});
        }
      })
      .catch(() => { if (ativo) setPortalLiberado(false); });
    return () => { ativo = false; };
  }, []);

  if (!portalLiberado) return <PortalIntro onAccess={(scope) => { setPortalLiberado(true); setSistemaLiberado(scope === 'system'); }} />;

  return (
      <>
      <div className="portal">
        {menuAberto && <button className="sidebar-backdrop" aria-label="Fechar menu" onClick={() => setMenuAberto(false)} />}
        <aside className={`sidebar ${menuAberto ? "open" : ""}`}>
          <button className="mobile-close" aria-label="Fechar menu" onClick={() => setMenuAberto(false)}>×</button>
          <div className="brand">
            <div className="brand-logo"><Image src="/pmais.jpeg" alt="Porto Mais" width={150} height={72} priority /></div>
            <div><strong>PORTAL DE EVENTOS</strong><span>PORTO MAIS</span></div>
          </div>
          <div className="nav-title">PAINEL PRINCIPAL</div>
          <nav>
            <a className="selected" href="#inicio" onClick={() => setMenuAberto(false)}><i>▦</i>Visão geral</a>
            <Link href="/controledeeventos" onClick={() => setMenuAberto(false)}><i>◈</i>Controle de eventos</Link>
            <Link href="/notasfiscais" onClick={() => setMenuAberto(false)}><i>▤</i>Notas fiscais</Link>
            <Link href="/ordensdecompra" onClick={() => setMenuAberto(false)}><i>▧</i>Ordens de compra</Link>
            <Link href="/financeiro" onClick={() => setMenuAberto(false)}><i>◫</i>Financeiro</Link>
            <Link href="/salvados" onClick={() => setMenuAberto(false)}><i>◆</i>Salvados</Link>
          </nav>
          <div className="side-bottom">Clube de Benefícios Porto Mais<br />Desenvolvido por Douglas Amaral</div>
        </aside>

        <main className="main" id="inicio">
          <header className="topbar">
            <button className="menu-toggle" aria-label="Abrir menu" aria-expanded={menuAberto} onClick={() => setMenuAberto(!menuAberto)}><span></span><span></span><span></span></button>
            <div className="breadcrumb">Porto Mais <span>/</span> <b>Visão geral</b></div>
            <div className="top-user"><span>Acesso interno</span><div className="avatar">DA</div></div>
          </header>

          <div className="content">
            <section className="welcome">
              <div><div className="eyebrow">CENTRAL DE OPERAÇÕES</div><h1>Gestão inteligente de eventos.</h1><p>Uma visão completa da operação, das demandas aos resultados.</p></div>
              <div className="date">{dataHoje}</div>
            </section>

            {sistemaLiberado && <div style={{background:'#eaf6ef',border:'1px solid #b8e0c7',borderRadius:9,padding:'10px 14px',color:'#17643b',fontSize:12,marginBottom:16}}>Acesso completo liberado nesta sessão. Os módulos não solicitarão a senha individual.</div>}
            <section className="stats">
              <div className="stat"><span>Eventos em andamento</span><b>—</b><small>Integração com o painel externo pendente</small></div>
              <div className="stat"><span>Notas para conferir</span><b>{dashboard?.notas?.status === 'ok' ? dashboard.notas.pendentes : '—'}</b><small>{dashboard?.notas?.status === 'ok' ? dashboard.notas.total + ' notas cadastradas' : 'Base de notas indisponível'}</small></div>
              <div className="stat"><span>Ordens de compra</span><b>{dashboard?.compras?.status === 'ok' ? dashboard.compras.abertas : '—'}</b><small>{dashboard?.compras?.status === 'ok' ? dashboard.compras.total + ' ordens cadastradas' : 'Base de compras indisponível'}</small></div>
              <div className="stat"><span>Itens financeiros</span><b>{dashboard?.financeiro?.status === 'ok' ? dashboard.financeiro.pendentes : '—'}</b><small>{dashboard?.financeiro?.status === 'ok' ? dashboard.financeiro.total + ' lançamentos cadastrados' : 'Base financeira indisponível'}</small></div>
            </section>

            <div className="section-heading"><div><div className="eyebrow">SEU AMBIENTE DE TRABALHO</div><h2>Módulos e ferramentas</h2></div><span>Selecione um painel para acessar</span></div>
            <section className="modules">
              {modulos.map((m) => {
                const card = <><div className="module-top"><div className="module-icon">{m.icon}</div><span className="module-tag">{m.tag}</span></div><div className="module-copy"><h3>{m.nome}</h3><p>{m.desc}</p></div><span className="module-enter">{m.active ? "Acessar painel  ›" : "Em breve"}</span></>;
                return m.active
                  ? <Link className="module-card" href={m.href} key={m.nome}>{card}</Link>
                  : <div className="module-card disabled" key={m.nome}>{card}</div>;
              })}
            </section>

            {!sistemaLiberado && <section style={{marginTop:16,background:'#fff',border:'1px solid #e8edf4',borderRadius:11,padding:18,maxWidth:440}}><h3 style={{margin:'0 0 8px',fontSize:14,color:'#1b2d45'}}>Acesso ao sistema inteiro</h3><p style={{margin:'0 0 12px',fontSize:11,color:'#718096'}}>Informe a senha geral para liberar todos os módulos durante esta sessão.</p><div style={{display:'flex',gap:8}}><input aria-label="Senha geral do sistema" type="password" inputMode="numeric" maxLength={8} value={pinSistema} onChange={e=>setPinSistema(e.target.value)} onKeyDown={e=>e.key==='Enter'&&entrarSistema()} placeholder="Senha de acesso" style={{minWidth:0,flex:1,border:'1px solid #ccd5e0',borderRadius:7,padding:'10px 12px'}}/><button onClick={entrarSistema} style={{border:0,borderRadius:7,padding:'10px 15px',background:'#c8102e',color:'#fff',fontWeight:700,cursor:'pointer'}}>Liberar</button></div>{erroSistema&&<small style={{display:'block',color:'#c8102e',marginTop:8}}>{erroSistema}</small>}</section>}
            <section className="workload"><div className="workload-head"><div><div className="eyebrow">VISÃO DE DESEMPENHO</div><h2>O trabalho em números</h2><p>Produtividade, prazos, volume de demandas e resultados do setor.</p></div><span className="soon">DASHBOARD EM CONEXÃO</span></div><div className="workload-grid"><div className="work-card"><span>Salvados registrados</span><strong>{dashboard?.salvados?.status === 'ok' ? dashboard.salvados.total : '—'}</strong><small>Veículos na base de salvados</small></div><div className="work-card"><span>Total indenizado</span><strong>{dashboard?.salvados?.status === 'ok' ? Number(dashboard.salvados.total_indenizado).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'}</strong><small>Registros de salvados</small></div><div className="work-card"><span>Financeiro em aberto</span><strong>{dashboard?.financeiro?.status === 'ok' ? Number(dashboard.financeiro.total_aberto).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'}</strong><small>Lançamentos não pagos</small></div><div className="work-card"><span>Compras em aberto</span><strong>{dashboard?.compras?.status === 'ok' ? dashboard.compras.abertas : '—'}</strong><small>Ordens aguardando quitação</small></div></div></section><section className="bottom-grid">
              <div className="panel"><h3>Central de acesso</h3><p>Os módulos existentes continuam utilizando seus fluxos atuais. A integração será feita por etapas, preservando os registros e o histórico.</p><div className="status-line"><span className="status-dot" /> Ambiente de desenvolvimento</div></div>
              <div className="panel"><h3>Próximas etapas</h3><ul><li>Integrar os módulos existentes à navegação central.</li><li>Revisar autenticação e permissões.</li><li>Adicionar os novos módulos operacionais.</li></ul></div>
            </section>
            <footer>Desenvolvido por Douglas Amaral · Porto Mais</footer>
          </div>
        </main>
      </div>
      <style jsx global>{`
        /* Identidade visual global do portal: impede estilos padrão do navegador */
        .portal .sidebar nav a,
        .portal .sidebar nav a:link,
        .portal .sidebar nav a:visited,
        .portal .sidebar nav a:hover,
        .portal .sidebar nav a:active {
          color: #d6e3f2 !important;
          text-decoration: none !important;
          text-decoration-line: none !important;
          font-weight: 500;
        }
        .portal .sidebar nav a {
          min-height: 46px;
          line-height: 1.35;
          letter-spacing: .1px;
          gap: 13px;
        }
        .portal .sidebar nav a:hover {
          color: #fff !important;
          background: linear-gradient(100deg, rgba(67,137,205,.25), rgba(255,255,255,.07)) !important;
          border-color: rgba(166,205,242,.18) !important;
        }
        .portal .sidebar nav a.selected,
        .portal .sidebar nav a.selected:link,
        .portal .sidebar nav a.selected:visited {
          color: #fff !important;
          text-decoration: none !important;
          background: linear-gradient(100deg, rgba(27,86,139,.72), rgba(255,255,255,.10)) !important;
          border-color: rgba(166,205,242,.20) !important;
        }
        .portal .sidebar nav a i {
          flex: 0 0 29px;
          width: 29px;
          height: 29px;
          border-radius: 9px;
          background: rgba(255,255,255,.09);
          color: #a9c9ed;
        }
        .portal .content a,
        .portal .content a:link,
        .portal .content a:visited {
          color: #245b91;
          text-decoration: none;
        }
        .portal .content a:hover,
        .portal .content a:focus-visible {
          color: #123d69;
          text-decoration: none;
        }
        .portal .module-card {
          color: #1b2d45 !important;
          text-decoration: none !important;
        }
        .portal .module-card .module-copy h3 {
          color: #1b2d45;
          letter-spacing: -.2px;
        }
        .portal .module-card .module-copy p {
          color: #718198;
          line-height: 1.6;
        }
        .portal .module-card .module-enter {
          color: #245f9c;
          text-decoration: none !important;
        }
        .portal .module-card.disabled {
          cursor: default;
        }
      `}</style>
      <style jsx>{`
        @keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}*{box-sizing:border-box}.portal{min-height:100vh;background:#f3f6fa;color:#17243a;font-family:Inter,Arial,sans-serif;display:flex}
        .sidebar{width:248px;position:fixed;inset:0 auto 0 0;background:linear-gradient(180deg,#071a35,#0a2343);color:#d9e5f4;padding:24px 16px;display:flex;flex-direction:column;z-index:5}
        .brand{display:flex;align-items:center;gap:10px;padding:4px 8px 24px;border-bottom:1px solid #ffffff20}.brand-logo{width:58px;height:46px;flex:0 0 58px;background:#fff;border-radius:7px;padding:3px;display:grid;place-items:center;overflow:hidden}.brand-logo :global(img){width:100%;height:100%;object-fit:contain}.brand strong{display:block;color:#fff;font-size:12px;letter-spacing:.7px}.brand span{font-size:10px;color:#9db3ce;letter-spacing:1.5px}
        .nav-title{font-size:9px;letter-spacing:1.8px;color:#7892b1;padding:25px 12px 10px}.sidebar nav{display:grid;gap:4px}.portal .sidebar nav a,.portal .sidebar nav a:link,.portal .sidebar nav a:visited,.portal .sidebar nav a:hover,.portal .sidebar nav a:active{color:#c4d2e3!important;text-decoration:none!important;font-size:12px;padding:11px 12px;border:1px solid transparent;border-radius:10px;display:flex;align-items:center;gap:12px;background:transparent;transition:background .2s ease,color .2s ease,border-color .2s ease,transform .2s ease}.portal .sidebar nav a:hover{color:#fff!important;background:linear-gradient(100deg,#ffffff19,#ffffff09);border-color:#ffffff12;transform:translateX(2px)}.portal .sidebar nav a.selected,.portal .sidebar nav a.selected:visited{color:#fff!important;background:linear-gradient(100deg,#174b7d99,#ffffff12);border-color:#ffffff18;box-shadow:inset 3px 0 #e3424c,0 5px 14px #020d1c22}.portal .sidebar nav i{font-style:normal;width:27px;height:27px;flex:0 0 27px;text-align:center;font-size:15px;display:grid;place-items:center;border-radius:8px;background:#ffffff0d;color:#9fc4ec}.portal .sidebar nav a.selected i{background:#e3424c24;color:#ffb9bf}.portal .sidebar nav a:focus-visible{outline:2px solid #78b8f2;outline-offset:2px}
        .side-bottom{margin-top:auto;border-top:1px solid #ffffff20;padding:17px 10px 0;color:#91a8c4;font-size:10px;line-height:1.8}
        .main{margin-left:248px;width:calc(100% - 248px);min-width:0}.menu-toggle,.mobile-close,.sidebar-backdrop{display:none}.topbar{height:68px;background:#fff;border-bottom:1px solid #e8edf4;display:flex;align-items:center;justify-content:space-between;padding:0 34px;position:sticky;top:0;z-index:3}.breadcrumb{font-size:12px;color:#718096}.breadcrumb span{padding:0 8px;color:#b7c2cf}.breadcrumb b{color:#23334b}.top-user{display:flex;align-items:center;gap:14px;font-size:11px;color:#65758b}.avatar{width:34px;height:34px;border-radius:50%;background:#e8eff8;color:#174d89;display:grid;place-items:center;font-weight:700}
        .content{max-width:1440px;margin:auto;padding:30px 34px 28px}.welcome{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:24px}.eyebrow{font-size:10px;letter-spacing:1.8px;color:#1557a5;font-weight:800}.welcome h1{font-size:25px;letter-spacing:-.7px;margin:7px 0 5px;color:#12233b}.welcome p{font-size:12px;color:#718096;margin:0}.date{font-size:11px;color:#53657c;background:#fff;border:1px solid #e8edf4;border-radius:9px;padding:11px 14px}
        .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}.stat{background:#fff;border:1px solid #e8edf4;border-radius:11px;padding:16px 18px;display:flex;flex-direction:column;gap:7px}.stat span{font-size:11px;color:#68788e}.stat b{font-size:26px;color:#142944}.stat small{font-size:10px;color:#8996a8}
        .section-heading{display:flex;justify-content:space-between;align-items:center;margin:28px 0 14px}.section-heading h2{font-size:15px;margin:0;color:#1b2d45}.section-heading span{font-size:10px;color:#8290a2}
        .modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:16px}.module-card,.module-card:visited{background:#fff;border:1px solid #e8edf4;border-radius:12px;padding:17px;display:flex;min-height:205px;aspect-ratio:1/1;text-decoration:none;color:#1b2d45;flex-direction:column;justify-content:space-between;gap:12px;position:relative;overflow:hidden;box-shadow:0 8px 22px #122b4a0a;animation:rise .55s both;transition:transform .28s,box-shadow .28s,border-color .28s}.module-card:not(.disabled):hover{transform:translateY(-7px) scale(1.015);box-shadow:0 18px 36px #102a4d19;border-color:#cbd9ea}.module-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%}.module-icon{width:54px;height:54px;flex-shrink:0;border-radius:15px;background:#edf3fb;color:#1e5b9e;display:grid;place-items:center;font-size:24px}.module-copy{min-width:0}.module-tag{font-size:9px;color:#66809f;text-transform:uppercase;letter-spacing:1px}.module-copy h3{font-size:16px;margin:5px 0;color:#1b2d45}.module-copy p{font-size:10px;color:#7b899b;line-height:1.5;margin:0}.module-enter{align-self:flex-start;color:#1e5b9e;font-size:10px;font-weight:700;letter-spacing:.2px}.disabled{opacity:.65;background:#fbfcfe}
        .workload{margin-top:30px;background:linear-gradient(120deg,#081d38,#123b68);border-radius:20px;padding:24px;color:white;box-shadow:0 15px 36px #0b23451c;animation:rise .7s .2s both}.workload-head{display:flex;justify-content:space-between;gap:15px}.workload-head .eyebrow{color:#83b8ef}.workload-head h2{font-size:19px;margin:7px 0}.workload-head p{font-size:11px;color:#b8cce2;margin:0}.soon{font-size:9px;letter-spacing:1px;border:1px solid #ffffff35;border-radius:20px;padding:8px 10px;color:#c6dcf4}.workload-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:20px}.work-card{background:#ffffff0d;border:1px solid #ffffff18;border-radius:13px;padding:15px;min-height:125px;display:flex;flex-direction:column;gap:7px}.work-card span{font-size:10px;color:#c3d5e8}.work-card strong{font-size:25px}.work-card small{font-size:9px;color:#9fb7d1}.bottom-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:13px;margin-top:16px}.panel{background:#fff;border:1px solid #e8edf4;border-radius:11px;padding:18px}.panel h3{font-size:13px;margin:0 0 10px;color:#1b2d45}.panel p,.panel li{font-size:11px;line-height:1.6;color:#718096}.panel ul{padding-left:18px;margin:0}.status-line{font-size:10px;color:#16865b;margin-top:14px;display:flex;align-items:center;gap:7px}.status-dot{width:7px;height:7px;border-radius:50%;background:#16865b}footer{text-align:center;color:#9aa6b4;font-size:9px;padding:20px}
        @media(max-width:1050px){.workload-grid{grid-template-columns:repeat(2,1fr)}.stats{grid-template-columns:repeat(2,1fr)}.modules{grid-template-columns:repeat(2,1fr)}.bottom-grid{grid-template-columns:1fr}}
        @media(max-width:700px){.sidebar{width:270px;max-width:84vw;padding:24px 16px;transform:translateX(-105%);transition:transform .28s ease;box-shadow:18px 0 45px #071a3533;z-index:20}.sidebar.open{transform:translateX(0)}.sidebar .brand{justify-content:flex-start;padding:4px 8px 24px}.sidebar .brand div:not(.brand-logo),.sidebar .nav-title,.sidebar nav a:not(.selected),.sidebar .side-bottom{display:block}.sidebar nav a{font-size:12px!important;justify-content:flex-start!important;padding:12px!important}.sidebar nav a i{font-size:16px!important}.sidebar nav a.selected{font-size:12px}.sidebar-backdrop{display:block;position:fixed;inset:0;background:#071a3566;border:0;padding:0;z-index:19}.mobile-close{display:grid;position:absolute;right:12px;top:12px;width:32px;height:32px;border:0;border-radius:8px;background:#ffffff18;color:#fff;font-size:23px;place-items:center}.main{margin-left:0;width:100%}.menu-toggle{display:flex;flex-direction:column;justify-content:center;gap:4px;width:36px;height:36px;padding:8px;border:1px solid #e4eaf1;border-radius:8px;background:#fff}.menu-toggle span{display:block;height:2px;width:100%;border-radius:2px;background:#183858}.topbar{justify-content:flex-start;gap:12px}.top-user{margin-left:auto}.workload{padding:18px}.workload-head{display:block}.soon{display:inline-block;margin-top:12px}.workload-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.modules{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.module-card{min-height:170px;padding:13px;aspect-ratio:auto}.module-icon{width:43px;height:43px;font-size:20px}.module-copy h3{font-size:13px}.topbar{padding:0 14px;height:58px}.top-user span{display:none}.content{padding:22px 14px}.welcome{display:block}.date{display:inline-block;margin-top:14px}.stats{gap:8px}.stat{padding:12px}.stat b{font-size:22px}.stat small{line-height:1.4}.modules{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.module-card{min-height:0;padding:12px;aspect-ratio:1/1;gap:8px}.module-icon{width:39px;height:39px;font-size:19px;border-radius:12px}.module-tag{font-size:8px;letter-spacing:.4px}.module-copy h3{font-size:12px;line-height:1.25}.module-copy p{font-size:9px;line-height:1.4}.module-enter{font-size:9px}.section-heading span{display:none}.bottom-grid{gap:9px}}
        @media(max-width:380px){.modules{grid-template-columns:1fr}.module-card{aspect-ratio:auto;min-height:150px;padding:15px}.module-copy h3{font-size:14px}.module-copy p{font-size:10px}}
      `}</style>
      </>
  );
}
