import { neon } from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';

const sql = neon(process.env.DATABASE_URL);

async function consultar(nome, consulta) {
  try {
    const [row] = await consulta;
    return { status: 'ok', ...row };
  } catch (error) {
    console.error('Dashboard: falha ao consultar ' + nome, error);
    return { status: 'indisponivel' };
  }
}

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return Response.json({ error: 'Banco de dados não configurado.' }, { status: 503 });
  }

  const [notas, financeiro, compras, salvados] = await Promise.all([
    consultar('notas', sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE COALESCE(status, 'Pendente') <> 'Assinado')::int AS pendentes FROM notas_fiscais`),
    consultar('financeiro', sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE COALESCE(status, 'pendente') <> 'pago')::int AS pendentes, COALESCE(SUM(CASE WHEN COALESCE(status, 'pendente') <> 'pago' THEN valor ELSE 0 END), 0)::float AS total_aberto FROM financeiro_lancamentos`),
    consultar('compras', sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE COALESCE(status, 'Aguardando pagamento') NOT IN ('Pago', 'Cancelada'))::int AS abertas FROM compras_ordens`),
    consultar('salvados', sql`SELECT COUNT(*)::int AS total, COALESCE(SUM(valor_indenizacao), 0)::float AS total_indenizado, COALESCE(SUM(valor_venda), 0)::float AS total_vendido, COALESCE(SUM(despesas), 0)::float AS despesas FROM salvados`),
  ]);

  return Response.json({
    atualizado_em: new Date().toISOString(),
    eventos: { status: 'integracao_externa', total: null },
    notas,
    financeiro,
    compras,
    salvados,
  }, { headers: { 'Cache-Control': 'no-store' } });
}
