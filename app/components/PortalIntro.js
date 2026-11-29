'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function PortalIntro({ onAccess }) {
  const [etapa, setEtapa] = useState('abertura');
  const [pin, setPin] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setEtapa('acesso'), 1900);
    return () => clearTimeout(timer);
  }, []);

  async function entrar(e) {
    e.preventDefault();
    if (!pin) return;
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, scope: 'portal' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível liberar o acesso.');
      sessionStorage.setItem('pm_portal_tab_authenticated', '1');
      onAccess?.(data.scope);
    } catch (error) {
      setErro(error.message || 'Senha incorreta. Confira e tente novamente.');
      setPin('');
    }
  }

  return (
    <main className="intro-screen">
      <div className="intro-glow intro-glow-one" />
      <div className="intro-glow intro-glow-two" />
      <div className={`intro-content ${etapa === 'acesso' ? 'intro-ready' : ''}`}>
        <div className="intro-brand">
          <div className="intro-logo">
            <Image src="/pmais.jpeg" alt="Logo Porto Mais" width={260} height={130} priority />
          </div>
          <div className="intro-kicker">CLUBE DE BENEFÍCIOS</div>
          <h1>PORTAL SETOR DE EVENTOS</h1>
          <div className="intro-subtitle">PORTO MAIS</div>
          <div className="intro-light-line"><span /></div>
          <p className="intro-description">Gestão, controle e inteligência operacional em um só lugar.</p>
        </div>

        <form className={`intro-access ${etapa === 'acesso' ? 'access-visible' : ''}`} onSubmit={entrar}>
          <div className="access-eyebrow">AMBIENTE RESTRITO</div>
          <h2>Acesso ao portal</h2>
          <p>Informe seu PIN de acesso para entrar no ambiente de trabalho.</p>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            maxLength={8}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            onKeyDown={(e) => e.key === 'Enter' && entrar(e)}
            placeholder="••••"
            aria-label="Senha geral do portal"
          />
          {erro && <span className="intro-error">{erro}</span>}
          <button type="submit">ENTRAR NO PORTAL <span>→</span></button>
        </form>
      </div>
      <footer className="intro-footer">Desenvolvido por Douglas Amaral · Porto Mais</footer>

      <style jsx>{`
        * { box-sizing: border-box; }
        .intro-screen { min-height:100vh; width:100%; overflow:hidden; position:relative; display:flex; align-items:center; justify-content:center; padding:32px 18px 70px; color:#fff; background:radial-gradient(ellipse at 50% 35%,#123b68 0%,#0a2547 42%,#06152b 100%); font-family:Inter,Arial,sans-serif; }
        .intro-screen:before { content:''; position:absolute; inset:0; opacity:.2; background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px); background-size:48px 48px; mask-image:linear-gradient(to bottom,black,transparent 90%); }
        .intro-glow { position:absolute; width:360px; height:360px; border-radius:50%; filter:blur(90px); opacity:.2; pointer-events:none; }
        .intro-glow-one { background:#2785d8; top:-190px; left:-100px; }
        .intro-glow-two { background:#c8102e; bottom:-240px; right:-90px; opacity:.14; }
        .intro-content { width:min(100%,480px); position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; text-align:center; }
        .intro-brand { width:100%; display:flex; flex-direction:column; align-items:center; animation:brandReveal 1.15s cubic-bezier(.2,.75,.25,1) both; }
        .intro-logo { width:190px; height:96px; display:grid; place-items:center; padding:8px 15px; background:#fff; border-radius:15px; box-shadow:0 14px 45px rgba(0,0,0,.24),0 0 42px rgba(99,173,239,.15); overflow:hidden; }
        .intro-logo :global(img) { width:100%; height:100%; object-fit:contain; }
        .intro-kicker { margin-top:26px; color:#9dbfe2; font-size:10px; font-weight:700; letter-spacing:3px; }
        h1 { margin:11px 0 0; color:#fff; font-size:clamp(20px,5vw,29px); line-height:1.2; letter-spacing:1.5px; font-weight:800; }
        .intro-subtitle { margin-top:7px; color:#a9c9e9; font-size:12px; letter-spacing:5px; font-weight:600; }
        .intro-light-line { width:min(280px,72%); height:1px; margin:24px 0 0; background:rgba(160,205,245,.18); overflow:hidden; }
        .intro-light-line span { display:block; width:45%; height:2px; margin-top:-.5px; background:linear-gradient(90deg,transparent,#9bd5ff,#fff,transparent); box-shadow:0 0 14px #75c7ff; animation:lightPass 1.8s ease-in-out infinite; }
        .intro-description { margin:17px 0 0; color:#b4c7dc; font-size:12px; line-height:1.6; }
        .intro-access { width:min(100%,360px); margin-top:30px; padding:24px; display:flex; flex-direction:column; align-items:center; border:1px solid rgba(171,205,238,.22); border-radius:16px; background:rgba(7,24,45,.64); box-shadow:0 18px 50px rgba(0,0,0,.2); backdrop-filter:blur(14px); opacity:0; transform:translateY(18px); pointer-events:none; transition:opacity .65s ease,transform .65s ease; }
        .intro-access.access-visible { opacity:1; transform:translateY(0); pointer-events:auto; }
        .access-eyebrow { color:#82b9e9; font-size:9px; font-weight:800; letter-spacing:2px; }
        h2 { margin:8px 0 6px; color:#fff; font-size:19px; }
        .intro-access p { margin:0 0 18px; color:#aebfd2; font-size:11px; line-height:1.5; }
        .intro-access input { width:170px; height:48px; padding:10px 14px; text-align:center; letter-spacing:12px; font-size:20px; color:#142b46; background:#fff; border:1px solid #c7d7e8; border-radius:9px; outline-color:#83c4f4; }
        .intro-access button { width:100%; min-height:45px; margin-top:16px; display:flex; justify-content:center; align-items:center; gap:12px; border:0; border-radius:9px; color:#fff; background:linear-gradient(100deg,#bd102c,#e13b4f); font-size:11px; font-weight:800; letter-spacing:1px; cursor:pointer; box-shadow:0 8px 20px rgba(200,16,46,.2); transition:transform .2s,filter .2s; }
        .intro-access button:hover { transform:translateY(-2px); filter:brightness(1.08); }
        .intro-access button span { font-size:18px; line-height:1; }
        .intro-error { margin-top:10px; color:#ffb4bd; font-size:11px; }
        .intro-footer { position:absolute; z-index:1; bottom:20px; left:12px; right:12px; text-align:center; color:#7893b2; font-size:10px; letter-spacing:.3px; }
        .intro-ready .intro-brand { animation:brandSettle .55s ease both; }
        @keyframes brandReveal { from { opacity:0; transform:translateY(18px) scale(.96); filter:blur(5px); } to { opacity:1; transform:translateY(0) scale(1); filter:blur(0); } }
        @keyframes brandSettle { from { transform:translateY(-5px); } to { transform:translateY(0); } }
        @keyframes lightPass { 0% { transform:translateX(-130%); } 100% { transform:translateX(260%); } }
        @media(max-width:480px) { .intro-screen { padding-top:22px; } .intro-logo { width:166px; height:84px; } .intro-access { margin-top:25px; padding:21px 18px; } .intro-description { max-width:290px; } }
        @media(prefers-reduced-motion:reduce) { .intro-brand,.intro-ready .intro-brand,.intro-light-line span { animation:none; } .intro-access { transition:none; } }
      `}</style>
    </main>
  );
}
