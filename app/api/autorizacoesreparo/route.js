import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);

async function prepararBanco() {
  await sql`CREATE TABLE IF NOT EXISTS autorizacoes_reparo (
    id BIGSERIAL PRIMARY KEY,
    dados JSONB NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ,
    historico_alteracoes JSONB NOT NULL DEFAULT '[]'::jsonb
  )`;
  await sql`ALTER TABLE autorizacoes_reparo ADD COLUMN IF NOT EXISTS atualizado_em TIMESTAMPTZ`;
  await sql`ALTER TABLE autorizacoes_reparo ADD COLUMN IF NOT EXISTS historico_alteracoes JSONB NOT NULL DEFAULT '[]'::jsonb`;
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
    const autorizacoes = await sql`SELECT id, dados, criado_em, atualizado_em, historico_alteracoes FROM autorizacoes_reparo ORDER BY criado_em DESC`;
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

export async function PATCH(req) {
  try {
    await prepararBanco();
    const { id, dados } = await req.json();
    if (!id || !dados || typeof dados !== 'object' || !dados.oficina) {
      return Response.json({ error: 'Dados incompletos para atualizar.' }, { status: 400 });
    }
    await sql`INSERT INTO oficinas_reparo (nome, contato)
      VALUES (${dados.oficina.trim()}, ${dados.contato || null})
      ON CONFLICT (nome) DO UPDATE SET contato = COALESCE(NULLIF(EXCLUDED.contato, ''), oficinas_reparo.contato)`;
    const [atualizada] = await sql`
      UPDATE autorizacoes_reparo
      SET historico_alteracoes = historico_alteracoes || jsonb_build_array(
        jsonb_build_object('dados_anteriores', dados, 'alterado_em', now())
      ),
      dados = ${JSON.stringify(dados)}::jsonb,
      atualizado_em = now()
      WHERE id = ${id}
      RETURNING id, dados, criado_em, atualizado_em, historico_alteracoes
    `;
    if (!atualizada) return Response.json({ error: 'Autorização não encontrada.' }, { status: 404 });
    return Response.json(atualizada);
  } catch (error) {
    console.error('Erro ao atualizar autorização:', error);
    return Response.json({ error: 'Não foi possível atualizar a autorização.' }, { status: 500 });
  }
}


export async function DELETE(req) {
  try {
    await prepararBanco();
    const { id } = await req.json();
    if (!id) return Response.json({ error: 'Informe a autorização que deseja apagar.' }, { status: 400 });
    const [excluida] = await sql`DELETE FROM autorizacoes_reparo WHERE id = ${id} RETURNING id`;
    if (!excluida) return Response.json({ error: 'Autorização não encontrada.' }, { status: 404 });
    return Response.json({ success: true, id: excluida.id });
  } catch (error) {
    console.error('Erro ao apagar autorização:', error);
    return Response.json({ error: 'Não foi possível apagar a autorização.' }, { status: 500 });
  }
}
