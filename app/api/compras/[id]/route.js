import { neon } from '@neondatabase/serverless';
import { timingSafeEqual } from 'node:crypto';
const sql = neon(process.env.DATABASE_URL);

async function ensureTables() {
  await sql`CREATE TABLE IF NOT EXISTS compras_ordens (
    id BIGSERIAL PRIMARY KEY, data_ordem DATE NOT NULL, comprador TEXT NOT NULL,
    placa TEXT, fornecedor TEXT NOT NULL, itens JSONB NOT NULL DEFAULT '[]'::jsonb,
    frete NUMERIC(12,2) NOT NULL DEFAULT 0, total NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Aguardando pagamento', observacao TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(), atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`ALTER TABLE compras_ordens ADD COLUMN IF NOT EXISTS forma_pagamento TEXT`;
  await sql`ALTER TABLE compras_ordens ADD COLUMN IF NOT EXISTS chave_pix TEXT`;
  await sql`CREATE TABLE IF NOT EXISTS compras_pagamentos (
    id BIGSERIAL PRIMARY KEY, ordem_id BIGINT NOT NULL REFERENCES compras_ordens(id),
    valor NUMERIC(12,2) NOT NULL CHECK (valor > 0), data_pagamento DATE NOT NULL,
    forma TEXT, referencia TEXT, observacao TEXT,
    registrado_por TEXT NOT NULL DEFAULT 'Usuário do portal', criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`ALTER TABLE compras_pagamentos ADD COLUMN IF NOT EXISTS chave_pix TEXT`;
  await sql`CREATE TABLE IF NOT EXISTS compras_historico (
    id BIGSERIAL PRIMARY KEY, ordem_id BIGINT NOT NULL REFERENCES compras_ordens(id),
    acao TEXT NOT NULL, descricao TEXT NOT NULL,
    responsavel TEXT NOT NULL DEFAULT 'Usuário do portal', criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}

export async function GET(req, { params }) {
  try {
    await ensureTables();
    const { id } = await params;
    const [ordem] = await sql`
      SELECT o.*, COALESCE((SELECT SUM(valor) FROM compras_pagamentos WHERE ordem_id=o.id),0)::numeric(12,2) AS total_pago,
      GREATEST(o.total-COALESCE((SELECT SUM(valor) FROM compras_pagamentos WHERE ordem_id=o.id),0),0)::numeric(12,2) AS saldo
      FROM compras_ordens o WHERE o.id=${id}
    `;
    if (!ordem) return Response.json({ error: 'Ordem não encontrada.' }, { status: 404 });
    const pagamentos = await sql`SELECT * FROM compras_pagamentos WHERE ordem_id=${id} ORDER BY data_pagamento DESC, id DESC`;
    const historico = await sql`SELECT * FROM compras_historico WHERE ordem_id=${id} ORDER BY criado_em DESC, id DESC`;
    return Response.json({ ordem, pagamentos, historico });
  } catch (error) {
    console.error('Erro ao consultar ordem:', error);
    return Response.json({ error: 'Não foi possível consultar o histórico.' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    await ensureTables();
    const { id } = await params;
    const body = await req.json();
    const [current] = await sql`SELECT * FROM compras_ordens WHERE id=${id}`;
    if (!current) return Response.json({ error: 'Ordem não encontrada.' }, { status: 404 });
    if (current.status === 'Cancelada') return Response.json({ error: 'Não é possível editar uma ordem cancelada.' }, { status: 409 });
    const comprador = String(body.comprador || '').trim();
    const fornecedor = String(body.fornecedor || '').trim();
    const itens = Array.isArray(body.itens) ? body.itens : [];
    const total = Number(body.total);
    const frete = Number(body.frete || 0);
    if (!comprador || !fornecedor || !itens.length || !Number.isFinite(total) || total <= 0 || !Number.isFinite(frete) || frete < 0) {
      return Response.json({ error: 'Preencha comprador, fornecedor e ao menos um item válido.' }, { status: 400 });
    }
    const [sum] = await sql`SELECT COALESCE(SUM(valor),0)::numeric(12,2) AS total_pago FROM compras_pagamentos WHERE ordem_id=${id}`;
    const totalPago = Number(sum.total_pago || 0);
    if (total < totalPago) return Response.json({ error: 'O novo total não pode ser menor que o valor já pago.' }, { status: 400 });
    const forma = String(body.forma_pagamento || '').trim();
    const chave = forma === 'PIX' ? String(body.chave_pix || '').trim() : '';
    await sql`UPDATE compras_ordens SET data_ordem=${body.data_ordem || current.data_ordem},
      comprador=${comprador}, placa=${String(body.placa || '').trim()}, fornecedor=${fornecedor},
      itens=${JSON.stringify(itens)}, frete=${frete}, total=${total},
      observacao=${String(body.observacao || '').trim()}, forma_pagamento=${forma},
      chave_pix=${chave}, status=CASE WHEN ${totalPago} >= ${total} - 0.005 THEN 'Pago' WHEN ${totalPago} > 0 THEN 'Pagamento parcial' ELSE 'Aguardando pagamento' END, atualizado_em=NOW() WHERE id=${id}`;
    await sql`INSERT INTO compras_historico (ordem_id, acao, descricao, responsavel)
      VALUES (${id}, 'Ordem editada', 'Dados da ordem, itens e condições de pagamento foram atualizados. Chave PIX: ' || CASE WHEN ${chave} = '' THEN 'não informada' ELSE ${chave} END, ${comprador})`;
    const [updated] = await sql`SELECT * FROM compras_ordens WHERE id=${id}`;
    return Response.json(updated);
  } catch (error) {
    console.error('Erro ao editar ordem de compra:', error);
    return Response.json({ error: 'Não foi possível editar a ordem de compra.' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await ensureTables();
    const { id } = await params;
    const body = await req.json();
    const [ordem] = await sql`SELECT * FROM compras_ordens WHERE id=${id}`;
    if (!ordem) return Response.json({ error: 'Ordem não encontrada.' }, { status: 404 });
    const responsavel = String(body.responsavel || 'Usuário do portal').trim().slice(0,100);
    if (body.acao === 'cancelar') {
      if (ordem.status === 'Cancelada') return Response.json({ error: 'Esta ordem já está cancelada.' }, { status: 409 });
      await sql`UPDATE compras_ordens SET status='Cancelada', atualizado_em=NOW() WHERE id=${id}`;
      await sql`INSERT INTO compras_historico (ordem_id, acao, descricao, responsavel)
        VALUES (${id}, 'Ordem cancelada', ${String(body.motivo || 'Sem motivo informado').trim()}, ${responsavel})`;
      return Response.json({ ok: true });
    }
    if (body.acao !== 'pagamento') return Response.json({ error: 'Ação inválida.' }, { status: 400 });
    if (ordem.status === 'Cancelada') return Response.json({ error: 'Não é possível registrar pagamento em ordem cancelada.' }, { status: 409 });
    const valor = Number(body.valor);
    if (!Number.isFinite(valor) || valor <= 0) return Response.json({ error: 'Informe um valor de pagamento válido.' }, { status: 400 });
    const [sum] = await sql`SELECT COALESCE(SUM(valor),0)::numeric(12,2) AS total_pago FROM compras_pagamentos WHERE ordem_id=${id}`;
    const pago = Number(sum.total_pago);
    const saldo = Number(ordem.total) - pago;
    if (valor > saldo + 0.005) return Response.json({ error: 'O valor informado é maior que o saldo pendente.' }, { status: 400 });
    const data = body.data_pagamento || new Date().toISOString().slice(0,10);
    await sql`INSERT INTO compras_pagamentos (ordem_id, valor, data_pagamento, forma, chave_pix, referencia, observacao, registrado_por)
      VALUES (${id}, ${valor}, ${data}, ${String(body.forma || '').trim()}, ${String(body.forma || '') === 'PIX' ? String(body.chave_pix || '').trim() : ''}, ${String(body.referencia || '').trim()},
      ${String(body.observacao || '').trim()}, ${responsavel})`;
    const novoPago = pago + valor;
    const novoStatus = novoPago >= Number(ordem.total) - 0.005 ? 'Pago' : 'Pagamento parcial';
    await sql`UPDATE compras_ordens SET status=${novoStatus}, atualizado_em=NOW() WHERE id=${id}`;
    const descricao = `Pagamento de R$ ${valor.toFixed(2).replace('.', ',')} registrado em ${data.split('-').reverse().join('/')}. Forma: ${body.forma || 'não informada'}${body.forma === 'PIX' && body.chave_pix ? `. Chave PIX: ${String(body.chave_pix).trim()}` : ''}.`;
    await sql`INSERT INTO compras_historico (ordem_id, acao, descricao, responsavel)
      VALUES (${id}, ${novoStatus}, ${descricao}, ${responsavel})`;
    return Response.json({ ok: true, status: novoStatus, total_pago: novoPago, saldo: Math.max(0, Number(ordem.total)-novoPago) });
  } catch (error) {
    console.error('Erro ao atualizar ordem de compra:', error);
    return Response.json({ error: 'Não foi possível registrar a atualização.' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await ensureTables();
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const submitted = String(body.senha || '');
    const expected = String(process.env.PORTAL_MODULE_PIN || '');
    const a = Buffer.from(submitted);
    const b = Buffer.from(expected);
    if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) {
      return Response.json({ error: 'Senha incorreta. A exclusão exige a senha de autorização.' }, { status: 403 });
    }
    const [ordem] = await sql`SELECT id FROM compras_ordens WHERE id=${id}`;
    if (!ordem) return Response.json({ error: 'Ordem não encontrada.' }, { status: 404 });
    await sql`DELETE FROM compras_pagamentos WHERE ordem_id=${id}`;
    await sql`DELETE FROM compras_historico WHERE ordem_id=${id}`;
    await sql`DELETE FROM compras_ordens WHERE id=${id}`;
    return Response.json({ ok: true, id: Number(id) });
  } catch (error) {
    console.error('Erro ao excluir ordem de compra:', error);
    return Response.json({ error: 'Não foi possível excluir a ordem de compra.' }, { status: 500 });
  }
}
