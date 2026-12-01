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
 const [entidadeNome,setEntidadeNome]=useState('');
 const [entidadeLogo,setEntidadeLogo]=useState('');
 const [mostrarLogo,setMostrarLogo]=useState(true);
 const nomeEntidade=entidade==='Porto Mais'?'Porto Mais':entidade==='FR Brasil'?'FR BRASIL':entidade==='Outra associação'?(entidadeNome.trim()||'Outra associação'):'';
 const logoEntidade=entidade==='Porto Mais'?'/pmais.jpeg':entidade==='FR Brasil'?'/fr-brasil.webp':entidade==='Outra associação'?entidadeLogo:'';
 const [valor,setValor]=useState('');
 const [parcelamento,setParcelamento]=useState('À vista');
 const [modalidade,setModalidade]=useState('Pacote fechado');
 const [observacoes,setObservacoes]=useState('');
 useEffect(()=>setData(hoje()),[]);
 const [aba,setAba]=useState('nova');
 const [historico,setHistorico]=useState([]);
 const [oficinas,setOficinas]=useState([]);
 const [busca,setBusca]=useState('');
 const [salvando,setSalvando]=useState(false);
 const [aviso,setAviso]=useState('');
 const [editandoId,setEditandoId]=useState(null);
 const [atualizadoEm,setAtualizadoEm]=useState(null);
 const carregarDados=async()=>{try{const r=await fetch('/api/autorizacoesreparo');if(r.ok){const j=await r.json();setHistorico(j.autorizacoes||[]);setOficinas(j.oficinas||[]);}}catch(e){console.error(e);}};
 useEffect(()=>{carregarDados();},[]);
 const salvarEImprimir=async()=>{
  setSalvando(true);setAviso('');
  const dados={data,responsavel,oficina,contato,evento,associado,placa,veiculo,ano,forma,formaOutra,entidade,entidadeNome,entidadeLogo,mostrarLogo,valor,parcelamento,modalidade,observacoes};
  if(!placa.trim()&&!oficina.trim()&&!evento.trim()&&!associado.trim()){setAviso('Preencha os dados da autorização antes de imprimir.');setSalvando(false);return;}
  try{const r=await fetch('/api/autorizacoesreparo',{method:editandoId?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(editandoId?{id:editandoId,dados}:dados)});
   if(!r.ok)throw new Error('Não foi possível salvar a autorização.');await carregarDados();setAviso(editandoId?'Alterações salvas automaticamente.':'Autorização salva automaticamente no histórico.');setEditandoId(null);setAtualizadoEm(null);setTimeout(()=>window.print(),150);
  }catch(e){setAviso(e.message||'Erro ao salvar a autorização.');}finally{setSalvando(false);}
 };
 const excluirAutorizacao=async(a)=>{const d=a.dados||{};const identificacao=[d.placa,d.oficina,d.evento&&('Evento '+d.evento)].filter(Boolean).join(' · ')||'esta autorização';if(!window.confirm('Tem certeza que deseja apagar '+identificacao+'? Esta ação não poderá ser desfeita.'))return;try{const r=await fetch('/api/autorizacoesreparo',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:a.id})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Não foi possível apagar a autorização.');await carregarDados();setAviso('Autorização apagada do histórico.');}catch(e){setAviso(e.message||'Erro ao apagar autorização.');}};
 const carregarAutorizacao=(a,modoEdicao=false)=>{const d=a.dados||{};setEditandoId(modoEdicao?a.id:null);setAtualizadoEm(a.atualizado_em||null);setData(d.data||'');setResponsavel(d.responsavel||'');setOficina(d.oficina||'');setContato(d.contato||'');setEvento(d.evento||'');setAssociado(d.associado||'');setPlaca(d.placa||'');setVeiculo(d.veiculo||'');setAno(d.ano||'');setForma(d.forma||'PIX');setFormaOutra(d.formaOutra||'');setEntidade(d.entidade||'Porto Mais');setEntidadeNome(d.entidadeNome||'');setEntidadeLogo(d.entidadeLogo||'');setMostrarLogo(d.mostrarLogo!==false);setValor(d.valor||'');setParcelamento(d.parcelamento||'À vista');setModalidade(d.modalidade||'Pacote fechado');setObservacoes(d.observacoes||'');setAba('nova');setAviso(modoEdicao?'Editando autorização existente. Ao salvar, o sistema registrará a alteração e a data.':'Autorização carregada para consulta e impressão.');};
 const selecionarOficina=(nome)=>{setOficina(nome);const item=oficinas.find(x=>x.nome.toLowerCase()===nome.toLowerCase());if(item)setContato(item.contato||'');};

 const campos=[
  ['Data de emissão',dataBR(data)],['Responsável pela autorização',responsavel],['Oficina',oficina],['Contato da oficina',contato],
  ['Nº do evento',evento],['Associado / proprietário',associado],['Placa',placa],['Marca / modelo',veiculo],['Ano / modelo',ano],
  ['Forma de pagamento',forma === 'Outro' ? (formaOutra || 'Outro') : forma],['Valor total autorizado',dinheiro(valor)],['Parcelamento',parcelamento],['Modalidade da negociação',modalidade]
 ];
 return <AuthGate><div className="repair-root"><MenuPrincipal/><main className="repair-page">
  <div className="repair-heading no-print"><div><Link href="/" className="repair-back">← Início</Link><p className="repair-eyebrow">GESTÃO DE EVENTOS</p><h1>Autorizações de reparo</h1><p>Emita documentos e consulte o histórico de autorizações.</p></div>{aba==='nova' && <div className="repair-heading-actions"><button onClick={salvarEImprimir} disabled={salvando}>{salvando?'Salvando...':'Imprimir / PDF'}</button></div>}</div>
  <div className="repair-tabs no-print"><button className={aba==='nova'?'active':''} onClick={()=>{setAba('nova');setEditandoId(null);setAtualizadoEm(null);setAviso('');}}>Nova autorização</button><button className={aba==='historico'?'active':''} onClick={()=>{setAba('historico');setAviso('');}}>Histórico ({historico.length})</button></div>
  {aviso && <p className="repair-notice no-print">{aviso}</p>}
  {aba==='historico' ? <section className="repair-history no-print"><div className="repair-history-top"><div><h2>Autorizações salvas</h2><p>Consulte, pesquise e imprima documentos anteriores.</p></div><input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar por placa, oficina ou evento..."/></div>
   {historico.filter(a=>{const d=a.dados||{};const q=busca.toLowerCase();return [d.placa,d.oficina,d.evento,d.associado].some(v=>String(v||'').toLowerCase().includes(q));}).length===0 ? <p className="repair-empty">Nenhuma autorização encontrada.</p> :
    historico.filter(a=>{const d=a.dados||{};const q=busca.toLowerCase();return [d.placa,d.oficina,d.evento,d.associado].some(v=>String(v||'').toLowerCase().includes(q));}).map(a=>{const d=a.dados||{};return <article className="repair-history-item" key={a.id}><div><strong>{d.placa||'Sem placa'} · {d.oficina||'Sem oficina'}</strong><span>Evento: {d.evento||'—'} · {d.associado||'—'}</span><small>{d.data?dataBR(d.data):'—'} · {dinheiro(d.valor)}</small>{a.atualizado_em && <small className="repair-updated-tag">Atualizada em {new Date(a.atualizado_em).toLocaleDateString('pt-BR')}</small>}</div><div className="repair-history-buttons"><button className="repair-open-btn" onClick={()=>carregarAutorizacao(a)}>Abrir / imprimir</button><button className="repair-edit-btn" onClick={()=>carregarAutorizacao(a,true)}>Editar</button><button className="repair-delete-btn" onClick={()=>excluirAutorizacao(a)}>Apagar</button></div></article>;})}
  </section> : <><article className="repair-sheet">
   {atualizadoEm && <div className="repair-updated-banner">DOCUMENTO ATUALIZADO EM {new Date(atualizadoEm).toLocaleDateString('pt-BR')}</div>}<header className="repair-header">{mostrarLogo && logoEntidade && <img src={logoEntidade} alt={nomeEntidade || 'Logo da associação'}/> }<div className="repair-title-block"><h2>AUTORIZAÇÃO DE REPARO</h2><label>Data de emissão<input type="date" value={data} onChange={e=>setData(e.target.value)}/><span className="repair-print">{dataBR(data)}</span></label></div><div className="repair-brand-controls no-print"><label>Associação<select value={entidade} onChange={e=>setEntidade(e.target.value)}><option>Porto Mais</option><option>FR Brasil</option><option>Outra associação</option><option>Sem identificação</option></select></label>{entidade==='Outra associação' && <><label>Nome da associação<input value={entidadeNome} onChange={e=>setEntidadeNome(e.target.value)} placeholder="Digite o nome da associação"/></label><label>Logo da associação<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>1500000){setAviso('A logo deve ter no máximo 1,5 MB.');e.target.value='';return;}const reader=new FileReader();reader.onload=()=>setEntidadeLogo(String(reader.result||''));reader.readAsDataURL(file);}}/></label>{entidadeLogo && <img className="repair-custom-logo-preview" src={entidadeLogo} alt="Prévia da logo"/>}</>}<label className="repair-logo-toggle"><input type="checkbox" checked={mostrarLogo} onChange={e=>setMostrarLogo(e.target.checked)}/> Exibir logo e nome no documento</label></div>{mostrarLogo && nomeEntidade && <div className="repair-print repair-company-print">{nomeEntidade}</div>}</header>
   <section className="repair-grid">
    <RepairField label="Responsável pela autorização" value={responsavel} onChange={setResponsavel} placeholder="Nome do responsável"/>
    <label>Oficina / razão social<input list="repair-oficinas" value={oficina} onChange={e=>selecionarOficina(e.target.value)} placeholder="Digite ou selecione uma oficina"/><datalist id="repair-oficinas">{oficinas.map(o=><option key={o.id} value={o.nome}/>)}</datalist><span className="repair-print">{oficina||'—'}</span></label>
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
   <section className="repair-text"><h3>SERVIÇOS E REPAROS AUTORIZADOS</h3><p>Fica autorizada a realização dos reparos no veículo descrito acima pela oficina identificada, conforme orçamento previamente aprovado e condições desta autorização. A negociação aplica-se ao escopo definido para o atendimento, na modalidade selecionada, pelo valor total autorizado de <strong>{dinheiro(valor)}</strong>, abrangendo os itens e serviços acordados no orçamento aprovado. Qualquer serviço, peça ou custo adicional deverá ser previamente submetido à análise e autorização expressa da associação.</p></section>
   <section className="repair-text"><h3>CONDIÇÕES PARA LIBERAÇÃO DO PAGAMENTO</h3><p>O pagamento será efetuado conforme a forma e o parcelamento acordados, após a conclusão dos reparos e o recebimento e conferência dos seguintes documentos e evidências:</p><ul><li>Notas fiscais correspondentes aos serviços e/ou peças, conforme a negociação;</li><li>Termo de entrega devidamente assinado pelo proprietário ou responsável;</li><li>Fotos e evidências do veículo após a conclusão dos reparos;</li><li>Vistoria pós-reparo realizada e aprovada antes da entrega definitiva do veículo.</li></ul></section>
   <section className="repair-text"><h3>OBSERVAÇÕES E OBRIGAÇÕES DA OFICINA</h3><ol><li><strong>Conferência de peças:</strong> no recebimento, conferir modelo, aplicação e estado das peças. Divergências ou avarias devem ser comunicadas imediatamente à associação, antes da instalação.</li><li><strong>Segurança elétrica:</strong> desconectar os cabos da bateria durante soldas e intervenções elétricas ou mecânicas que exijam esse procedimento, observando as recomendações técnicas do fabricante.</li><li><strong>Vistoria pós-reparo:</strong> ao concluir os serviços, contatar a associação para agendamento da vistoria. O veículo não deverá ser entregue definitivamente ao associado ou terceiro antes da inspeção.</li><li><strong>Peças substituídas:</strong> separar, identificar e manter todas as peças retiradas à disposição da associação para conferência e recolhimento.</li></ol></section>
   <label className="repair-observations">Observações adicionais<textarea value={observacoes} onChange={e=>setObservacoes(e.target.value)} placeholder="Prazos, itens específicos, ressalvas ou condições adicionais..."/><span className="repair-print">{observacoes || '—'}</span></label>
   <footer className="repair-signatures"><div><span></span><strong>Responsável pela autorização</strong><small>{mostrarLogo ? (nomeEntidade || '—') : '—'}</small></div><div><span></span><strong>Responsável pela oficina</strong><small>Ciência e concordância</small></div></footer>
   <p className="repair-footer">{mostrarLogo && nomeEntidade ? nomeEntidade+' · ' : ''}Documento de autorização de reparo</p>
  </article>
  <div className="repair-actions no-print"><span>A autorização será salva automaticamente no histórico ao imprimir ou gerar o PDF.</span><div><button onClick={salvarEImprimir} disabled={salvando}>{salvando?'Salvando...':'Imprimir autorização'}</button></div></div>
 </>}
 </main></div>
 <style jsx>{`
 *{box-sizing:border-box}.repair-root{min-height:100vh;background:#f3f6fa;color:#1b2d45;font-family:Inter,Arial,sans-serif}.repair-page{max-width:1120px;margin:auto;padding:28px 22px 48px}.repair-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:20px}.repair-heading h1{margin:5px 0;color:#102f53;font-size:30px}.repair-heading p{color:#718096;font-size:13px}.repair-eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#c93545}.repair-back{color:#55708e;text-decoration:none;font-size:12px}.repair-heading button,.repair-actions button{border:0;border-radius:9px;padding:12px 18px;background:#c93545;color:#fff;font-weight:800;cursor:pointer}.repair-sheet{background:#fff;border:1px solid #e2e9f1;border-radius:14px;padding:38px 44px;box-shadow:0 8px 28px #1736540b} .repair-header{display:flex;justify-content:space-between;align-items:center;gap:20px;border-bottom:2px solid #174b7d;padding-bottom:18px;margin-bottom:22px}.repair-header img{width:145px;height:auto;object-fit:contain}.repair-title-block{text-align:right;margin-left:auto}.repair-header h2{font-size:21px;color:#174b7d;margin:0 0 9px}.repair-header label{max-width:220px;text-align:left}.repair-brand-controls{display:flex;flex-direction:column;gap:7px;min-width:190px}.repair-brand-controls label{display:block;font-size:10px;font-weight:700;color:#42556e}.repair-brand-controls input:not([type=checkbox]),.repair-brand-controls select{width:100%;padding:7px;border:1px solid #d3dce7;border-radius:6px;font:12px Arial;background:#fff;color:#25384f}.repair-brand-controls .repair-logo-toggle{display:flex;align-items:center;gap:6px;font-weight:600}.repair-company-print{font-size:10px;font-weight:700;color:#34465d;text-align:right}.repair-custom-logo-preview{max-width:150px;max-height:70px;object-fit:contain;background:#fff;border:1px solid #dce5ef;border-radius:7px;padding:5px}.repair-extra-payment{margin-top:6px}.repair-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px}.repair-grid label,.repair-observations{display:block;font-size:11px;font-weight:700;color:#42556e;min-width:0}.repair-grid input,.repair-grid select,.repair-observations textarea{width:100%;display:block;margin-top:5px;padding:9px 10px;border:1px solid #d3dce7;border-radius:7px;background:#fff;color:#25384f;font:13px Arial;min-height:38px}.repair-wide{grid-column:1/-1}.repair-text{margin-top:18px}.repair-text h3{font-size:11px;letter-spacing:.5px;color:#174b7d;border-bottom:1px solid #dce5ef;padding-bottom:6px;margin:0 0 8px}.repair-text p,.repair-text li{font-size:10.5px;line-height:1.5;color:#34465d}.repair-text p{margin:0}.repair-text ul,.repair-text ol{margin:6px 0 0;padding-left:19px}.repair-text li{padding:2px 0}.repair-observations{margin-top:16px}.repair-observations textarea{min-height:58px;resize:vertical}.repair-signatures{display:grid;grid-template-columns:1fr 1fr;gap:50px;margin:42px 10px 18px;text-align:center}.repair-signatures div{display:flex;flex-direction:column;gap:4px}.repair-signatures span{border-top:1px solid #52647a;margin-bottom:5px}.repair-signatures strong{font-size:10px;color:#30465f}.repair-signatures small{font-size:9px;color:#718096}.repair-footer{text-align:center;font-size:8px;color:#98a4b3;border-top:1px solid #e7edf3;padding-top:10px}.repair-actions{display:flex;justify-content:space-between;align-items:center;gap:15px;margin:14px 0;color:#728197;font-size:11px}.repair-print{display:none}.repair-heading-actions{display:flex;gap:8px}.repair-tabs{display:flex;gap:8px;margin:0 0 14px}.repair-tabs button,.repair-history-item button,.repair-actions button{border:0;border-radius:8px;padding:10px 14px;background:#e7edf5;color:#173b62;font-weight:700;cursor:pointer}.repair-tabs button.active{background:#123d70;color:#fff}.repair-notice{background:#eaf4ff;border:1px solid #c8dff7;color:#174b7d;padding:10px 14px;border-radius:8px;font-size:12px}.repair-history{background:#fff;border:1px solid #e2e9f1;border-radius:14px;padding:22px;box-shadow:0 8px 28px #1736540b}.repair-history-top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px}.repair-history-top h2{margin:0;color:#123d70;font-size:19px}.repair-history-top p{margin:5px 0 0;color:#718096;font-size:12px}.repair-history-top input{max-width:340px;width:100%;padding:11px;border:1px solid #d3dce7;border-radius:8px}.repair-history-buttons{display:flex;gap:7px}.repair-updated-tag{color:#a45a00!important;font-weight:700}.repair-updated-banner{margin:0 0 12px;padding:8px 12px;border:1px solid #e8c98e;background:#fff7e8;color:#8b5700;text-align:center;font-size:10px;font-weight:800;letter-spacing:.5px}.repair-history-item{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-top:1px solid #e8edf3}.repair-history-item div{display:flex;flex-direction:column;gap:4px}.repair-history-item strong{font-size:13px;color:#1b3553}.repair-history-item span,.repair-history-item small{font-size:11px;color:#718096}.repair-empty{padding:25px;text-align:center;color:#718096;font-size:13px}.repair-heading-actions{display:flex;gap:8px}.repair-heading-actions button{border:0;border-radius:9px;padding:12px 16px;background:#c93545;color:#fff;font-weight:800;cursor:pointer}
 @media(max-width:650px){.repair-page{padding:18px 10px 30px}.repair-heading{align-items:flex-start;flex-direction:column}.repair-heading-actions,.repair-history-top{width:100%;flex-direction:column;align-items:stretch}.repair-heading-actions button{width:100%}.repair-history{padding:15px}.repair-history-item{align-items:flex-start;flex-direction:column}.repair-history-item button{width:100%}.repair-history-buttons{width:100%}.repair-sheet{padding:20px 16px} .repair-header img{width:100px}.repair-header h2{font-size:16px}.repair-brand-controls{width:100%;min-width:0}.repair-title-block{margin-left:0}.repair-grid{grid-template-columns:1fr}.repair-wide{grid-column:auto}.repair-signatures{gap:22px;margin:32px 0 16px}.repair-actions{align-items:stretch;flex-direction:column}.repair-actions button{width:100%}}
 @media print{@page{size:A4 portrait;margin:8mm}html,body{height:auto!important;min-height:0!important;background:#fff!important;margin:0!important;padding:0!important;overflow:visible!important}.repair-root,.repair-page{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important}.menu-wrap,.repair-heading,.repair-actions,.no-print{display:none!important}.repair-sheet{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;break-after:avoid-page!important;page-break-after:avoid!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:0!important}.repair-header{padding-bottom:8px!important;margin-bottom:12px!important} .repair-header img{width:105px!important}.repair-header h2{font-size:17px!important}.repair-brand-controls{display:none!important}.repair-title-block{margin-left:auto}.repair-company-print{display:block!important}.repair-grid{gap:7px 12px!important}.repair-grid input,.repair-grid select,.repair-observations textarea{display:none!important}.repair-print{display:block!important;font-size:10px!important;font-weight:400!important;color:#26384d!important;margin-top:3px!important;white-space:pre-wrap;overflow-wrap:anywhere}.repair-text{margin-top:10px!important;break-inside:avoid;page-break-inside:avoid}.repair-text p,.repair-text li{font-size:8.7px!important;line-height:1.3!important}.repair-text h3{font-size:9px!important}.repair-observations textarea{display:none!important}.repair-signatures{margin:20px 10px 8px!important;break-inside:avoid;page-break-inside:avoid}.repair-footer{font-size:7px!important;margin-bottom:0!important}button{display:none!important}}
 /* Refinamento visual da autorização: mais respiro, hierarquia e leitura */
 .repair-sheet{padding:46px 52px}
 .repair-header{gap:28px;padding-bottom:24px;margin-bottom:30px}
 .repair-header img{width:158px}
 .repair-header h2{font-size:23px;letter-spacing:.6px}
 .repair-grid{gap:20px 24px}
 .repair-grid label,.repair-observations{font-size:12px;line-height:1.45}
 .repair-grid input,.repair-grid select,.repair-observations textarea{margin-top:8px;padding:12px 13px;min-height:44px;border-radius:8px}
 .repair-text{margin-top:26px}
 .repair-text h3{font-size:12px;letter-spacing:.7px;padding-bottom:9px;margin-bottom:12px}
 .repair-text p,.repair-text li{font-size:11.5px;line-height:1.65}
 .repair-text ul,.repair-text ol{margin-top:9px;padding-left:22px}
 .repair-text li{padding:4px 0}
 .repair-observations{margin-top:24px}
 .repair-observations textarea{min-height:88px}
 .repair-signatures{gap:72px;margin:54px 18px 26px}
 .repair-signatures strong{font-size:11px}
 .repair-signatures small{font-size:10px}
 .repair-footer{font-size:9px;padding-top:14px}
 @media print{
  @page{size:A4 portrait;margin:13mm}
  .repair-sheet{padding:0!important}
  .repair-header{gap:20px!important;padding-bottom:15px!important;margin-bottom:20px!important}
  .repair-header img{width:125px!important}
  .repair-header h2{font-size:19px!important}
  .repair-grid{gap:13px 18px!important}
  .repair-grid label{font-size:10.5px!important;line-height:1.4!important}
  .repair-print{font-size:10.5px!important;line-height:1.45!important}
  .repair-text{margin-top:19px!important;break-inside:auto!important;page-break-inside:auto!important}
  .repair-text h3{font-size:10.5px!important;padding-bottom:7px!important;margin-bottom:9px!important}
  .repair-text p,.repair-text li{font-size:10px!important;line-height:1.5!important}
  .repair-text li{padding:2px 0!important}
  .repair-observations{margin-top:18px!important}
  .repair-signatures{gap:54px!important;margin:40px 14px 20px!important}
  .repair-signatures strong{font-size:10px!important}
  .repair-signatures small{font-size:9px!important}
  .repair-footer{font-size:8px!important;padding-top:10px!important}
 }

 /* Evita duplicidade na tela: o valor alternativo só existe para impressão */
 @media screen{
  .repair-sheet .repair-print{display:none!important}
  .repair-sheet .repair-grid label{display:block}
 }
 @media print{
  .repair-sheet .repair-grid input,.repair-sheet .repair-grid select{display:none!important}
  .repair-sheet .repair-grid .repair-print{display:block!important}
 }
 /* Ações do histórico e apresentação em blocos */
 .repair-history-buttons{display:flex;gap:9px;flex-wrap:wrap;align-items:center}
 .repair-history-buttons button{white-space:nowrap;min-width:108px}
 .repair-history-buttons .repair-open-btn{background:#174b7d;color:#fff}
 .repair-history-buttons .repair-edit-btn{background:#e7edf5;color:#173b62}
 .repair-history-buttons .repair-delete-btn{background:#fff0f0;color:#b42332;border:1px solid #f1c5ca}
 .repair-grid label,.repair-observations{background:#f5f8fc;border:1px solid #e1e8f0;border-radius:10px;padding:12px 14px;color:#253e5a;font-weight:800;line-height:1.45}
 .repair-grid input,.repair-grid select,.repair-observations textarea{background:#fff}
 .repair-print{font-weight:700}
 @media(max-width:650px){.repair-history-buttons{width:100%;display:grid;grid-template-columns:1fr 1fr}.repair-history-buttons button{min-width:0}.repair-history-buttons .repair-delete-btn{grid-column:1/-1}}
 @media print{
  .repair-grid label,.repair-observations{display:block!important;background:#f4f7fb!important;border:1px solid #dce5ef!important;border-radius:7px!important;padding:8px 10px!important;font-size:9.5px!important;font-weight:800!important;color:#29445f!important;break-inside:avoid;page-break-inside:avoid}
  .repair-print{display:block!important;font-size:10.5px!important;line-height:1.5!important;font-weight:700!important;color:#1c3048!important;margin-top:7px!important;padding-top:6px!important;border-top:1px solid #dbe3ec!important;white-space:pre-wrap;overflow-wrap:anywhere}
 }
 `}</style>
 </AuthGate>;
}
