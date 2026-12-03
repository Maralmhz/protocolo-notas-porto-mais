import { neon } from '@neondatabase/serverless';
const sql = neon(process.env.DATABASE_URL);
const SEED_ROWS = [[null,"HIRINEIA COSTA DE SOUZA","CG 160","QUG2864",14326,"2025-08-30","14326","LANÇADO","2025-08-22",null,null,"Em acompanhamento"],[null,"FLAVIO GOMES VIANA","CB 300","SHJ4J18",23475,"2025-09-27","23475","LANÇADO","2025-08-22",null,null,"Em acompanhamento"],[null,"CAMILA RODRIGUES COSTA","FAZER 250","QNB2218",15799,"2025-09-18","15799","LANÇADO","2025-08-22","PENDENTE",null,"Negado"],[null,"JOSUE RODRIGO DE SOUZA PIO ROSA","CG 150","PXH7126",10943,"2025-10-27","10943","LANÇADO","2025-08-22","ACHOU A MOTO",null,"Veículo localizado"],[null,"SAMUEL RAMOS DA SILVA","PARATI","GQU4A04",22620,"2025-10-11","19940.8","LANÇADO","2025-08-22",null,null,"Em acompanhamento"],[null,"PAULO VICTOR ELIAS DA SILVA","CG 160","QPT6857",15256,"2025-11-07","15256","LANÇADO","2025-08-22",null,null,"Em acompanhamento"],[null,"RODRIGO CYPRIANO DA SILVA","PALIO","HMC7G03",21372,"2025-11-07","21372","LANÇADO","2025-08-22",null,null,"Em acompanhamento"],[null,"ELENI FERREIRA","FOX","JRI8B52",29406,"2025-12-01","29406","LANÇADO","2025-09-08","POSSUI 2 AUTUAÇÕES","FALTA PROCURAÇÃO","Em acompanhamento"],[null,"ANDREIA AUGUSTA SOUZA LIMA","CG 160","SHZ4B64",17138,"2025-12-05","VEICULO FINANCIADO","LANÇADO","2025-11-11","ACHOU CHASSI","FALTA BAIXA NO CHASSI","Em acompanhamento"],[null,"MANOEL VICTOR BARBOSA DA SILVA","CG 160","RUL5F72",16215,"2025-12-05","VEICULO FINANCIADO","LANÇADO","2025-11-11","COTA REDUZIDA",null,"Em acompanhamento"],[null,"FRANCISCO AMANCIO CARREIRO","UNO MILLE","HAE5E46",11595,"2025-12-10","CHASSI REMARCADO","LANÇADO","2025-11-11",null,null,"Em acompanhamento"],[null,"BRANDON SOUZA OLIVEIRA","PALIO FIRE","HDF3398",25769,"2026-02-01","25769","LANÇADO",null,"FOI LOCALIZADO/CLONADO (CHASSI REMARCADO)","FEITO ACORDO","Veículo localizado"],[null,"RUY RODRIGUES DE OLIVEIRA","GOL","HIK2972",24000,"2026-01-01","VEICULO LEILÃO","LANÇADO","2025-11-11","POSSUI 3 MULTAS",null,"Em acompanhamento"],[null,"RENATO NOVAES PONCIANO","XRE 300","QUF2J39",25169,"2026-01-27","quitada","LANÇADO","2025-11-11",null,null,"Em acompanhamento"],[null,"JULIANA KRISH SANTO OLIVEIRA","I30","HNX5806",44722,"2026-01-23","VEICULO DE LEILÃO","LANÇADO",null,"FOI LOCALIZADO",null,"Veículo localizado"],[null,"ROMERITO DA SILVA DUTRA","CB300","PVW4960",14999,"2026-03-06",null,"LANÇADO",null,null,null,"Em acompanhamento"],[null,"THALES VINICIUS DA SILVA PRAZERES","XRE 300","OOY3D72",16294,"2026-03-22","VEICULO POSSUI MULTA","LANÇADO",null,null,null,"Em acompanhamento"],[null,"ALBERT WANDERSON DA SILVA","FORD KA","PVB9B98",38653,"2026-03-08","VEICULO POSSUI AUTUAÇÕES","LANÇADO",null,null,null,"Veículo localizado"],[null,"ORLANDO JOSE DA SILVA","PRISMA","EIN6G20",26024,"2026-02-19","26024.24","LANÇADO",null,null,null,"Em acompanhamento"],[null,"ALEXIS AGUIAR","CG 160","TCI3H94",19784,"2026-04-13","VEICULO FINANCIADO","LANÇADO",null,null,null,"Em acompanhamento"],[null,"MARCEL DONATO PIERROTTI","NOVO GOL","GIZ7B79",41372,"2026-05-26","-","LANÇADO","2026-03-19",null,null,"Em acompanhamento"],[null,"MAGDA ANA MOREIRA LOPES","FORD KA","FOH6H43",39351,"2026-05-26","-",null,null,null,null,"Veículo localizado"],[null,"EDNILSON LUCIANO DE SOUZA","JAC J3","HBD5592",19555,"2026-05-27","-","LANÇADO","2026-03-19",null,null,"Em acompanhamento"],[null,"IGO SOUSA SILVA","PALIO FIRE","HKO4G78",25626,"2026-05-27","-","LANÇADO","2026-03-19",null,null,"Veículo localizado"],[null,"ROBERTO NEI LOURENÇO","CG 160","SHS-9G87",16863,"2026-07-23","-","LANÇADO","2026-04-23",null,null,"Em acompanhamento"],[null,"RENATA PADRÃO FRANCA","FOX","HNW-7J01",29647,"2026-07-14","-","LANÇADO","2026-04-23",null,null,"Em acompanhamento"],[null,"LOIZ GUIMARÃES GONÇALVES","VW/8150","DMD-7120",123513,"2026-07-17","-","LANÇADO","2026-04-23","NEGADO",null,"Negado"],[null,"LUCAS LUCIANO DE SOUZA","BRAVO","HFK-3F09",30501,"2026-07-20",null,"LANÇADO","2026-05-18",null,null,"Em acompanhamento"],[null,"MARIA HELENA NERY SILVA","GOL","HAK-5249",12598,"2026-10-13",null,"LANÇADO","2026-07-14","achou veiculo/ mas associado será indenizado",null,"Veículo localizado"],[null,"IVANDO RODRIGUES DE PAULA","UNO MILLE","ELC-4A38",26792,"2026-09-26",null,"LANÇADO","2026-07-14",null,null,"Em acompanhamento"],["2026-08-10","PAULO VITOR TEODORO","ETIOS","PYH2G10",62574,"2026-11-10",null,"LANÇADO","2026-09-22","veiculo encontrado",null,"Veículo localizado"],["2026-08-10","LUIZ FILIP VIEIRA DOS SANTOS CORREIA","SIENA","EQW7602",29139,"2026-11-10",null,"LANÇADO","2026-09-22",null,null,"Em acompanhamento"],["2026-08-10","FERNANDO MAGNO OTONI","KWID","PCE-9A77",37089,"2026-11-10",null,"LANÇADO","2026-09-22",null,null,"Em acompanhamento"],["2026-09-11","EDSON MARQUES DE PAULA","CERATO","JIF-1J53",39052,"2026-12-11",null,"LANÇADO","2026-09-22",null,null,"Em acompanhamento"],["2026-10-07","ADEMAR DIAS PEREIRA","FAZER 25","RMX2A06",18649,null,null,null,null,"veiculo encontrado",null,"Veículo localizado"],["2026-10-09","LUIS ANTONIO DA ANUNCIAÇÃO","PALIO WEEKEND","QMV1F41",48589,"2026-12-25","48589","LANÇADO","2026-10-29","FR BRASIL",null,"Em acompanhamento"],["2026-10-27","JOSE GONTIJO DE SOUZA MARRA","HILUX","QQD3D32",197803,"2026-01-22","197803","LANÇADO","2026-10-29",null,null,"Em acompanhamento"],["2026-10-27","KARINE PEREIRA ALVES","UNO","GMP0849",4605,"2026-01-23","4605","LANÇADO","2026-10-29",null,null,"Em acompanhamento"],["2026-11-03","JESSICA DA CONCEIÇÃO RODRIGUES SILVA","CG FAN","SYL6C32",17650,"2026-01-29","17650","LANÇADO","2026-11-10",null,null,"Em acompanhamento"]];

async function ensureTables() {
  await sql`CREATE TABLE IF NOT EXISTS roubos_furtos (
    id BIGSERIAL PRIMARY KEY,
    data_lancamento DATE,
    associado TEXT NOT NULL,
    veiculo TEXT,
    placa TEXT,
    valor NUMERIC(12,2),
    data_indenizacao DATE,
    financiamento TEXT,
    valor_a_pagar TEXT,
    observacoes TEXT,
    provisao_status TEXT,
    financeiro_lancado_em DATE,
    status_detalhe TEXT,
    observacao_complementar TEXT,
    status TEXT NOT NULL DEFAULT 'Em acompanhamento',
    acordo_realizado BOOLEAN NOT NULL DEFAULT FALSE,
    acordo_em DATE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    origem_planilha_linha INTEGER
  )`;
  await sql`CREATE TABLE IF NOT EXISTS roubos_furtos_historico (
    id BIGSERIAL PRIMARY KEY,
    processo_id BIGINT NOT NULL REFERENCES roubos_furtos(id) ON DELETE CASCADE,
    acao TEXT NOT NULL,
    descricao TEXT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS idx_roubos_furtos_placa ON roubos_furtos (placa)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_roubos_furtos_data_indenizacao ON roubos_furtos (data_indenizacao)`;
  const [count] = await sql`SELECT COUNT(*)::int AS total FROM roubos_furtos`;
  if (count.total === 0) {
    const payload = SEED_ROWS.map((r, i) => ({
      data_lancamento:r[0], associado:r[1], veiculo:r[2], placa:r[3], valor:r[4],
      data_indenizacao:r[5], valor_a_pagar:r[6], provisao_status:r[7],
      financeiro_lancado_em:r[8], status_detalhe:r[9], observacao_complementar:r[10],
      status:r[11], acordo_realizado:Boolean(r[10] && String(r[10]).toUpperCase().includes('FEITO ACORDO')), origem_planilha_linha:i+3
    }));
    await sql`INSERT INTO roubos_furtos
      (data_lancamento, associado, veiculo, placa, valor, data_indenizacao, valor_a_pagar,
       provisao_status, financeiro_lancado_em, status_detalhe, observacao_complementar, status, acordo_realizado, origem_planilha_linha)
      SELECT x.data_lancamento::date, x.associado, x.veiculo, x.placa, x.valor::numeric,
       x.data_indenizacao::date, x.valor_a_pagar, x.provisao_status, x.financeiro_lancado_em::date,
       x.status_detalhe, x.observacao_complementar, x.status, x.acordo_realizado::boolean, x.origem_planilha_linha::int
      FROM jsonb_to_recordset(${JSON.stringify(payload)}::jsonb) AS x(
        data_lancamento text, associado text, veiculo text, placa text, valor text,
        data_indenizacao text, valor_a_pagar text, provisao_status text,
        financeiro_lancado_em text, status_detalhe text, observacao_complementar text,
        status text, acordo_realizado text, origem_planilha_linha text
      )`;
  }

  // Corrige processos antigos cuja situação ficou como "Em acompanhamento",
  // mas cujo campo de detalhe já registra localização ou negativa.
  await sql`UPDATE roubos_furtos
    SET status = CASE
      WHEN status_detalhe ILIKE '%NEGAD%' OR observacao_complementar ILIKE '%NEGAD%' THEN 'Negado'
      WHEN status_detalhe ILIKE '%ACHOU%' OR status_detalhe ILIKE '%LOCALIZ%'
        OR status_detalhe ILIKE '%ENCONTR%' OR status_detalhe ILIKE '%RECUPER%'
        OR observacao_complementar ILIKE '%ACHOU%' OR observacao_complementar ILIKE '%LOCALIZ%'
        OR observacao_complementar ILIKE '%ENCONTR%' OR observacao_complementar ILIKE '%RECUPER%'
        THEN 'Achou veículo'
      ELSE status
    END,
    atualizado_em = NOW()
    WHERE status = 'Em acompanhamento'
      AND (
        status_detalhe ILIKE '%NEGAD%' OR observacao_complementar ILIKE '%NEGAD%'
        OR status_detalhe ILIKE '%ACHOU%' OR status_detalhe ILIKE '%LOCALIZ%'
        OR status_detalhe ILIKE '%ENCONTR%' OR status_detalhe ILIKE '%RECUPER%'
        OR observacao_complementar ILIKE '%ACHOU%' OR observacao_complementar ILIKE '%LOCALIZ%'
        OR observacao_complementar ILIKE '%ENCONTR%' OR observacao_complementar ILIKE '%RECUPER%'
      )`;
}

export async function GET(req) {
  try {
    await ensureTables();
    const { searchParams } = new URL(req.url);
    const historicoId = searchParams.get('historico_id');
    if (historicoId) {
      const rows = await sql`SELECT * FROM roubos_furtos_historico WHERE processo_id = ${historicoId} ORDER BY criado_em DESC`;
      return Response.json(rows);
    }
    const rows = await sql`SELECT * FROM roubos_furtos ORDER BY origem_planilha_linha ASC NULLS LAST, criado_em DESC`;
    return Response.json(rows, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Erro ao carregar roubos e furtos:', error);
    return Response.json({ error: 'Não foi possível carregar os processos de roubo e furto.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureTables();
    const b = await req.json();
    if (!String(b.associado || '').trim()) return Response.json({ error: 'Informe o associado.' }, { status: 400 });
    const [row] = await sql`INSERT INTO roubos_furtos
      (data_lancamento, associado, veiculo, placa, valor, data_indenizacao, financiamento, valor_a_pagar,
       observacoes, provisao_status, financeiro_lancado_em, status_detalhe, observacao_complementar, status, acordo_realizado, acordo_em)
      VALUES (${b.data_lancamento || null}, ${String(b.associado).trim()}, ${b.veiculo || null}, ${b.placa || null},
       ${b.valor || null}, ${b.data_indenizacao || null}, ${b.financiamento || null}, ${b.valor_a_pagar || null},
       ${b.observacoes || null}, ${b.provisao_status || null}, ${b.financeiro_lancado_em || null},
       ${b.status_detalhe || null}, ${b.observacao_complementar || null}, ${b.status || 'Em acompanhamento'},
       ${Boolean(b.acordo_realizado)}, ${b.acordo_em || null}) RETURNING *`;
    await sql`INSERT INTO roubos_furtos_historico (processo_id, acao, descricao)
      VALUES (${row.id}, 'Cadastro criado', 'Processo incluído no controle de roubo e furto.')`;
    return Response.json(row, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar processo:', error);
    return Response.json({ error: 'Não foi possível cadastrar o processo.' }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await ensureTables();
    const b = await req.json();
    if (!b.id || !String(b.associado || '').trim()) return Response.json({ error: 'Dados obrigatórios ausentes.' }, { status: 400 });
    const [anterior] = await sql`SELECT * FROM roubos_furtos WHERE id = ${b.id}`;
    if (!anterior) return Response.json({ error: 'Processo não encontrado.' }, { status: 404 });
    const [row] = await sql`UPDATE roubos_furtos SET
      data_lancamento=${b.data_lancamento || null}, associado=${String(b.associado).trim()}, veiculo=${b.veiculo || null},
      placa=${b.placa || null}, valor=${b.valor || null}, data_indenizacao=${b.data_indenizacao || null},
      financiamento=${b.financiamento || null}, valor_a_pagar=${b.valor_a_pagar || null}, observacoes=${b.observacoes || null},
      provisao_status=${b.provisao_status || null}, financeiro_lancado_em=${b.financeiro_lancado_em || null},
      status_detalhe=${b.status_detalhe || null}, observacao_complementar=${b.observacao_complementar || null},
      status=${b.status || 'Em acompanhamento'}, acordo_realizado=${Boolean(b.acordo_realizado)},
      acordo_em=${b.acordo_em || null}, atualizado_em=NOW()
      WHERE id=${b.id} RETURNING *`;
    const changes = [];
    if (anterior.status !== row.status) changes.push('Situação: ' + anterior.status + ' → ' + row.status);
    if (String(anterior.data_indenizacao || '') !== String(row.data_indenizacao || '')) changes.push('Data de indenização alterada');
    if (Boolean(anterior.acordo_realizado) !== Boolean(row.acordo_realizado)) changes.push(row.acordo_realizado ? 'Acordo marcado como realizado' : 'Acordo desmarcado');
    changes.push('Cadastro atualizado');
    await sql`INSERT INTO roubos_furtos_historico (processo_id, acao, descricao)
      VALUES (${row.id}, 'Atualização', ${changes.join('; ')})`;
    return Response.json(row);
  } catch (error) {
    console.error('Erro ao atualizar processo:', error);
    return Response.json({ error: 'Não foi possível atualizar o processo.' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await ensureTables();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return Response.json({ error: 'Informe o processo.' }, { status: 400 });
    await sql`DELETE FROM roubos_furtos WHERE id = ${id}`;
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Erro ao excluir processo:', error);
    return Response.json({ error: 'Não foi possível excluir o processo.' }, { status: 500 });
  }
}
