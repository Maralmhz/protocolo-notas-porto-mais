'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

const emptyItem = () => ({ description: '', quantity: '1', price: '' });
const money = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
function numeric(value) {
  let text = String(value).trim().replace(/\s/g, '');
  if (text.includes(',')) text = text.replace(/\./g, '').replace(',', '.');
  const result = Number(text);
  return Number.isFinite(result) && result >= 0 ? result : 0;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export default function Compras() {
  const [date, setDate] = useState('');
  const [buyer, setBuyer] = useState('');
  const [plate, setPlate] = useState('');
  const [supplier, setSupplier] = useState('');
  const [freight, setFreight] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  useEffect(() => { setDate(today()); }, []);
  const subtotal = items.reduce((sum, item) => sum + numeric(item.quantity) * numeric(item.price), 0);
  const total = subtotal + numeric(freight);
  function update(index, field, value) {
    setItems(previous => previous.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }
  function clear() {
    if (!window.confirm('Limpar todos os dados desta ordem de compra?')) return;
    setDate(today()); setBuyer(''); setPlate(''); setSupplier(''); setFreight(''); setItems([emptyItem()]);
  }
  return <AuthGate><><MenuPrincipal /><div className="purchase-page">
    <div className="purchase-tools">
      <Link href="/">← Início</Link>
      <button type="button" onClick={() => window.print()}>Imprimir / Salvar PDF</button>
      <button type="button" className="secondary" onClick={clear}>Limpar formulário</button>
      <p>O comprador preenche, imprime e entrega para Douglas assinar. Os dados não ficam salvos ao sair ou recarregar.</p>
    </div>
    <main className="purchase-sheet">
      <header><img src="/pmais.jpeg" alt="Porto Mais" /><div><h1>ORDEM DE COMPRA</h1><label>Data<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label><span className="print-value">{date ? date.split('-').reverse().join('/') : '—'}</span></div></header>
      <section className="purchase-grid">
        <label>Comprador / solicitante<input value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="Nome de quem está solicitando" /><span className="print-value">{buyer || '—'}</span></label>
        <label>Placa do veículo<input value={plate} maxLength={8} onChange={e => setPlate(e.target.value.toUpperCase())} placeholder="Ex.: OLD0J52" /><span className="print-value">{plate || '—'}</span></label>
        <label className="wide">Fornecedor / loja<input value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="Nome do fornecedor ou loja" /><span className="print-value">{supplier || '—'}</span></label>
      </section>
      <div className="purchase-table-wrap"><table><thead><tr><th className="description">Descrição da peça / produto</th><th>Qtd.</th><th>Unitário (R$)</th><th>Total (R$)</th><th className="no-print" aria-label="Ações" /></tr></thead><tbody>
        {items.map((item, index) => <tr key={index}>
          <td><textarea aria-label={`Descrição do item ${index + 1}`} value={item.description} onChange={e => update(index, 'description', e.target.value)} placeholder="Descrição e aplicação da peça" /><span className="print-value">{item.description || '—'}</span></td>
          <td><input aria-label={`Quantidade do item ${index + 1}`} inputMode="decimal" value={item.quantity} onChange={e => update(index, 'quantity', e.target.value)} /><span className="print-value">{item.quantity || '0'}</span></td>
          <td><input aria-label={`Valor unitário do item ${index + 1}`} inputMode="decimal" value={item.price} onChange={e => update(index, 'price', e.target.value)} placeholder="0,00" /><span className="print-value">{money(numeric(item.price))}</span></td>
          <td>{money(numeric(item.quantity) * numeric(item.price))}</td>
          <td className="no-print"><button type="button" className="remove" aria-label={`Remover item ${index + 1}`} onClick={() => setItems(previous => previous.length === 1 ? [emptyItem()] : previous.filter((_, i) => i !== index))}>×</button></td>
        </tr>)}
      </tbody></table></div>
      <button type="button" className="secondary no-print add" onClick={() => setItems(previous => [...previous, emptyItem()])}>+ Adicionar item</button>
      <section className="purchase-summary"><div><span>Subtotal</span><span>{money(subtotal)}</span></div><div><label htmlFor="freight">Frete (R$)</label><input id="freight" inputMode="decimal" value={freight} onChange={e => setFreight(e.target.value)} placeholder="Não informado" /><span className="print-value">{freight.trim() ? money(numeric(freight)) : 'Não informado'}</span></div><div className="total"><span>Total</span><span>{money(total)}</span></div>{!freight.trim() && <small>Frete não informado; total apenas dos itens.</small>}</section>
      <section className="purchase-signature"><strong>Douglas Amaral</strong><span>Eventos Porto Mais</span><small>Assinatura do responsável pela aprovação</small></section>
    </main>
    <style jsx>{`
      .purchase-page{min-height:100vh;background:#f4f6f9;padding:24px;color:#252536;font-family:Arial,sans-serif}
      .purchase-tools{max-width:850px;margin:0 auto 20px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}.purchase-tools p{width:100%;font-size:14px;color:#555;margin:0;line-height:1.5}
      button{background:#0B3D91;color:white;border:0;border-radius:6px;padding:11px 15px;cursor:pointer;font-weight:bold}.secondary{background:white;color:#0B3D91;border:1px solid #cbd0df}.remove{background:transparent;color:#b21e36;padding:6px;font-size:20px}.add{margin-top:12px}
      .purchase-sheet{max-width:850px;margin:auto;background:white;padding:40px;box-shadow:0 2px 15px #0001;min-height:950px;box-sizing:border-box}header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #0B3D91;padding-bottom:20px;margin-bottom:24px}header img{width:145px;height:auto}header>div{text-align:right}h1{font-size:22px;color:#0B3D91;margin:0 0 10px}header input{max-width:160px;margin-left:auto}
      label{display:block;font-weight:bold;font-size:13px}input,textarea{display:block;box-sizing:border-box;width:100%;font:14px Arial,sans-serif;border:1px solid #ccd0db;border-radius:4px;padding:9px;margin-top:6px;color:#252536;background:#fcfcff}textarea{min-height:70px;resize:vertical}input:focus,textarea:focus{outline:2px solid #9bb9e5}.purchase-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:25px}.wide{grid-column:1/-1}
      .purchase-table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;table-layout:fixed}th{background:#0B3D91;color:white;text-align:left;padding:10px 6px;font-size:12px}th.description{width:43%}th:nth-child(2){width:11%}th:nth-child(3),th:nth-child(4){width:20%}th:last-child{width:6%}td{border-bottom:1px solid #ddd;padding:8px 5px;vertical-align:top;font-size:13px;overflow-wrap:anywhere}td input{padding:8px 4px}td textarea{padding:8px;font-size:13px}td:nth-child(4){padding-top:23px}
      .purchase-summary{width:300px;max-width:100%;margin:20px 0 0 auto}.purchase-summary>div{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:12px 0}.purchase-summary input{width:145px;margin:0}.total{font-size:20px;font-weight:bold;color:#0B3D91;border-top:2px solid #0B3D91;padding-top:12px}.purchase-summary small{font-size:11px;color:#666}.purchase-signature{max-width:350px;margin:95px auto 20px;text-align:center;border-top:1px solid #333;padding-top:12px;display:flex;flex-direction:column;gap:6px}.purchase-signature small{font-size:11px;color:#666}.print-value{display:none}
      @media(max-width:600px){.purchase-page{padding:12px}.purchase-sheet{padding:18px}.purchase-grid{grid-template-columns:1fr}h1{font-size:17px}header img{width:110px}table{min-width:580px}}
      @media print{.purchase-page{background:white;padding:0;font-size:12px}.purchase-tools,.no-print{display:none!important}.purchase-sheet{max-width:none;min-height:0;margin:0;padding:0;box-shadow:none}input,textarea{display:none!important}.print-value{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-weight:normal;margin-top:6px;line-height:1.4}.purchase-grid{grid-template-columns:1fr 1fr;gap:14px}.purchase-table-wrap{overflow:visible}table{min-width:0;width:100%}th{background:#eee!important;color:#222!important;border-top:1px solid #999;border-bottom:1px solid #999}th.description{width:45%}th:nth-child(2){width:11%}th:nth-child(3),th:nth-child(4){width:22%}td:nth-child(4){padding-top:14px}tr{break-inside:avoid}.purchase-summary,.purchase-signature{break-inside:avoid}.purchase-signature{margin-top:75px}header img{width:135px}}
    `}</style><style jsx global>{`@page{size:A4;margin:15mm}@media print{html,body{background:white!important;margin:0!important}}`}</style>
  </div></></AuthGate>;
}
