'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dataBR = v => v ? String(v).split('-').reverse().join('/') : '—';
const dinheiro = v => { const n = Number(String(v || '').replace(/\./g,'').replace(',','.')); return Number.isFinite(n) ? n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : 'R$ 0,00'; };

function RepairField({label,value,onChange,placeholder='',type='text',wide=false}) {
 return <label className={wide?'repair-wide':''}>{label}<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/><span className="repair-print">{value || '—'}</span></label>;
}

export default function AutorizacoesReparo() {
 const [data,setData]=useState('');
 const [responsavel,setResponsavel]=useState('');
 const [oficina,setOficina]=useState('');
 const [contato,setContato]=useState('');
 const [evento,setEvento]=useState('');
 const [associado,setAssociado]=useState('');
 const [placa,setPlaca]=useState('');
 const [veiculo,setVeiculo]=useState('');
 const [ano,setAno]=useState('');
 const [forma,setForma]=useState('PIX');
 const [formaOutra,setFormaOutra]=useState('');
 const [entidade,setEntidade]=useState('Porto Mais');
 const [mostrarLogo,setMostrarLogo]=useState(true);
 const [valor,setValor]=useState('');
 const [parcelamento,setParcelamento]=useState('À vista');
 const [modalidade,setModalidade]=useState('Pacote fechado');
 const [observacoes,setObservacoes]=useState('');
 useEffect(()=>setData(hoje()),[]);
 const campos=[
  ['Data de emissão',dataBR(data)],['Responsável pela autorização',responsavel],['Oficina',oficina],['Contato da oficina',contato],
  ['Nº do evento',evento],['Associado / proprietário',associado],['Placa',placa],['Marca / modelo',veiculo],['Ano / modelo',ano],
  ['Forma de pagamento',forma === 'Outro' ? (formaOutra || 'Outro') : forma],['Valor total autorizado',dinheiro(valor)],['Parcelamento',parcelamento],['Modalidade da negociação',modalidade]
 ];
 return <AuthGate><div className="repair-root"><MenuPrincipal/><main className="repair-page">
  <div className="repair-heading no-print"><div><Link href="/" className="repair-back">← Início</Link><p className="repair-eyebrow">GESTÃO DE EVENTOS</p><h1>Autorização de reparo</h1><p>Preencha os dados da negociação e imprima o documento para a oficina.</p></div><button onClick={()=>window.print()}>Imprimir / PDF</button></div>
  <article className="repair-sheet">
   <header className="repair-header">{mostrarLogo && <img src="/pmais.jpeg" alt="Porto Mais"/>}<div className="repair-title-block"><h2>AUTORIZAÇÃO DE REPARO</h2><label>Data de emissão<input type="date" value={data} onChange={e=>setData(e.target.value)}/><span className="repair-print">{dataBR(data)}</span></label></div><div className="repair-brand-controls no-print"><label>Empresa / associação<input value={entidade} onChange={e=>setEntidade(e.target.value)} placeholder="Nome da empresa ou associação"/></label><label className="repair-logo-toggle"><input type="checkbox" checked={mostrarLogo} onChange={e=>setMostrarLogo(e.target.checked)}/> Exibir logo Porto Mais</label></div><div className="repair-print repair-company-print">{entidade || '—'}</div></header>
   <section className="repair-grid">
    <RepairField label="Responsável pela autorização" value={responsavel} onChange={setResponsavel} placeholder="Nome do responsável"/>
    <RepairField label="Oficina / razão social" value={oficina} onChange={setOficina} placeholder="Nome da oficina"/>
    <RepairField label="Contato da oficina" value={contato} onChange={setContato} placeholder="Telefone ou e-mail"/>
    <RepairField label="Número do evento" value={evento} onChange={setEvento} placeholder="Identificação do evento"/>
    <RepairField label="Associado / proprietário" value={associado} onChange={setAssociado} placeholder="Nome completo"/>
    <RepairField label="Placa" value={placa} onChange={v=>setPlaca(v.toUpperCase())} placeholder="ABC1D23"/>
    <RepairField label="Marca / modelo" value={veiculo} onChange={setVeiculo} placeholder="Marca e modelo"/>
    <RepairField label="Ano / modelo" value={ano} onChange={setAno} placeholder="2022/2023"/>
    <label>Forma de pagamento<select value={forma} onChange={e=>setForma(e.target.value)}>{['PIX','Transferência','Boleto','Hinova','Lumen','Factory','Cartão','A combinar','Outro'].map(x=><option key={x}>{x}</option>)}</select>{forma === 'Outro' && <input className="repair-extra-payment" value={formaOutra} onChange={e=>setFormaOutra(e.target.value)} placeholder="Informe o nome"/>}<span className="repair-print">{forma === 'Outro' ? (formaOutra || 'Outro') : forma}</span></label>
    <RepairField label="Valor total autorizado (R$)" value={valor} onChange={setValor} placeholder="0,00"/>
    <label>Parcelamento<select value={parcelamento} onChange={e=>setParcelamento(e.target.value)}>{['À vista','2x','3x','4x','5x','6x','Conforme negociação'].map(x=><option key={x}>{x}</option>)}</select><span className="repair-print">{parcelamento}</span></label>
    <label className="repair-wide">Modalidade da negociação<select value={modalidade} onChange={e=>setModalidade(e.target.value)}><option>Pacote fechado</option><option>Mão de obra com peças fornecidas pela associação</option><option>Composição mista conforme orçamento aprovado</option><option>Conforme orçamento aprovado</option></select><span className="repair-print">{modalidade}</span></label>
   </section>
   <section className="repair-text"><h3>NEGOCIAÇÃO E ESCOPO AUTORIZADO</h3><p>Fica autorizada a realização dos reparos no veículo descrito acima pela oficina identificada, conforme orçamento previamente aprovado e condições desta autorização. A negociação aplica-se ao escopo definido para o atendimento, na modalidade selecionada, pelo valor total autorizado de <strong>{dinheiro(valor)}</strong>, abrangendo os itens e serviços acordados no orçamento aprovado. Qualquer serviço, peça ou custo adicional deverá ser previamente submetido à análise e autorização expressa da associação.</p></section>
   <section className="repair-text"><h3>CONDIÇÕES PARA LIBERAÇÃO DO PAGAMENTO</h3><p>O pagamento será efetuado conforme a forma e o parcelamento acordados, após a conclusão dos reparos e o recebimento e conferência dos seguintes documentos e evidências:</p><ul><li>Notas fiscais correspondentes aos serviços e/ou peças, conforme a negociação;</li><li>Termo de entrega devidamente assinado pelo proprietário ou responsável;</li><li>Fotos e evidências do veículo após a conclusão dos reparos;</li><li>Vistoria pós-reparo realizada e aprovada antes da entrega definitiva do veículo.</li></ul></section>
   <section className="repair-text"><h3>OBSERVAÇÕES E OBRIGAÇÕES DA OFICINA</h3><ol><li><strong>Conferência de peças:</strong> no recebimento, conferir modelo, aplicação e estado das peças. Divergências ou avarias devem ser comunicadas imediatamente à associação, antes da instalação.</li><li><strong>Segurança elétrica:</strong> desconectar os cabos da bateria durante soldas e intervenções elétricas ou mecânicas que exijam esse procedimento, observando as recomendações técnicas do fabricante.</li><li><strong>Vistoria pós-reparo:</strong> ao concluir os serviços, contatar a associação para agendamento da vistoria. O veículo não deverá ser entregue definitivamente ao associado ou terceiro antes da inspeção.</li><li><strong>Peças substituídas:</strong> separar, identificar e manter todas as peças retiradas à disposição da associação para conferência e recolhimento.</li></ol></section>
   <label className="repair-observations">Observações adicionais<textarea value={observacoes} onChange={e=>setObservacoes(e.target.value)} placeholder="Prazos, itens específicos, ressalvas ou condições adicionais..."/><span className="repair-print">{observacoes || '—'}</span></label>
   <footer className="repair-signatures"><div><span></span><strong>Responsável pela autorização</strong><small>{entidade || '—'}</small></div><div><span></span><strong>Responsável pela oficina</strong><small>Ciência e concordância</small></div></footer>
   <p className="repair-footer">{entidade || 'Documento de autorização de reparo'} · Documento de autorização de reparo</p>
  </article>
  <div className="repair-actions no-print"><span>Os campos são preenchidos na tela e exibidos no documento impresso.</span><button onClick={()=>window.print()}>Imprimir autorização</button></div>
 </main></div>
 <style jsx>{`
 *{box-sizing:border-box}.repair-root{min-height:100vh;background:#f3f6fa;color:#1b2d45;font-family:Inter,Arial,sans-serif}.repair-page{max-width:1120px;margin:auto;padding:28px 22px 48px}.repair-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:20px}.repair-heading h1{margin:5px 0;color:#102f53;font-size:30px}.repair-heading p{color:#718096;font-size:13px}.repair-eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#c93545}.repair-back{color:#55708e;text-decoration:none;font-size:12px}.repair-heading button,.repair-actions button{border:0;border-radius:9px;padding:12px 18px;background:#c93545;color:#fff;font-weight:800;cursor:pointer}.repair-sheet{background:#fff;border:1px solid #e2e9f1;border-radius:14px;padding:38px 44px;box-shadow:0 8px 28px #1736540b} .repair-header{display:flex;justify-content:space-between;align-items:center;gap:20px;border-bottom:2px solid #174b7d;padding-bottom:18px;margin-bottom:22px}.repair-header img{width:145px;height:auto;object-fit:contain}.repair-title-block{text-align:right;margin-left:auto}.repair-header h2{font-size:21px;color:#174b7d;margin:0 0 9px}.repair-header label{max-width:220px;text-align:left}.repair-brand-controls{display:flex;flex-direction:column;gap:7px;min-width:190px}.repair-brand-controls label{display:block;font-size:10px;font-weight:700;color:#42556e}.repair-brand-controls input:not([type=checkbox]){width:100%;padding:7px;border:1px solid #d3dce7;border-radius:6px;font:12px Arial}.repair-brand-controls .repair-logo-toggle{display:flex;align-items:center;gap:6px;font-weight:600}.repair-company-print{font-size:10px;font-weight:700;color:#34465d;text-align:right}.repair-extra-payment{margin-top:6px}.repair-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px}.repair-grid label,.repair-observations{display:block;font-size:11px;font-weight:700;color:#42556e;min-width:0}.repair-grid input,.repair-grid select,.repair-observations textarea{width:100%;display:block;margin-top:5px;padding:9px 10px;border:1px solid #d3dce7;border-radius:7px;background:#fff;color:#25384f;font:13px Arial;min-height:38px}.repair-wide{grid-column:1/-1}.repair-text{margin-top:18px}.repair-text h3{font-size:11px;letter-spacing:.5px;color:#174b7d;border-bottom:1px solid #dce5ef;padding-bottom:6px;margin:0 0 8px}.repair-text p,.repair-text li{font-size:10.5px;line-height:1.5;color:#34465d}.repair-text p{margin:0}.repair-text ul,.repair-text ol{margin:6px 0 0;padding-left:19px}.repair-text li{padding:2px 0}.repair-observations{margin-top:16px}.repair-observations textarea{min-height:58px;resize:vertical}.repair-signatures{display:grid;grid-template-columns:1fr 1fr;gap:50px;margin:42px 10px 18px;text-align:center}.repair-signatures div{display:flex;flex-direction:column;gap:4px}.repair-signatures span{border-top:1px solid #52647a;margin-bottom:5px}.repair-signatures strong{font-size:10px;color:#30465f}.repair-signatures small{font-size:9px;color:#718096}.repair-footer{text-align:center;font-size:8px;color:#98a4b3;border-top:1px solid #e7edf3;padding-top:10px}.repair-actions{display:flex;justify-content:space-between;align-items:center;gap:15px;margin:14px 0;color:#728197;font-size:11px}.repair-print{display:none}
 @media(max-width:650px){.repair-page{padding:18px 10px 30px}.repair-heading{align-items:flex-start;flex-direction:column}.repair-sheet{padding:20px 16px} .repair-header img{width:100px}.repair-header h2{font-size:16px}.repair-brand-controls{width:100%;min-width:0}.repair-title-block{margin-left:0}.repair-grid{grid-template-columns:1fr}.repair-wide{grid-column:auto}.repair-signatures{gap:22px;margin:32px 0 16px}.repair-actions{align-items:stretch;flex-direction:column}.repair-actions button{width:100%}}
 @media print{@page{size:A4 portrait;margin:8mm}html,body{height:auto!important;min-height:0!important;background:#fff!important;margin:0!important;padding:0!important;overflow:visible!important}.repair-root,.repair-page{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important}.menu-wrap,.repair-heading,.repair-actions,.no-print{display:none!important}.repair-sheet{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;break-after:avoid-page!important;page-break-after:avoid!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:0!important}.repair-header{padding-bottom:8px!important;margin-bottom:12px!important} .repair-header img{width:105px!important}.repair-header h2{font-size:17px!important}.repair-brand-controls{display:none!important}.repair-title-block{margin-left:auto}.repair-company-print{display:block!important}.repair-grid{gap:7px 12px!important}.repair-grid input,.repair-grid select,.repair-observations textarea{display:none!important}.repair-print{display:block!important;font-size:10px!important;font-weight:400!important;color:#26384d!important;margin-top:3px!important;white-space:pre-wrap;overflow-wrap:anywhere}.repair-text{margin-top:10px!important;break-inside:avoid;page-break-inside:avoid}.repair-text p,.repair-text li{font-size:8.7px!important;line-height:1.3!important}.repair-text h3{font-size:9px!important}.repair-observations textarea{display:none!important}.repair-signatures{margin:20px 10px 8px!important;break-inside:avoid;page-break-inside:avoid}.repair-footer{font-size:7px!important;margin-bottom:0!important}button{display:none!important}}
 `}</style>
 </AuthGate>;
}
