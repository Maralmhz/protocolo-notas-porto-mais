import { NextResponse } from 'next/server';

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

async function validarSessao(token, secret) {
  if (!token || !secret) return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valido = await crypto.subtle.verify(
      'HMAC',
      key,
      decodeBase64Url(signature),
      new TextEncoder().encode(payload)
    );
    if (!valido) return false;
    const sessao = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    return Number(sessao.exp) > Date.now() && ['system', 'module'].includes(sessao.scope);
  } catch {
    return false;
  }
}

export async function middleware(request) {
  if (request.nextUrl.pathname === '/api/auth') return NextResponse.next();

  const token = request.cookies.get('pm_session')?.value;
  const ok = await validarSessao(token, process.env.PORTAL_SESSION_SECRET);
  if (!ok) {
    return NextResponse.json({ error: 'Acesso não autorizado. Entre novamente no portal.' }, { status: 401 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
