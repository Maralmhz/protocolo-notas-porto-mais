import { neon } from '@neondatabase/serverless';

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

export async function GET() {
  try {
    await ensureTables();
    const rows = await sql`
      SELECT o.*, COALESCE(SUM(p.valor), 0)::numeric(12,2) AS total_pago,
      GREATEST(o.total - COALESCE(SUM(p.valor), 0), 0)::numeric(12,2) AS saldo
      FROM compras_ordens o LEFT JOIN compras_pagamentos p ON p.ordem_id = o.id
      GROUP BY o.id ORDER BY o.criado_em DESC
    `;
    return Response.json(rows);
  } catch (error) {
    console.error('Erro ao listar ordens de compra:', error);
    return Response.json({ error: 'Não foi possível carregar as ordens de compra.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureTables();
    const body = await req.json();
    const comprador = String(body.comprador || '').trim();
    const fornecedor = String(body.fornecedor || '').trim();
    const itens = Array.isArray(body.itens) ? body.itens : [];
    const total = Number(body.total);
    const frete = Number(body.frete || 0);
    if (!comprador || !fornecedor || !itens.length || !Number.isFinite(total) || total <= 0 || !Number.isFinite(frete) || frete < 0) {
      return Response.json({ error: 'Preencha comprador, fornecedor e ao menos um item válido.' }, { status: 400 });
    }
    const [ordem] = await sql`
      INSERT INTO compras_ordens (data_ordem, comprador, placa, fornecedor, itens, frete, total, observacao, forma_pagamento, chave_pix)
      VALUES (${body.data_ordem || new Date().toISOString().slice(0,10)}, ${comprador},
        ${String(body.placa || '').trim()}, ${fornecedor}, ${JSON.stringify(itens)},
        ${frete}, ${total}, ${String(body.observacao || '').trim()}, ${String(body.forma_pagamento || '').trim()}, ${String(body.forma_pagamento || '') === 'PIX' ? String(body.chave_pix || '').trim() : ''}) RETURNING *
    `;
    await sql`INSERT INTO compras_historico (ordem_id, acao, descricao, responsavel)
      VALUES (${ordem.id}, 'Ordem criada', 'Ordem de compra emitida e aguardando pagamento.', ${comprador})`;
    return Response.json(ordem, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar ordem de compra:', error);
    return Response.json({ error: 'Não foi possível salvar a ordem de compra.' }, { status: 500 });
  }
}
