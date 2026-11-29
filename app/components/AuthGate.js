'use client';
import { useEffect, useState } from 'react';
import PortalIntro from './PortalIntro';

export default function AuthGate({ children }) {
  const [autenticado, setAutenticado] = useState(null);

  useEffect(() => {
    let ativo = true;
    const iniciarAutenticacao = async () => {
      const chaveSessao = 'pm_portal_tab_authenticated';
      if (!sessionStorage.getItem(chaveSessao)) {
        await fetch('/api/auth', { method: 'DELETE', cache: 'no-store' }).catch(() => {});
      }
      const res = await fetch('/api/auth', { cache: 'no-store' });
      return res.json();
    };
    iniciarAutenticacao()
      .then((data) => { if (ativo) setAutenticado(Boolean(data.authenticated)); })
      .catch(() => { if (ativo) setAutenticado(false); });
    return () => { ativo = false; };
  }, []);

  function handleLogin() {
    sessionStorage.setItem('pm_portal_tab_authenticated', '1');
    setAutenticado(true);
  }

  if (autenticado === null) return null;
  if (!autenticado) return <PortalIntro onAccess={handleLogin} />;
  return children;
}
