'use client';
import { useEffect, useState } from 'react';
import LoginPin from './LoginPin';

export default function AuthGate({ children }) {
  const [autenticado, setAutenticado] = useState(null);

  useEffect(() => {
    let ativo = true;
    fetch('/api/auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => { if (ativo) setAutenticado(Boolean(data.authenticated)); })
      .catch(() => { if (ativo) setAutenticado(false); });
    return () => { ativo = false; };
  }, []);

  function handleLogin() {
    setAutenticado(true);
  }

  if (autenticado === null) return null;
  if (!autenticado) return <LoginPin onLogin={handleLogin} />;
  return children;
}
