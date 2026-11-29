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

  const { pathname, searchParams } = request.nextUrl;
  const method = request.method.toUpperCase();
  const escrita = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const alteracaoViaGet = method === 'GET' && pathname === '/api/salvados' &&
    searchParams.has('id') && searchParams.has('data_venda');

  if (escrita || alteracaoViaGet) {
    // A única operação de escrita liberada ao perfil de entrada é a assinatura,
    // que exige novamente o PIN exclusivo em cada chamada no endpoint da nota.
    let assinatura = false;
    if (method === 'PUT' && /^\/api\/notas\/[^/]+$/.test(pathname)) {
      const body = await request.clone().json().catch(() => ({}));
      assinatura = body?.acao === 'assinar';
    }
    if (!assinatura && sessao.scope !== 'system') {
      return NextResponse.json(
        { error: 'Esta operação exige autorização geral do sistema.' },
        { status: 403 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*'],
};
