import { NextResponse } from 'next/server';

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

async function lerSessao(token, secret) {
  if (!token || !secret) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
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
    if (!valido) return null;
    const sessao = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload)));
    if (Number(sessao.exp) <= Date.now() || !['system', 'module'].includes(sessao.scope)) return null;
    return sessao;
  } catch {
    return null;
  }
}

export async function middleware(request) {
  if (request.nextUrl.pathname === '/api/auth') return NextResponse.next();

  const sessao = await lerSessao(
    request.cookies.get('pm_session')?.value,
    process.env.PORTAL_SESSION_SECRET
  );
  if (!sessao) {
    return NextResponse.json({ error: 'Acesso não autorizado. Entre novamente no portal.' }, { status: 401 });
  }

  // Os dois níveis de entrada autenticam o usuário para as operações normais
  // dos módulos. A confirmação de assinatura continua protegida pelo PIN
  // exclusivo validado diretamente na rota /api/notas/[id].
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
