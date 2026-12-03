'use client';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

export default function EventosPage() {
  return (
    <AuthGate>
      <div style={{ minHeight: '100vh', background: '#f4f7fb' }}>
        <MenuPrincipal />
        <main style={{ minHeight: 'calc(100vh - 66px)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <section style={{ width: 'min(100%, 560px)', padding: 32, textAlign: 'center', background: '#fff', border: '1px solid #e4eaf2', borderRadius: 18, boxShadow: '0 16px 45px rgba(12,35,65,.08)' }}>
            <div style={{ width: 62, height: 62, margin: '0 auto 18px', display: 'grid', placeItems: 'center', borderRadius: 16, background: '#eaf2fb', color: '#123d70', fontSize: 28 }}>◈</div>
            <div style={{ color: '#c8102e', fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>CONTROLE OPERACIONAL</div>
            <h1 style={{ margin: '10px 0', color: '#142b46', fontSize: 25 }}>Planilha de eventos</h1>
            <p style={{ margin: '0 auto 24px', maxWidth: 420, color: '#65758b', fontSize: 14, lineHeight: 1.7 }}>A planilha continua no ambiente original, preservando a base e os recursos de consulta. Acesse por aqui para filtrar e atualizar os registros.</p>
            <a href="https://painel-eventos.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 46, padding: '0 22px', borderRadius: 9, color: '#fff', background: 'linear-gradient(100deg,#bd102c,#e13b4f)', fontSize: 12, fontWeight: 800, letterSpacing: .5, textDecoration: 'none' }}>ABRIR PLANILHA DE EVENTOS <span style={{ fontSize: 17 }}>↗</span></a>
            <div style={{ marginTop: 18, color: '#91a0b2', fontSize: 11 }}>Os dados permanecem na aplicação original.</div>
          </section>
        </main>
      </div>
    </AuthGate>
  );
}
