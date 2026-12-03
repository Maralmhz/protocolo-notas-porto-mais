import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

function comparar(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function assinar(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  return encoded + '.' + signature;
}

function lerSessao(token, secret) {
  if (!token || !secret) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  const expected = createHmac('sha256', secret).update(payload).digest();
  let received;
  try { received = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Number(data.exp) <= Date.now()) return null;
    if (!['system', 'module'].includes(data.scope)) return null;
    return data;
  } catch { return null; }
}

export async function GET(request) {
  const secret = process.env.PORTAL_SESSION_SECRET;
  const sessao = lerSessao(request.cookies.get('pm_session')?.value, secret);
  return NextResponse.json({ authenticated: Boolean(sessao), scope: sessao?.scope || null });
}

export async function POST(request) {
  const secret = process.env.PORTAL_SESSION_SECRET;
  if (!secret) return NextResponse.json({ error: 'Autenticação ainda não configurada no servidor.' }, { status: 503 });

  const body = await request.json().catch(() => ({}));
  const requestedScope = body.scope === 'module' ? 'module' : body.scope === 'portal' ? 'portal' : 'system';
  const submittedPin = String(body.pin || '');
  let scope = requestedScope;
  if (requestedScope === 'portal') {
    if (process.env.PORTAL_SYSTEM_PIN && comparar(submittedPin, process.env.PORTAL_SYSTEM_PIN)) scope = 'system';
    else if (process.env.PORTAL_MODULE_PIN && comparar(submittedPin, process.env.PORTAL_MODULE_PIN)) scope = 'module';
    else if (!process.env.PORTAL_SYSTEM_PIN || !process.env.PORTAL_MODULE_PIN) return NextResponse.json({ error: 'Credenciais de acesso não configuradas no servidor.' }, { status: 503 });
    else return NextResponse.json({ error: 'Senha incorreta. Confira e tente novamente.' }, { status: 403 });
  } else {
    const expectedPin = scope === 'system' ? process.env.PORTAL_SYSTEM_PIN : process.env.PORTAL_MODULE_PIN;
    if (!expectedPin) return NextResponse.json({ error: 'Credencial de acesso não configurada no servidor.' }, { status: 503 });
    if (!comparar(submittedPin, expectedPin)) return NextResponse.json({ error: 'Senha incorreta. Confira e tente novamente.' }, { status: 403 });
  }

  // A validade do token é longa, mas o cookie é de sessão: o navegador o descarta ao encerrar a sessão.
  const token = assinar({ scope, iat: Date.now(), exp: Date.now() + 30 * 24 * 60 * 60 * 1000 }, secret);
  const response = NextResponse.json({ authenticated: true, scope });
  response.cookies.set('pm_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set('pm_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
