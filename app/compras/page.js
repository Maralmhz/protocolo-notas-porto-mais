'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

const emptyItem = () => ({ description: '', quantity: '1', price: '' });
const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));
function numeric(value) {
  let text = String(value ?? '').trim().replace(/\\s/g, '');
  if (text.includes(',')) text = text.replace(/\\./g, '').replace(',', '.');
  const result = Number(text);
  return Number.isFinite(result) && result >= 0 ? result : 0;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dateBR(value) {
  if (!value) return '—';
  const raw = String(value).slice(0,10);
  return raw.includes('-') ? raw.split('-').reverse().join('/') : raw;
}
function statusClass(status) {
  if (status === 'Pago') return 'paid';
  if (status === 'Pagamento parcial') return 'partial';
  if (status === 'Cancelada') return 'cancelled';
  return 'pending';
}

export default function Compras() {
  const [tab, setTab] = useState('nova');
  const [date, setDate] = useState('');
  const [buyer, setBuyer] = useState('');
  const [plate, setPlate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [freight, setFreight] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [observacao, setObservacao] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [payment, setPayment] = useState({ valor: '', data_pagamento: today(), forma: 'PIX', referencia: '', observacao: '', responsavel: '' });

  useEffect(() => { setDate(today()); }, []);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + numeric(item.quantity) * numeric(item.price), 0), [items]);
  const total = subtotal + numeric(freight);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/compras', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Falha ao carregar ordens.');
      setOrders(data);
    } catch (error) { setMessage(error.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  function update(index, field, value) {
    setItems(previous => previous.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }
  function clear() {
    if (!window.confirm('Limpar todos os dados desta ordem de compra?')) return;
    setDate(today()); setBuyer(''); setPlate(''); setSupplier(''); setFreight(''); setItems([emptyItem()]); setObservacao('');
  }
  async function saveOrder() {
    const validItems = items.filter(item => item.description.trim() && numeric(item.quantity) > 0 && numeric(item.price) > 0)
      .map(item => ({ descricao: item.description.trim(), quantidade: numeric(item.quantity), valor_unitario: numeric(item.price), total: numeric(item.quantity) * numeric(item.price) }));
    if (!buyer.trim() || !supplier.trim() || !validItems.length || total <= 0) {
      setMessage('Informe comprador, fornecedor e pelo menos um item com quantidade e valor válidos.');
      return;
    }
    setSaving(true); setMessage('');
    try {
      const response = await fetch('/api/compras', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data_ordem: date, comprador: buyer, placa: plate, fornecedor: supplier, frete: numeric(freight), itens: validItems, total, observacao }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível salvar a ordem.');
      await loadOrders();
      setSelected(data.id);
      setTab('historico');
      setMessage(`Ordem #${data.id} salva. Agora ela já aparece no acompanhamento de pagamentos.`);
    } catch (error) { setMessage(error.message); }
    finally { setSaving(false); }
  }

  async function openDetails(id) {
    setSelected(id); setDetails(null); setDetailLoading(true);
    try {
      const response = await fetch(`/api/compras/${id}`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível abrir a ordem.');
      setDetails(data);
      setPayment(p => ({ ...p, valor: String(data.ordem.saldo || ''), data_pagamento: today() }));
    } catch (error) { setMessage(error.message); }
    finally { setDetailLoading(false); }
  }

  async function registerPayment() {
    if (!selected || !payment.valor) { setMessage('Informe o valor pago.'); return; }
    try {
      const response = await fetch(`/api/compras/${selected}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acao: 'pagamento', ...payment }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível registrar o pagamento.');
      setMessage(data.status === 'Pago' ? 'Pagamento registrado. Ordem quitada!' : 'Pagamento parcial registrado.');
      await loadOrders(); await openDetails(selected);
    } catch (error) { setMessage(error.message); }
  }

  async function cancelOrder() {
    if (!selected || !window.confirm('Cancelar esta ordem? O histórico será preservado.')) return;
    try {
      const response = await fetch(`/api/compras/${selected}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acao: 'cancelar', motivo: 'Cancelamento solicitado no portal.' }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível cancelar.');
      await loadOrders(); await openDetails(selected); setMessage('Ordem cancelada. O histórico foi preservado.');
    } catch (error) { setMessage(error.message); }
  }

  const totals = useMemo(() => ({
    abertas: orders.filter(o => o.status !== 'Pago' && o.status !== 'Cancelada').length,
    pagas: orders.filter(o => o.status === 'Pago').length,
    pendente: orders.filter(o => o.status !== 'Cancelada').reduce((sum, o) => sum + Number(o.saldo || 0), 0),
    total: orders.filter(o => o.status !== 'Cancelada').reduce((sum, o) => sum + Number(o.total || 0), 0)
  }), [orders]);

  return <AuthGate><div className="purchase-root"><MenuPrincipal /><div className="purchase-page">
    <div className="purchase-heading">
      <div><Link href="/" className="back">← Início</Link><p className="eyebrow">GESTÃO DE COMPRAS</p><h1>Ordens de compra</h1><p className="subtitle">Emita, acompanhe pagamentos e consulte o histórico de cada ordem.</p></div>
      <div className="heading-actions"><button type="button" className={tab === 'nova' ? 'tab active' : 'tab'} onClick={() => { setTab('nova'); setMessage(''); }}>＋ Nova ordem</button><button type="button" className={tab === 'historico' ? 'tab active' : 'tab'} onClick={() => { setTab('historico'); setMessage(''); }}>☷ Acompanhamento</button></div>
    </div>
    {message && <div className="notice" role="status"><span>{message}</span><button type="button" onClick={() => setMessage('')} aria-label="Fechar aviso">×</button></div>}

    {tab === 'nova' ? <div className="new-order">
      <div className="form-toolbar"><div><h2>Nova ordem de compra</h2><p>Preencha os dados para registrar e gerar a ordem em PDF.</p></div><div className="toolbar-buttons"><button type="button" className="outline" onClick={() => window.print()}>Imprimir / PDF</button><button type="button" className="outline" onClick={clear}>Limpar</button></div></div>
      <main className="purchase-sheet">
        <header className="sheet-header"><img src="/pmais.jpeg" alt="Porto Mais" /><div><h2>ORDEM DE COMPRA</h2><label>Data<input type="date" value={date} onChange={e => setDate(e.target.value)} /><span className="print-value">{dateBR(date)}</span></label></div></header>
        <section className="purchase-grid">
          <label>Comprador / solicitante<input value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="Nome de quem está solicitando" /><span className="print-value">{buyer || '—'}</span></label>
          <label>Placa do veículo<input value={plate} maxLength={8} onChange={e => setPlate(e.target.value.toUpperCase())} placeholder="Ex.: OLD0J52" /><span className="print-value">{plate || '—'}</span></label>
          <label className="wide">Fornecedor / loja<input value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="Nome do fornecedor ou loja" /><span className="print-value">{supplier || '—'}</span></label>
        </section>
        <div className="purchase-table-wrap"><table><thead><tr><th className="description">Descrição da peça / produto</th><th>Qtd.</th><th>Unitário (R$)</th><th>Total (R$)</th><th className="no-print" /></tr></thead><tbody>
          {items.map((item, index) => <tr key={index}>
            <td><textarea aria-label={`Descrição do item ${index + 1}`} value={item.description} onChange={e => update(index, 'description', e.target.value)} placeholder="Descrição e aplicação da peça" /><span className="print-value">{item.description || '—'}</span></td>
            <td><input aria-label={`Quantidade do item ${index + 1}`} inputMode="decimal" value={item.quantity} onChange={e => update(index, 'quantity', e.target.value)} /><span className="print-value">{item.quantity || '0'}</span></td>
            <td><input aria-label={`Valor unitário do item ${index + 1}`} inputMode="decimal" value={item.price} onChange={e => update(index, 'price', e.target.value)} placeholder="0,00" /><span className="print-value">{money(numeric(item.price))}</span></td>
            <td>{money(numeric(item.quantity) * numeric(item.price))}</td>
            <td className="no-print"><button type="button" className="remove" aria-label={`Remover item ${index + 1}`} onClick={() => setItems(previous => previous.length === 1 ? [emptyItem()] : previous.filter((_, i) => i !== index))}>×</button></td>
          </tr>)}
        </tbody></table></div>
        <button type="button" className="outline no-print add" onClick={() => setItems(previous => [...previous, emptyItem()])}>＋ Adicionar item</button>
        <section className="purchase-summary"><div><span>Subtotal</span><span>{money(subtotal)}</span></div><div><label htmlFor="freight">Frete (R$)</label><input id="freight" inputMode="decimal" value={freight} onChange={e => setFreight(e.target.value)} placeholder="0,00" /><span className="print-value">{freight.trim() ? money(numeric(freight)) : 'Não informado'}</span></div><div className="total"><span>Total</span><span>{money(total)}</span></div></section>
        <label className="observacao-label">Observações<textarea value={observacao} onChange={e => setObservacao(e.target.value)} placeholder="Informações adicionais, prazo combinado, condição de pagamento..." /><span className="print-value">{observacao || '—'}</span></label>
        <section className="purchase-signature"><strong>Douglas Amaral</strong><span>Eventos Porto Mais</span><small>Assinatura do responsável pela aprovação</small></section>
      </main>
      <div className="save-bar"><span>Após salvar, a ordem ficará disponível no acompanhamento de pagamentos.</span><button type="button" onClick={saveOrder} disabled={saving}>{saving ? 'Salvando...' : 'Salvar ordem de compra'}</button></div>
    </div> : <section className="tracking">
      <div className="kpis">
        <article><span>Em aberto</span><strong>{totals.abertas}</strong><small>Ordens aguardando quitação</small></article>
        <article><span>Quitadas</span><strong>{totals.pagas}</strong><small>Pagamento concluído</small></article>
        <article><span>Valor em ordens</span><strong>{money(totals.total)}</strong><small>Não canceladas</small></article>
        <article className="highlight"><span>Saldo a pagar</span><strong>{money(totals.pendente)}</strong><small>Valor ainda pendente</small></article>
      </div>
      <div className="list-heading"><div><h2>Histórico de ordens</h2><p>Selecione uma ordem para conferir pagamentos e movimentações.</p></div><button type="button" className="outline" onClick={loadOrders}>↻ Atualizar</button></div>
      <div className="orders-table-wrap"><table className="orders-table"><thead><tr><th>Ordem</th><th>Data</th><th>Fornecedor</th><th>Placa</th><th>Valor</th><th>Pago</th><th>Saldo</th><th>Status</th><th /></tr></thead><tbody>
        {loading ? <tr><td colSpan="9" className="empty">Carregando ordens...</td></tr> : orders.length === 0 ? <tr><td colSpan="9" className="empty">Nenhuma ordem registrada ainda.</td></tr> : orders.map(order => <tr key={order.id} className={selected === order.id ? 'selected' : ''}>
          <td><strong>#{order.id}</strong></td><td>{dateBR(order.data_ordem)}</td><td>{order.fornecedor}</td><td>{order.placa || '—'}</td><td>{money(order.total)}</td><td>{money(order.total_pago)}</td><td>{money(order.saldo)}</td><td><span className={`status ${statusClass(order.status)}`}>{order.status}</span></td><td><button type="button" className="details-button" onClick={() => openDetails(order.id)}>Ver detalhes</button></td>
        </tr>)}
      </tbody></table></div>

      {selected && <div className="detail-panel">
        <div className="detail-heading"><div><p className="eyebrow">DETALHES DA ORDEM #{selected}</p><h2>{details?.ordem?.fornecedor || 'Carregando...'}</h2></div><button type="button" className="close-detail" onClick={() => { setSelected(null); setDetails(null); }}>×</button></div>
        {detailLoading || !details ? <p>Carregando histórico...</p> : <>
          <div className="detail-summary"><div><span>Valor total</span><strong>{money(details.ordem.total)}</strong></div><div><span>Total pago</span><strong>{money(details.ordem.total_pago)}</strong></div><div><span>Saldo</span><strong>{money(details.ordem.saldo)}</strong></div><div><span>Status</span><strong><span className={`status ${statusClass(details.ordem.status)}`}>{details.ordem.status}</span></strong></div></div>
          <div className="detail-columns">
            <div><h3>Itens da ordem</h3><ul className="item-list">{(details.ordem.itens || []).map((item, index) => <li key={index}><span>{item.descricao} <small>({item.quantidade} × {money(item.valor_unitario)})</small></span><strong>{money(item.total)}</strong></li>)}</ul></div>
            <div><h3>Registrar pagamento</h3>{details.ordem.status === 'Cancelada' || Number(details.ordem.saldo) <= 0 ? <p className="muted">Não há saldo disponível para pagamento.</p> : <div className="payment-form">
              <label>Valor pago (R$)<input inputMode="decimal" value={payment.valor} onChange={e => setPayment(p => ({ ...p, valor: e.target.value }))} placeholder="0,00" /></label>
              <label>Data do pagamento<input type="date" value={payment.data_pagamento} onChange={e => setPayment(p => ({ ...p, data_pagamento: e.target.value }))} /></label>
              <label>Forma de pagamento<select value={payment.forma} onChange={e => setPayment(p => ({ ...p, forma: e.target.value }))}><option>PIX</option><option>Transferência</option><option>Boleto</option><option>Cartão</option><option>Dinheiro</option><option>Outro</option></select></label>
              <label>Comprovante / referência<input value={payment.referencia} onChange={e => setPayment(p => ({ ...p, referencia: e.target.value }))} placeholder="ID, banco ou referência" /></label>
              <label>Registrado por<input value={payment.responsavel} onChange={e => setPayment(p => ({ ...p, responsavel: e.target.value }))} placeholder="Nome do responsável" /></label>
              <label className="full">Observação<textarea value={payment.observacao} onChange={e => setPayment(p => ({ ...p, observacao: e.target.value }))} placeholder="Detalhes do pagamento (opcional)" /></label>
              <button type="button" onClick={registerPayment}>✓ Confirmar pagamento</button>
            </div>}</div>
          </div>
          <div className="history-section"><h3>Linha do tempo</h3>{details.historico.length === 0 ? <p className="muted">Nenhuma movimentação registrada.</p> : <ol>{details.historico.map(event => <li key={event.id}><span className="timeline-dot" /><div><strong>{event.acao}</strong><p>{event.descricao}</p><small>{new Date(event.criado_em).toLocaleString('pt-BR')} · {event.responsavel}</small></div></li>)}</ol>}</div>
          {details.ordem.status !== 'Cancelada' && <div className="cancel-row"><span>Se a compra não for realizada, cancele a ordem. O registro permanecerá no histórico.</span><button type="button" className="cancel-button" onClick={cancelOrder}>Cancelar ordem</button></div>}
        </>}
      </div>}
    </section>}
  </div>
  <style jsx>{`
    .purchase-page{min-height:100vh;background:#f3f6fa;padding:30px clamp(14px,3vw,38px) 48px;color:#1b2d45;font-family:Inter,Arial,sans-serif}
    .purchase-heading{max-width:1320px;margin:0 auto 24px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap}.back{color:#55708e;font-size:13px;text-decoration:none}.eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#d13b4b;margin:16px 0 6px}.purchase-heading h1{font-size:clamp(26px,3vw,34px);margin:0;color:#102f53}.subtitle,.form-toolbar p,.list-heading p{color:#728197;margin:7px 0 0;font-size:14px}.heading-actions,.toolbar-buttons{display:flex;gap:9px;flex-wrap:wrap}.tab{border:1px solid #d7e0eb;background:#fff;color:#425a75;padding:11px 16px;border-radius:10px;font-weight:700;cursor:pointer}.tab.active{background:#102f53;color:#fff;border-color:#102f53;box-shadow:0 5px 14px #102f5322}
    .notice{max-width:1320px;margin:0 auto 18px;background:#edf5ff;border:1px solid #cfe0f3;color:#234b75;border-radius:10px;padding:12px 15px;display:flex;justify-content:space-between;gap:12px;font-size:13px}.notice button{background:transparent;border:0;color:inherit;font-size:20px;cursor:pointer}
    .form-toolbar,.tracking{max-width:1320px;margin:0 auto}.form-toolbar{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:15px}.form-toolbar h2,.list-heading h2{margin:0;color:#173654;font-size:20px}.outline{background:#fff;color:#214a72;border:1px solid #d2dce8;border-radius:9px;padding:10px 13px;font-weight:700;cursor:pointer}.outline:hover{background:#f3f7fc}
    .purchase-sheet{max-width:850px;margin:0 auto;background:#fff;padding:38px 42px;box-shadow:0 8px 30px #183b5d12;border:1px solid #e4eaf1;border-radius:14px;min-height:850px;box-sizing:border-box}
    .sheet-header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #174b7d;padding-bottom:20px;margin-bottom:24px}.sheet-header img{width:145px;height:auto}.sheet-header>div{text-align:right}.sheet-header h2{font-size:21px;color:#174b7d;margin:0 0 10px}.sheet-header label{display:block;font-weight:bold;font-size:13px}
    label{display:block;font-weight:700;font-size:12px;color:#42556e}input,textarea,select{display:block;box-sizing:border-box;width:100%;font:14px Arial,sans-serif;border:1px solid #d3dce7;border-radius:7px;padding:10px;margin-top:6px;color:#25384f;background:#fff;min-height:40px}textarea{min-height:72px;resize:vertical}input:focus,textarea:focus,select:focus{outline:3px solid #2c6da51c;border-color:#5b8db9}.sheet-header input{max-width:160px;margin-left:auto}
    .purchase-grid{display:grid;grid-template-columns:1fr 1fr;gap:17px;margin-bottom:24px}.wide{grid-column:1/-1}.purchase-table-wrap,.orders-table-wrap{overflow-x:auto;border:1px solid #e4eaf1;border-radius:10px}table{width:100%;border-collapse:collapse;table-layout:fixed}.purchase-table-wrap th{background:#123b63;color:#fff;text-align:left;padding:11px 8px;font-size:11px}.purchase-table-wrap th.description{width:43%}.purchase-table-wrap th:nth-child(2){width:11%}.purchase-table-wrap th:nth-child(3),.purchase-table-wrap th:nth-child(4){width:20%}.purchase-table-wrap th:last-child{width:6%}.purchase-table-wrap td{border-bottom:1px solid #edf1f5;padding:8px 5px;vertical-align:top;font-size:12px;overflow-wrap:anywhere}.purchase-table-wrap td input{padding:8px 5px}.purchase-table-wrap td textarea{padding:8px;font-size:12px}.purchase-table-wrap td:nth-child(4){padding-top:22px}.remove{background:#fff1f2;color:#b52d40;border:0;border-radius:7px;padding:5px 9px;font-size:19px;cursor:pointer}.add{margin-top:12px}.purchase-summary{width:310px;max-width:100%;margin:20px 0 0 auto}.purchase-summary>div{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0}.purchase-summary input{width:145px;margin:0}.total{font-size:20px;font-weight:800;color:#123f6d;border-top:2px solid #174b7d;padding-top:12px}.observacao-label{display:block;margin-top:25px}.purchase-signature{max-width:350px;margin:78px auto 12px;text-align:center;border-top:1px solid #536273;padding-top:12px;display:flex;flex-direction:column;gap:6px;color:#30465f}.purchase-signature small{font-size:11px;color:#758397}.print-value{display:none}.save-bar{max-width:850px;margin:15px auto 0;padding:14px 17px;background:#fff;border:1px solid #e1e8f0;border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:14px;color:#718096;font-size:12px}.save-bar button,.payment-form>button{background:#c93545;color:#fff;border:0;border-radius:9px;padding:12px 17px;font-weight:800;cursor:pointer}.save-bar button:disabled{opacity:.6;cursor:wait}
    .kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:25px}.kpis article{background:#fff;border:1px solid #e2e9f1;border-radius:13px;padding:18px;box-shadow:0 4px 16px #17365408;min-width:0}.kpis article span,.detail-summary span{display:block;color:#728197;font-size:12px;font-weight:700}.kpis strong{display:block;color:#153c63;font-size:26px;margin:8px 0 3px;overflow-wrap:anywhere}.kpis small{color:#8b98a9;font-size:11px}.kpis .highlight{background:#102f53;border-color:#102f53}.kpis .highlight span,.kpis .highlight small{color:#c4d5e7}.kpis .highlight strong{color:#fff}
    .list-heading{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:0 0 13px}.orders-table{min-width:950px;background:#fff}.orders-table th{background:#102f53;color:#fff;text-align:left;padding:12px 10px;font-size:11px;white-space:nowrap}.orders-table td{padding:12px 10px;border-bottom:1px solid #edf1f5;font-size:12px;color:#43566e}.orders-table tr.selected td{background:#f1f6fc}.empty{text-align:center;padding:28px!important;color:#8290a2!important}.status{display:inline-flex;align-items:center;border-radius:30px;padding:5px 9px;font-size:10px;font-weight:800;white-space:nowrap}.status.pending{background:#fff4dc;color:#9a680c}.status.partial{background:#e9f2ff;color:#245c9a}.status.paid{background:#e5f6ed;color:#19734a}.status.cancelled{background:#fcebed;color:#a52b3b}.details-button{background:#edf4fb;border:1px solid #d6e4f2;color:#194d7c;border-radius:7px;padding:7px 9px;font-weight:700;white-space:nowrap;cursor:pointer}
    .detail-panel{background:#fff;border:1px solid #dfe7f0;border-radius:14px;padding:22px;margin-top:20px;box-shadow:0 8px 24px #1736540b}.detail-heading{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #edf1f5;padding-bottom:13px}.detail-heading .eyebrow{margin:0 0 5px}.detail-heading h2{margin:0;font-size:20px;color:#153b60}.close-detail{border:0;background:#f0f3f7;color:#53667e;border-radius:8px;font-size:22px;width:34px;height:34px;cursor:pointer}.detail-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0;border-bottom:1px solid #edf1f5}.detail-summary strong{display:block;margin-top:6px;color:#153d64;font-size:17px}.detail-columns{display:grid;grid-template-columns:1fr 1.2fr;gap:25px;padding:18px 0}.detail-columns h3,.history-section h3{margin:0 0 13px;color:#1a3f63;font-size:15px}.item-list{list-style:none;padding:0;margin:0}.item-list li{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #eef2f6;font-size:12px;color:#40546c}.item-list small{display:block;color:#8a97a7;margin-top:4px}.payment-form{display:grid;grid-template-columns:1fr 1fr;gap:11px}.payment-form label{font-size:11px}.payment-form .full{grid-column:1/-1}.payment-form>button{grid-column:1/-1;justify-self:start}.muted{color:#8592a2;font-size:12px}.history-section{border-top:1px solid #edf1f5;padding-top:18px}.history-section ol{list-style:none;padding:0;margin:0}.history-section li{display:flex;gap:12px;position:relative;padding:0 0 17px}.timeline-dot{width:9px;height:9px;border-radius:50%;background:#d33b4a;margin-top:5px;flex:0 0 auto;box-shadow:0 0 0 4px #fcecef}.history-section li strong{font-size:12px;color:#25496c}.history-section li p{font-size:12px;color:#586b80;margin:4px 0}.history-section li small{font-size:10px;color:#8c99a8}.cancel-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid #edf1f5;color:#8793a2;font-size:11px}.cancel-button{background:#fff1f2;color:#a52d3c;border:1px solid #f1cbd0;border-radius:8px;padding:9px 12px;font-weight:700;cursor:pointer}
    @media(max-width:900px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.detail-columns{grid-template-columns:1fr}.purchase-sheet{padding:28px}.detail-summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){.purchase-page{padding:18px 12px 30px}.purchase-heading{align-items:flex-start}.heading-actions{width:100%}.heading-actions .tab{flex:1;padding:10px 8px;font-size:12px}.form-toolbar{align-items:flex-start;flex-direction:column}.toolbar-buttons{width:100%}.toolbar-buttons button{flex:1}.purchase-sheet{padding:17px;border-radius:10px;min-height:0}.purchase-grid{grid-template-columns:1fr}.wide{grid-column:auto}.sheet-header img{width:105px}.sheet-header h2{font-size:16px}.purchase-table-wrap table{min-width:570px}.save-bar{align-items:stretch;flex-direction:column}.save-bar button{width:100%}.kpis{gap:8px}.kpis article{padding:13px}.kpis strong{font-size:21px}.list-heading{align-items:flex-start}.detail-panel{padding:15px}.payment-form{grid-template-columns:1fr}.payment-form .full{grid-column:auto}.cancel-row{align-items:flex-start;flex-direction:column}.cancel-button{width:100%}}
    @media print{.purchase-page{background:#fff;padding:0;font-size:12px}.purchase-heading,.form-toolbar,.notice,.save-bar,.purchase-tools,.no-print,.menu-wrap{display:none!important}.purchase-sheet{max-width:none;min-height:0;margin:0;padding:0;box-shadow:none;border:0;border-radius:0}input,textarea,select{display:none!important}.print-value{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-weight:normal;margin-top:6px;line-height:1.4}.purchase-grid{grid-template-columns:1fr 1fr;gap:14px}.purchase-table-wrap{overflow:visible;border:0}table{min-width:0!important;width:100%}.purchase-table-wrap th{background:#eee!important;color:#222!important;border-top:1px solid #999;border-bottom:1px solid #999}.purchase-table-wrap td{border-bottom:1px solid #ddd}tr{break-inside:avoid}.purchase-summary,.purchase-signature{break-inside:avoid}.purchase-signature{margin-top:65px}.sheet-header img{width:130px}@page{size:A4;margin:15mm}}
  `}</style></div></div></AuthGate>;
}
