'use client';
import { useState } from 'react';

export default function LoginPin({ onLogin }) {
  const [pin, setPin] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    if (carregando || !pin) return;
    setCarregando(true);
    setErro('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, scope: 'module' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Não foi possível liberar o acesso.');
      sessionStorage.setItem('pm_portal_tab_authenticated', '1');
      onLogin?.(data.scope);
    } catch (error) {
      setErro(error.message);
      setPin('');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main style={{ minHeight: '100vh', width: '100%', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', background: '#f4f6f9' }}>
      <section style={{ width: 'min(100%, 420px)', boxSizing: 'border-box', margin: '0 auto', padding: '36px 28px', borderRadius: 16, background: '#fff', boxShadow: '0 8px 32px rgba(11, 61, 145, .12)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <h2 style={{ color: '#0B3D91', margin: '0 0 22px', width: '100%', lineHeight: 1.25 }}>Portal Setor de Eventos - Porto Mais</h2>
        <input type="password" inputMode="numeric" autoComplete="current-password" maxLength={8} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))} onKeyDown={(e) => e.key === 'Enter' && entrar()} placeholder="PIN" aria-label="PIN de acesso" style={{ display: 'block', boxSizing: 'border-box', width: 180, height: 48, padding: '10px 14px', fontSize: 20, textAlign: 'center', letterSpacing: 8, border: '1px solid #cbd5e1', borderRadius: 9, outlineColor: '#0B3D91', margin: '0 auto' }} />
        {erro && <p role="alert" style={{ color: '#C8102E', fontSize: 12, margin: '12px 0 0' }}>{erro}</p>}
        <button type="button" onClick={entrar} disabled={carregando || !pin} style={{ display: 'block', margin: '20px auto 0', background: '#C8102E', color: '#fff', padding: '12px 30px', border: 'none', borderRadius: 9, fontWeight: 700, cursor: 'pointer', opacity: carregando || !pin ? .65 : 1 }}>{carregando ? 'Validando...' : 'Entrar'}</button>
      </section>
    </main>
  );
}
