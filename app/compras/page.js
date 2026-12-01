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
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [chavePix, setChavePix] = useState('');
  const [freight, setFreight] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [observacao, setObservacao] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [printingOrder, setPrintingOrder] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [payment, setPayment] = useState({ valor: '', data_pagamento: today(), forma: 'PIX', chave_pix: '', referencia: '', observacao: '', responsavel: '' });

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
    setDate(today()); setBuyer(''); setPlate(''); setSupplier(''); setFormaPagamento('PIX'); setChavePix(''); setFreight(''); setItems([emptyItem()]); setObservacao(''); setEditingId(null);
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
      const payload = { data_ordem: date, comprador: buyer, placa: plate, fornecedor: supplier, forma_pagamento: formaPagamento, chave_pix: formaPagamento === 'PIX' ? chavePix.trim() : '', frete: numeric(freight), itens: validItems, total, observacao };
      const response = await fetch(editingId ? `/api/compras/${editingId}` : '/api/compras', { method: editingId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Falha ao salvar a ordem (HTTP ${response.status}).`);
      const savedId = editingId || data.id;
      if (!savedId) throw new Error('A API não retornou o número da ordem. Confira o acompanhamento antes de tentar novamente.');

      // Busca novamente o registro já persistido para imprimir exatamente os dados gravados.
      const savedResponse = await fetch(`/api/compras/${savedId}`, { cache: 'no-store' });
      const savedData = await savedResponse.json().catch(() => ({}));
      if (!savedResponse.ok || !savedData.ordem) {
        throw new Error(savedData.error || 'A ordem foi enviada, mas não foi possível recuperar os dados para impressão. Confira o acompanhamento.');
      }

      setPrintingOrder(savedData.ordem);
      await loadOrders();
      setSelected(savedId);
      setTab('nova');
      setEditingId(null);
      setMessage(`Ordem #${savedId} ${editingId ? 'atualizada' : 'salva'} com sucesso. Abrindo impressão...`);
      // Aguarda o React renderizar a folha de impressão antes de abrir a janela.
      window.setTimeout(() => window.requestAnimationFrame(() => window.print()), 400);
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

  function editOrder(order) {
    if (!order || order.status === 'Cancelada') { setMessage('Não é possível editar uma ordem cancelada.'); return; }
    setEditingId(order.id);
    setDate(String(order.data_ordem || '').slice(0,10));
    setBuyer(order.comprador || '');
    setPlate(order.placa || '');
    setSupplier(order.fornecedor || '');
    setFormaPagamento(order.forma_pagamento || 'PIX');
    setChavePix(order.chave_pix || '');
    setFreight(String(order.frete ?? ''));
    setItems((order.itens || []).map(item => ({ description: item.descricao || '', quantity: String(item.quantidade ?? '1'), price: String(item.valor_unitario ?? '') })));
    setObservacao(order.observacao || '');
    setTab('nova');
    setDetails(null);
    setSelected(null);
    setMessage(`Ordem #${order.id} reaberta para edição. Salve as alterações para atualizar a mesma ordem.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function printOrder(order) {
    if (!order) return;
    setPrintingOrder(order);
    window.setTimeout(() => window.print(), 250);
  }

  async function reopenOrderForEdit(id) {
    try {
      const response = await fetch(`/api/compras/${id}`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível reabrir a ordem.');
      editOrder(data.ordem);
    } catch (error) { setMessage(error.message); }
  }

  async function registerPayment() {
    if (!selected || !payment.valor) { setMessage('Informe o valor pago.'); return; }
    try {
      const response = await fetch(`/api/compras/${selected}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acao: 'pagamento', ...payment, chave_pix: payment.forma === 'PIX' ? payment.chave_pix.trim() : '' }) });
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

  async function deleteOrder(id) {
    if (!window.confirm(`Tem certeza que deseja APAGAR DEFINITIVAMENTE a ordem #${id}? Os pagamentos e o histórico vinculados também serão excluídos.`)) return;
    const senha = window.prompt('Digite a senha 1010 para confirmar a exclusão:');
    if (senha === null) return;
    try {
      const response = await fetch(`/api/compras/${id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Não foi possível apagar a ordem.');
      setSelected(null); setDetails(null);
      await loadOrders();
      setMessage(`Ordem #${id} apagada com sucesso.`);
    } catch (error) { setMessage(error.message); }
  }

  const totals = useMemo(() => ({
    abertas: orders.filter(o => o.status !== 'Pago' && o.status !== 'Cancelada').length,
    pagas: orders.filter(o => o.status === 'Pago').length,
    pendente: orders.filter(o => o.status !== 'Cancelada').reduce((sum, o) => sum + Number(o.saldo || 0), 0),
    total: orders.filter(o => o.status !== 'Cancelada').reduce((sum, o) => sum + Number(o.total || 0), 0)
  }), [orders]);

  return <AuthGate><div className="purchase-root"><MenuPrincipal />
    {printingOrder && <div className="print-order-only"><main className="purchase-sheet">
      <header className="sheet-header"><img src="/pmais.jpeg" alt="Porto Mais" /><div><h2>ORDEM DE COMPRA</h2><strong>Ordem #{printingOrder.id}</strong><p>Data: {dateBR(printingOrder.data_ordem)}</p></div></header>
      <section className="purchase-grid">
        <div><label>Comprador / solicitante</label><p>{printingOrder.comprador || '—'}</p></div>
        <div><label>Placa do veículo</label><p>{printingOrder.placa || '—'}</p></div>
        <div className="wide"><label>Fornecedor / loja</label><p>{printingOrder.fornecedor || '—'}</p></div>
        <div><label>Forma de pagamento</label><p>{printingOrder.forma_pagamento || '—'}</p></div>
        {printingOrder.chave_pix && <div><label>Chave PIX do fornecedor</label><p>{printingOrder.chave_pix}</p></div>}
      </section>
      <div className="purchase-table-wrap"><table><thead><tr><th>Descrição da peça / produto</th><th>Qtd.</th><th>Unitário (R$)</th><th>Total (R$)</th></tr></thead><tbody>
        {(printingOrder.itens || []).map((item,index)=><tr key={index}><td>{item.descricao}</td><td>{item.quantidade}</td><td>{money(item.valor_unitario)}</td><td>{money(item.total)}</td></tr>)}
      </tbody></table></div>
      <section className="purchase-summary"><div><span>Frete</span><span>{money(printingOrder.frete)}</span></div><div className="total"><span>Total</span><span>{money(printingOrder.total)}</span></div></section>
      <div className="observacao-label"><label>Observações</label><p>{printingOrder.observacao || '—'}</p></div>
      <section className="purchase-signature"><strong>Douglas Amaral</strong><span>Eventos Porto Mais</span><small>Assinatura do responsável pela aprovação</small></section>
    </main></div>}
    <div className="purchase-page">
    <div className="purchase-heading">
      <div><Link href="/" className="back">← Início</Link><p className="eyebrow">GESTÃO DE COMPRAS</p><h1>Ordens de compra</h1><p className="subtitle">Emita, acompanhe pagamentos e consulte o histórico de cada ordem.</p></div>
      <div className="heading-actions"><button type="button" className={tab === 'nova' ? 'tab active' : 'tab'} onClick={() => { setTab('nova'); setMessage(''); }}>＋ Nova ordem</button><button type="button" className={tab === 'historico' ? 'tab active' : 'tab'} onClick={() => { setTab('historico'); setMessage(''); }}>☷ Acompanhamento</button></div>
    </div>
    {message && <div className="notice" role="status"><span>{message}</span><button type="button" onClick={() => setMessage('')} aria-label="Fechar aviso">×</button></div>}

    {tab === 'nova' ? <div className="new-order">
      <div className="form-toolbar"><div><h2>{editingId ? `Editar ordem #${editingId}` : 'Nova ordem de compra'}</h2><p>Preencha os dados para registrar e gerar a ordem em PDF.</p></div><div className="toolbar-buttons"><button type="button" className="outline" onClick={saveOrder} disabled={saving}>{saving ? 'Salvando...' : 'Salvar e imprimir / PDF'}</button><button type="button" className="outline" onClick={clear}>Limpar</button></div></div>
      <main className="purchase-sheet">
        <header className="sheet-header"><img src="/pmais.jpeg" alt="Porto Mais" /><div><h2>ORDEM DE COMPRA</h2><label>Data<input type="date" value={date} onChange={e => setDate(e.target.value)} /><span className="print-value">{dateBR(date)}</span></label></div></header>
        <section className="purchase-grid">
          <label>Comprador / solicitante<input value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="Nome de quem está solicitando" /><span className="print-value">{buyer || '—'}</span></label>
          <label>Placa do veículo<input value={plate} maxLength={8} onChange={e => setPlate(e.target.value.toUpperCase())} placeholder="Ex.: OLD0J52" /><span className="print-value">{plate || '—'}</span></label>
          <label className="wide">Fornecedor / loja<input value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="Nome do fornecedor ou loja" /><span className="print-value">{supplier || '—'}</span></label>
          <label>Forma de pagamento<select value={formaPagamento} onChange={e => { setFormaPagamento(e.target.value); if (e.target.value !== 'PIX') setChavePix(''); }}><option value="PIX">PIX</option><option value="Transferência">Transferência</option><option value="Boleto">Boleto</option><option value="Cartão">Cartão</option><option value="Dinheiro">Dinheiro</option><option value="A combinar">A combinar</option></select><span className="print-value">{formaPagamento}</span></label>
          {formaPagamento === 'PIX' && <label>Chave PIX do fornecedor<input value={chavePix} onChange={e => setChavePix(e.target.value)} placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" /><span className="print-value">{chavePix || 'Não informada'}</span></label>}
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
      <div className="save-bar"><span>Após salvar, a ordem ficará disponível no acompanhamento de pagamentos.</span><button type="button" onClick={saveOrder} disabled={saving}>{saving ? 'Salvando...' : editingId ? 'Salvar alterações e imprimir' : 'Salvar ordem e imprimir'}</button></div>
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
          <td><strong>#{order.id}</strong></td><td>{dateBR(order.data_ordem)}</td><td>{order.fornecedor}</td><td>{order.placa || '—'}</td><td>{money(order.total)}</td><td>{money(order.total_pago)}</td><td>{money(order.saldo)}</td><td><span className={`status ${statusClass(order.status)}`}>{order.status}</span></td><td><div className="row-order-actions"><button type="button" className="details-button" onClick={() => openDetails(order.id)}>Ver detalhes</button>{order.status !== 'Cancelada' && <button type="button" className="details-button edit-row-button" onClick={() => reopenOrderForEdit(order.id)}>Editar</button>}<button type="button" className="details-button delete-row-button" onClick={() => deleteOrder(order.id)}>Apagar</button></div></td>
        </tr>)}
      </tbody></table></div>

      {selected && <div className="detail-panel">
        <div className="detail-heading"><div><p className="eyebrow">DETALHES DA ORDEM #{selected}</p><h2>{details?.ordem?.fornecedor || 'Carregando...'}</h2></div><div className="detail-actions">{details && <><button type="button" className="outline" disabled={details.ordem.status === 'Cancelada'} onClick={() => editOrder(details.ordem)}>✎ Reabrir para editar</button><button type="button" className="outline" onClick={() => printOrder(details.ordem)}>Imprimir / PDF</button></>}<button type="button" className="close-detail" onClick={() => { setSelected(null); setDetails(null); }}>×</button></div></div>
        {detailLoading || !details ? <p>Carregando histórico...</p> : <>
          <div className="order-data-summary"><div><span>Data</span><strong>{dateBR(details.ordem.data_ordem)}</strong></div><div><span>Comprador</span><strong>{details.ordem.comprador || '—'}</strong></div><div><span>Placa</span><strong>{details.ordem.placa || '—'}</strong></div><div><span>Forma de pagamento</span><strong>{details.ordem.forma_pagamento || '—'}</strong></div><div><span>Chave PIX</span><strong>{details.ordem.chave_pix || '—'}</strong></div><div><span>Frete</span><strong>{money(details.ordem.frete)}</strong></div><div className="full"><span>Observações</span><strong>{details.ordem.observacao || '—'}</strong></div></div><div className="detail-summary"><div><span>Valor total</span><strong>{money(details.ordem.total)}</strong></div><div><span>Total pago</span><strong>{money(details.ordem.total_pago)}</strong></div><div><span>Saldo</span><strong>{money(details.ordem.saldo)}</strong></div><div><span>Status</span><strong><span className={`status ${statusClass(details.ordem.status)}`}>{details.ordem.status}</span></strong></div></div>
          <div className="detail-columns">
            <div><h3>Itens da ordem</h3><ul className="item-list">{(details.ordem.itens || []).map((item, index) => <li key={index}><span>{item.descricao} <small>({item.quantidade} × {money(item.valor_unitario)})</small></span><strong>{money(item.total)}</strong></li>)}</ul></div>
            <div><h3>Registrar pagamento</h3>{details.ordem.status === 'Cancelada' || Number(details.ordem.saldo) <= 0 ? <p className="muted">Não há saldo disponível para pagamento.</p> : <div className="payment-form">
              <label>Valor pago (R$)<input inputMode="decimal" value={payment.valor} onChange={e => setPayment(p => ({ ...p, valor: e.target.value }))} placeholder="0,00" /></label>
              <label>Data do pagamento<input type="date" value={payment.data_pagamento} onChange={e => setPayment(p => ({ ...p, data_pagamento: e.target.value }))} /></label>
              <label>Forma de pagamento<select value={payment.forma} onChange={e => setPayment(p => ({ ...p, forma: e.target.value, chave_pix: e.target.value === 'PIX' ? p.chave_pix : '' }))}><option>PIX</option><option>Transferência</option><option>Boleto</option><option>Cartão</option><option>Dinheiro</option><option>Outro</option></select></label>
              {payment.forma === 'PIX' && <label>Chave PIX utilizada<input value={payment.chave_pix} onChange={e => setPayment(p => ({ ...p, chave_pix: e.target.value }))} placeholder="Chave PIX do favorecido" /></label>}
              <label>Comprovante / referência<input value={payment.referencia} onChange={e => setPayment(p => ({ ...p, referencia: e.target.value }))} placeholder="ID, banco ou referência" /></label>
              <label>Registrado por<input value={payment.responsavel} onChange={e => setPayment(p => ({ ...p, responsavel: e.target.value }))} placeholder="Nome do responsável" /></label>
              <label className="full">Observação<textarea value={payment.observacao} onChange={e => setPayment(p => ({ ...p, observacao: e.target.value }))} placeholder="Detalhes do pagamento (opcional)" /></label>
              <button type="button" onClick={registerPayment}>✓ Confirmar pagamento</button>
            </div>}</div>
          </div>
          <div className="history-section"><h3>Linha do tempo</h3>{details.historico.length === 0 ? <p className="muted">Nenhuma movimentação registrada.</p> : <ol>{details.historico.map(event => <li key={event.id}><span className="timeline-dot" /><div><strong>{event.acao}</strong><p>{event.descricao}</p><small>{new Date(event.criado_em).toLocaleString('pt-BR')} · {event.responsavel}</small></div></li>)}</ol>}</div>
          {details.ordem.status !== 'Cancelada' && <div className="cancel-row"><span>Se a compra não for realizada, cancele a ordem. O registro permanecerá no histórico. Para apagar definitivamente, use a senha de autorização.</span><div className="row-order-actions"><button type="button" className="cancel-button" onClick={cancelOrder}>Cancelar ordem</button><button type="button" className="delete-order-button" onClick={() => deleteOrder(selected)}>Apagar ordem</button></div></div>}
        </>}
      </div>}
    </section>}
  </div>
</div></AuthGate>;
}
