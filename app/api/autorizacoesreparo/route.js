import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);

async function prepararBanco() {
  await sql`CREATE TABLE IF NOT EXISTS autorizacoes_reparo (
    id BIGSERIAL PRIMARY KEY,
    dados JSONB NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS oficinas_reparo (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL UNIQUE,
    contato TEXT,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;
}

export async function GET() {
  try {
    await prepararBanco();
    const autorizacoes = await sql`SELECT id, dados, criado_em FROM autorizacoes_reparo ORDER BY criado_em DESC`;
    const oficinas = await sql`SELECT id, nome, contato FROM oficinas_reparo ORDER BY nome ASC`;
    return Response.json({ autorizacoes, oficinas });
  } catch (error) {
    console.error('Erro ao consultar autorizações:', error);
    return Response.json({ error: 'Não foi possível consultar o histórico.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await prepararBanco();
    const dados = await req.json();
    if (!dados || typeof dados !== 'object' || !dados.oficina) {
      return Response.json({ error: 'Informe a oficina antes de salvar.' }, { status: 400 });
    }
    await sql`INSERT INTO oficinas_reparo (nome, contato)
      VALUES (${dados.oficina.trim()}, ${dados.contato || null})
      ON CONFLICT (nome) DO UPDATE SET contato = COALESCE(NULLIF(EXCLUDED.contato, ''), oficinas_reparo.contato)`;
    const [autorizacao] = await sql`INSERT INTO autorizacoes_reparo (dados) VALUES (${JSON.stringify(dados)}::jsonb) RETURNING id, dados, criado_em`;
    return Response.json(autorizacao, { status: 201 });
  } catch (error) {
    console.error('Erro ao salvar autorização:', error);
    return Response.json({ error: 'Não foi possível salvar a autorização.' }, { status: 500 });
  }
}
