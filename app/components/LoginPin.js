'use client';
import { useState } from 'react';

export default function LoginPin({ onLogin }) {
  const [pin, setPin] = useState('');

  function entrar() {
    if (pin === '1010') onLogin('Geral');
    else alert('PIN inválido');
  }

  return (
    <main style={{
      minHeight: '100vh',
      width: '100%',
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      background: '#f4f6f9'
    }}>
      <section style={{
        width: 'min(100%, 420px)',
        boxSizing: 'border-box',
        margin: '0 auto',
        padding: '36px 28px',
        borderRadius: 16,
        background: '#fff',
        boxShadow: '0 8px 32px rgba(11, 61, 145, .12)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        <h2 style={{ color: '#0B3D91', margin: '0 0 22px', width: '100%', textAlign: 'center', lineHeight: 1.25 }}>
          Protocolo de Notas - Porto Mais
        </h2>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\\D/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && entrar()}
          placeholder="PIN"
          aria-label="PIN de acesso"
          style={{
            display: 'block',
            boxSizing: 'border-box',
            width: 160,
            height: 48,
            padding: '10px 14px',
            fontSize: 20,
            textAlign: 'center',
            letterSpacing: 8,
            border: '1px solid #cbd5e1',
            borderRadius: 9,
            outlineColor: '#0B3D91',
            margin: '0 auto'
          }}
        />
        <button
          type="button"
          onClick={entrar}
          style={{
            display: 'block',
            margin: '20px auto 0',
            background: '#C8102E',
            color: '#fff',
            padding: '12px 30px',
            border: 'none',
            borderRadius: 9,
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          Entrar
        </button>
      </section>
    </main>
  );
}
