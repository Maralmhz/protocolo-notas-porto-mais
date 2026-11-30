'use client';
import { useEffect, useMemo, useState } from 'react';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

const vazio = {
  data_lancamento:'', associado:'', veiculo:'', placa:'', valor:'', data_indenizacao:'',
  financiamento:'', valor_a_pagar:'', observacoes:'', provisao_status:'',
  financeiro_lancado_em:'', status_detalhe:'', observacao_complementar:'',
  status:'Em acompanhamento', acordo_realizado:false, acordo_em:''
};
const situacoes = ['Em acompanhamento','Veículo localizado','Negado','Acordo realizado'];
const statusNormalizado = status => String(status || '').trim();
const textoChave = value => String(value || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toUpperCase();
const situacaoEfetiva = row => {
  const atual = statusNormalizado(row.status);
  if (['Negado','Achou veículo','Veículo localizado','Acordo realizado','Evento finalizado','Encerrado'].includes(atual)) return atual;
  const detalhe = textoChave([row.status_detalhe,row.observacao_complementar].join(' '));
  if (detalhe.includes('NEGAD')) return 'Negado';
  if (/(ACHOU|LOCALIZ|ENCONTR|RECUPER)/.test(detalhe)) return 'Achou veículo';
  return atual;
};
const statusAchou = status => ['Achou veículo','Veículo localizado'].includes(statusNormalizado(status));
const statusNegado = status => statusNormalizado(status) === 'Negado';
const statusFinalizado = row => Boolean(row.acordo_realizado) || ['Acordo realizado','Evento finalizado','Encerrado'].includes(situacaoEfetiva(row)) || statusAchou(situacaoEfetiva(row)) || statusNegado(situacaoEfetiva(row));

function isoDate(value) {
  if (!value) return '';
  return String(value).slice(0,10);
}
function fmtDate(value) {
  const s = isoDate(value);
  if (!s) return '—';
  const [y,m,d] = s.split('-');
  return d + '/' + m + '/' + y;
}
function dateUTC(value) {
  if (!value) return null;
  const [y,m,d] = isoDate(value).split('-').map(Number);
  return Date.UTC(y,m-1,d);
}
function addDays(value, days) {
  const ms = dateUTC(value);
  return ms === null ? null : new Date(ms + days*86400000).toISOString().slice(0,10);
}
function prazoInfo(row) {
  if (!row.data_indenizacao) return { tipo:'sem_data', texto:'Data pendente', restante:null, alertaEm:null, limite:null };
  const hoje = new Date();
  const hojeUTC = Date.UTC(hoje.getFullYear(),hoje.getMonth(),hoje.getDate());
  const restante = Math.ceil((dateUTC(row.data_indenizacao) - hojeUTC)/86400000);
  const alertaEm = addDays(row.data_indenizacao,-30);
  const limite = isoDate(row.data_indenizacao);
  if (statusFinalizado(row)) {
    const situacao = situacaoEfetiva(row);
    const texto = row.acordo_realizado || situacao === 'Acordo realizado'
      ? 'Acordo realizado'
      : statusNegado(situacao)
        ? 'Finalizado · negado'
        : statusAchou(situacao)
          ? 'Veículo localizado · finalizado'
           : 'Evento finalizado';
    return { tipo:'concluido', texto, restante, alertaEm, limite };
  }
  if (restante < 0) return { tipo:'vencido', texto:'Prazo de 90 dias vencido', restante, alertaEm, limite };
  if (restante <= 30) return { tipo:'alerta', texto:restante === 0 ? 'Prazo final hoje' : 'Preparar acordo · ' + restante + ' dias', restante, alertaEm, limite };
  return { tipo:'regular', texto:'Dentro do prazo · ' + restante + ' dias', restante, alertaEm, limite };
}
function moeda(v) {
  if (v === null || v === undefined || v === '') return '—';
  return Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
}
function Btn({children,onClick,kind='secondary',type='button'}) {
  return <button type={type} onClick={onClick} className={'rf-btn '+kind}>{children}</button>;
}

export default function RouboFurtoPage() {
  const [lista,setLista] = useState([]);
  const [form,setForm] = useState(vazio);
  const [editId,setEditId] = useState(null);
  const [busca,setBusca] = useState('');
  const [filtroStatus,setFiltroStatus] = useState('Todos');
  const [filtroPrazo,setFiltroPrazo] = useState('Todos');
  const [carregando,setCarregando] = useState(true);
  const [salvando,setSalvando] = useState(false);
  const [erro,setErro] = useState('');
  const [historico,setHistorico] = useState(null);
  const [historicoLoading,setHistoricoLoading] = useState(false);
  const [mostrarForm,setMostrarForm] = useState(false);
  const [,setRelogio] = useState(0);
  useEffect(()=>{ const timer=setInterval(()=>setRelogio(v=>v+1),60000); return ()=>clearInterval(timer); },[]);

  useEffect(()=>{ carregar(); },[]);
  async function carregar() {
    setCarregando(true);
    try {
      const res = await fetch('/api/roubofurto',{cache:'no-store'});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Falha ao carregar.');
      setLista(Array.isArray(data) ? data : []);
      setErro('');
    } catch(e) { setErro(e.message || 'Não foi possível carregar os processos.'); }
    finally { setCarregando(false); }
  }
  function campo(nome,valor) { setForm(f=>({...f,[nome]:valor})); }
  function novo() { setEditId(null); setForm(vazio); setMostrarForm(true); window.scrollTo({top:0,behavior:'smooth'}); }
  function editar(row) {
    setEditId(row.id);
    const next={...vazio};
    Object.keys(vazio).forEach(k=>{
      if (k === 'data_lancamento' || k === 'data_indenizacao' || k === 'financeiro_lancado_em' || k === 'acordo_em') next[k]=isoDate(row[k]);
      else next[k]=k==='status' && statusAchou(row[k]) ? 'Veículo localizado' : (row[k] ?? vazio[k]);
    });
    setForm(next); setMostrarForm(true); window.scrollTo({top:0,behavior:'smooth'});
  }
  function cancelar() { setEditId(null); setForm(vazio); setMostrarForm(false); }
  async function salvar(e) {
    e.preventDefault(); setSalvando(true); setErro('');
    try {
      const res=await fetch('/api/roubofurto',{method:editId?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,id:editId})});
      const data=await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível salvar.');
      cancelar(); await carregar();
    } catch(e) { setErro(e.message || 'Erro ao salvar.'); }
    finally { setSalvando(false); }
  }
  async function marcarSituacao(row, status) {
    const rotulo = status === 'Negado' ? 'NEGADO' : 'VEÍCULO LOCALIZADO';
    if (!window.confirm('Confirmar que o processo de '+row.associado+' será marcado como '+rotulo+'?')) return;
    setSalvando(true); setErro('');
    try {
      const res = await fetch('/api/roubofurto',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...row,id:row.id,status,acordo_realizado:false,acordo_em:''})});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível atualizar a situação.');
      await carregar();
    } catch(e) { setErro(e.message || 'Erro ao atualizar a situação.'); }
    finally { setSalvando(false); }
  }
  async function marcarAcordo(row) {
    if (!window.confirm('Confirmar que o acordo de '+row.associado+' foi realizado?')) return;
    setSalvando(true); setErro('');
    try {
      const hoje = new Date();
      const dataHoje = [hoje.getFullYear(),String(hoje.getMonth()+1).padStart(2,'0'),String(hoje.getDate()).padStart(2,'0')].join('-');
      const res = await fetch('/api/roubofurto',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...row,id:row.id,acordo_realizado:true,status:'Acordo realizado',acordo_em:row.acordo_em || dataHoje})});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Não foi possível marcar o acordo.');
      await carregar();
    } catch(e) { setErro(e.message || 'Erro ao marcar acordo.'); }
    finally { setSalvando(false); }
  }
  async function excluir(row) {
    if (!window.confirm('Excluir definitivamente o processo de '+row.associado+'?')) return;
    const res=await fetch('/api/roubofurto?id='+row.id,{method:'DELETE'});
    if (!res.ok) { setErro('Não foi possível excluir o processo.'); return; }
    await carregar();
  }
  async function verHistorico(row) {
    setHistoricoLoading(true); setHistorico({row,items:[]});
    try {
      const res=await fetch('/api/roubofurto?historico_id='+row.id,{cache:'no-store'});
      const data=await res.json();
      setHistorico({row,items:Array.isArray(data)?data:[]});
    } catch(e) { setHistorico({row,items:[]}); }
    finally { setHistoricoLoading(false); }
  }

  const ativos=lista.filter(r=>!statusFinalizado(r));
  const alertas=ativos.filter(r=>prazoInfo(r).tipo==='alerta').length;
  const vencidos=ativos.filter(r=>prazoInfo(r).tipo==='vencido').length;
  const processosComAlerta=ativos.sort((a,b)=>{ const pa=prazoInfo(a), pb=prazoInfo(b); const prioridade={vencido:0,alerta:1,regular:2,sem_data:3}; return (prioridade[pa.tipo]??4)-(prioridade[pb.tipo]??4) || (dateUTC(a.data_indenizacao)??Infinity)-(dateUTC(b.data_indenizacao)??Infinity); });
  const encontrados=lista.filter(r=>statusAchou(situacaoEfetiva(r))).length;
  const negados=lista.filter(r=>statusNegado(situacaoEfetiva(r))).length;

  const filtrados=useMemo(()=>lista.filter(r=>{
    const q=busca.trim().toLowerCase();
    const matchBusca=!q || [r.associado,r.placa,r.veiculo,r.status_detalhe,r.observacao_complementar].some(v=>String(v||'').toLowerCase().includes(q));
    const situacao = situacaoEfetiva(r);
    const matchStatus=filtroStatus==='Todos'||(filtroStatus==='Achou veículo' ? statusAchou(situacao) : filtroStatus==='Negado' ? statusNegado(situacao) : situacao===filtroStatus);
    const prazo=prazoInfo(r).tipo;
    const matchPrazo=filtroPrazo==='Todos'||(filtroPrazo==='Alerta de acordo'&&prazo==='alerta')||(filtroPrazo==='Prazo vencido'&&prazo==='vencido')||(filtroPrazo==='Sem data'&&prazo==='sem_data')||(filtroPrazo==='Dentro do prazo'&&prazo==='regular')||(filtroPrazo==='Acordo/encerrados'&&prazo==='concluido');
    return matchBusca&&matchStatus&&matchPrazo;
  }),[lista,busca,filtroStatus,filtroPrazo]);

  const input=(label,name,type='text',placeholder='')=><label className="rf-field">{label}<input type={type} value={form[name] ?? ''} placeholder={placeholder} onChange={e=>campo(name,e.target.value)}/></label>;

  return <AuthGate><div><MenuPrincipal/><main className="rf-page">
    <div className="rf-head">
      <div><div className="rf-eyebrow">CONTROLE OPERACIONAL</div><h1>Roubo e furto</h1><p>Ocorrências, localização de veículos e controle do prazo para acordo.</p></div>
      <Btn kind="primary" onClick={novo}>+ Novo processo</Btn>
    </div>

    <section className="rf-rule">
      <div className="rf-rule-icon">!</div>
      <div><strong>Regra automática de prazo</strong><span>A equipe deve entrar em contato até 30 dias antes da data de indenização. O alerta permanece ativo até essa data.</span></div>
    </section>

    {erro && <div className="rf-error">{erro}</div>}

    {processosComAlerta.length>0 && <section className="rf-alert-center">
      <div className="rf-alert-center-head"><div><strong>Pendências</strong><span>Somente processos em andamento ou com prazo vencido. Localizados, negados e acordos ficam fora desta lista.</span></div><b>{processosComAlerta.length} pendência(s)</b></div>
      <div className="rf-alert-list">{processosComAlerta.map(r=>{const p=prazoInfo(r);return <div key={r.id} className={'rf-alert-item '+(p.tipo==='vencido'?'overdue':'upcoming')}><div><strong>{r.associado}</strong><small>{r.veiculo||'Veículo não informado'} · {r.placa||'Sem placa'}</small></div><div className="rf-alert-date"><b>{p.tipo==='vencido'?'PRAZO VENCIDO':p.tipo==='alerta'?'PREPARAR ACORDO':'EM ANDAMENTO'}</b><span>Data de indenização: {fmtDate(r.data_indenizacao)}</span><small>{p.tipo==='vencido'?Math.abs(p.restante)+' dia(s) de atraso':p.tipo==='alerta'?'Faltam '+p.restante+' dia(s) · alerta desde '+fmtDate(p.alertaEm):p.tipo==='regular'?'Faltam '+p.restante+' dia(s) para a data de indenização':'Data de indenização não informada'}</small></div></div>})}</div>
    </section>}

    <section className="rf-kpis">
      <div><span>Total de processos</span><b>{lista.length}</b></div>
      <div className={alertas?'rf-kpi-alert':''}><span>Preparar acordo</span><b>{alertas}</b><small>Dentro dos últimos 30 dias do prazo</small></div>
      <div className={vencidos?'rf-kpi-danger':''}><span>Prazo vencido</span><b>{vencidos}</b><small>Data-limite já ultrapassada</small></div>
      <div><span>Veículos localizados</span><b>{encontrados}</b></div>
      <div><span>Negados</span><b>{negados}</b></div>
    </section>

    {mostrarForm && <section className="rf-form-card">
      <div className="rf-form-title"><div><h2>{editId?'Editar processo':'Cadastrar ocorrência'}</h2><p>Preencha os dados e mantenha a situação atualizada.</p></div><button className="rf-close" onClick={cancelar}>×</button></div>
      <form onSubmit={salvar}>
        <div className="rf-form-grid">
          {input('Associado / terceiro *','associado','text','Nome completo')}
          {input('Veículo','veiculo','text','Modelo')}
          {input('Placa','placa','text','ABC1D23')}
          {input('Valor indenizado','valor','number','0,00')}
          {input('Data de lançamento','data_lancamento','date')}
          {input('Data de indenização *','data_indenizacao','date')}
          {input('Financiamento','financiamento')}
          {input('Valor a ser pago / observação financeira','valor_a_pagar')}
          {input('Provisão','provisao_status')}
          {input('Lançado no financeiro em','financeiro_lancado_em','date')}
          <label className="rf-field">Situação<select value={form.status} onChange={e=>campo('status',e.target.value)}>{situacoes.map(s=><option key={s}>{s}</option>)}</select></label>
          {input('Detalhe da situação','status_detalhe')}
          {input('Data do acordo','acordo_em','date')}
          <label className="rf-check"><input type="checkbox" checked={Boolean(form.acordo_realizado)} onChange={e=>campo('acordo_realizado',e.target.checked)}/> Acordo realizado</label>
          <label className="rf-field rf-wide">Observações<textarea rows="2" value={form.observacoes || ''} onChange={e=>campo('observacoes',e.target.value)}/></label>
          <label className="rf-field rf-wide">Pendências / observações complementares<textarea rows="2" value={form.observacao_complementar || ''} onChange={e=>campo('observacao_complementar',e.target.value)}/></label>
        </div>
        <div className="rf-form-actions"><Btn type="submit" kind="primary">{salvando?'Salvando...':editId?'Salvar alterações':'Cadastrar processo'}</Btn><Btn onClick={cancelar}>Cancelar</Btn></div>
      </form>
    </section>}

    <section className="rf-list-card">
      <div className="rf-list-head"><div><h2>Processos cadastrados</h2><p>{filtrados.length} resultado(s)</p></div><Btn onClick={carregar}>Atualizar</Btn></div>
      <div className="rf-filters">
        <input aria-label="Buscar" placeholder="Buscar associado, placa, veículo ou observação..." value={busca} onChange={e=>setBusca(e.target.value)}/>
        <select aria-label="Filtrar situação" value={filtroStatus} onChange={e=>setFiltroStatus(e.target.value)}><option>Todos</option>{situacoes.map(s=><option key={s}>{s}</option>)}</select>
        <select aria-label="Filtrar prazo" value={filtroPrazo} onChange={e=>setFiltroPrazo(e.target.value)}>
          {['Todos','Alerta de acordo','Prazo vencido','Dentro do prazo','Sem data','Acordo/encerrados'].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      {carregando?<p className="rf-empty">Carregando processos...</p>:filtrados.length===0?<p className="rf-empty">Nenhum processo encontrado com esses filtros.</p>:
      <div className="rf-table-wrap"><table className="rf-table"><thead><tr>
        <th>Associado / veículo</th><th>Placa</th><th>Valor</th><th>Data de indenização</th><th>Ligar até (30 dias antes)</th><th>Prazo</th><th>Situação</th><th>Ações</th>
      </tr></thead><tbody>{filtrados.map(r=>{
        const p=prazoInfo(r);
        const situacao = situacaoEfetiva(r);
        return <tr key={r.id} className={r.acordo_realizado || situacao==='Acordo realizado'?'rf-row-done':statusNegado(situacao)?'rf-row-denied':statusAchou(situacao)?'rf-row-found':p.tipo==='alerta'?'rf-row-alert':p.tipo==='vencido'?'rf-row-danger':''}>
          <td><strong>{r.associado}</strong><small>{r.veiculo || 'Veículo não informado'}</small>{r.status_detalhe&&<small className="rf-detail">{r.status_detalhe}</small>}{r.observacao_complementar&&<small className="rf-detail">{r.observacao_complementar}</small>}</td>
          <td>{r.placa || '—'}</td><td>{moeda(r.valor)}</td><td>{fmtDate(r.data_indenizacao)}</td><td>{fmtDate(p.alertaEm)}</td>
          <td><span className={'rf-pill '+p.tipo}>{p.texto}</span></td>
          <td><span className={'rf-status '+(r.acordo_realizado || situacao==='Acordo realizado'?'done':statusNegado(situacao)?'denied':statusAchou(situacao)?'found':'')}>{r.acordo_realizado || situacao==='Acordo realizado'?'Acordo realizado':statusAchou(situacao)?'Veículo localizado':situacao}</span></td>
          <td><div className="rf-actions"><button onClick={()=>editar(r)}>Editar</button>{!statusAchou(situacao) && <button onClick={()=>marcarSituacao(r,'Veículo localizado')}>Marcar encontrado</button>}{!statusNegado(situacao) && <button onClick={()=>marcarSituacao(r,'Negado')}>Marcar negado</button>}{!statusFinalizado(r) && <button className="rf-mark-done" onClick={()=>marcarAcordo(r)}>Marcar acordo</button>}<button onClick={()=>verHistorico(r)}>Histórico</button><button className="danger" onClick={()=>excluir(r)}>Excluir</button></div></td>
        </tr>;
      })}</tbody></table></div>}
    </section>
    {historico && <div className="rf-modal-back" onClick={()=>setHistorico(null)}><section className="rf-history" onClick={e=>e.stopPropagation()}><div className="rf-form-title"><div><h2>Histórico do processo</h2><p>{historico.row.associado} · {historico.row.placa || 'Sem placa'}</p></div><button className="rf-close" onClick={()=>setHistorico(null)}>×</button></div>{historicoLoading?<p>Carregando histórico...</p>:historico.items.length===0?<p>Nenhuma movimentação registrada.</p>:historico.items.map(h=><div className="rf-history-item" key={h.id}><b>{h.acao}</b><span>{h.descricao}</span><small>{new Date(h.criado_em).toLocaleString('pt-BR')}</small></div>)}</section></div>}
  </main></div></AuthGate>;
}
