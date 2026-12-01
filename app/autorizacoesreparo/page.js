'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AuthGate from '../components/AuthGate';
import MenuPrincipal from '../components/MenuPrincipal';

const FR_BRASIL_LOGO='data:image/webp;base64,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';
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
 const logoEntidade=entidade==='Porto Mais'?'/pmais.jpeg':entidade==='FR Brasil'?FR_BRASIL_LOGO:entidade==='Outra associação'?entidadeLogo:'';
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
    <div className="repair-field-group">
     <h3>IDENTIFICAÇÃO DA AUTORIZAÇÃO</h3>
     <div className="repair-field-pair">
      <RepairField label="Responsável pela autorização" value={responsavel} onChange={setResponsavel} placeholder="Nome do responsável"/>
      <label>Oficina / razão social<input list="repair-oficinas" value={oficina} onChange={e=>selecionarOficina(e.target.value)} placeholder="Digite ou selecione uma oficina"/><datalist id="repair-oficinas">{oficinas.map(o=><option key={o.id} value={o.nome}/>)}</datalist><span className="repair-print">{oficina||'—'}</span></label>
      <RepairField label="Contato da oficina" value={contato} onChange={setContato} placeholder="Telefone ou e-mail"/>
      <RepairField label="Número do evento" value={evento} onChange={setEvento} placeholder="Identificação do evento"/>
      <div className="repair-field-full"><RepairField label="Associado / proprietário" value={associado} onChange={setAssociado} placeholder="Nome completo"/></div>
     </div>
    </div>
    <div className="repair-field-group">
     <h3>DADOS DO VEÍCULO</h3>
     <div className="repair-field-vehicle">
      <RepairField label="Placa" value={placa} onChange={v=>setPlaca(v.toUpperCase())} placeholder="ABC1D23"/>
      <RepairField label="Marca / modelo" value={veiculo} onChange={setVeiculo} placeholder="Marca e modelo"/>
      <RepairField label="Ano / modelo" value={ano} onChange={setAno} placeholder="2022/2023"/>
     </div>
    </div>
    <div className="repair-field-group">
     <h3>CONDIÇÕES FINANCEIRAS</h3>
     <div className="repair-field-finance">
      <label>Forma de pagamento<select value={forma} onChange={e=>setForma(e.target.value)}>{['PIX','Transferência','Boleto','Hinova','Lumen','Factory','Cartão','A combinar','Outro'].map(x=><option key={x}>{x}</option>)}</select>{forma === 'Outro' && <input className="repair-extra-payment" value={formaOutra} onChange={e=>setFormaOutra(e.target.value)} placeholder="Informe o nome"/>}<span className="repair-print">{forma === 'Outro' ? (formaOutra || 'Outro') : forma}</span></label>
      <RepairField label="Valor total autorizado (R$)" value={valor} onChange={setValor} placeholder="0,00"/>
      <label>Parcelamento<select value={parcelamento} onChange={e=>setParcelamento(e.target.value)}>{['À vista','2x','3x','4x','5x','6x','Conforme negociação'].map(x=><option key={x}>{x}</option>)}</select><span className="repair-print">{parcelamento}</span></label>
     </div>
     <div className="repair-field-modality">
      <label>Modalidade da negociação<select value={modalidade} onChange={e=>setModalidade(e.target.value)}><option>Pacote fechado</option><option>Mão de obra com peças fornecidas pela associação</option><option>Composição mista conforme orçamento aprovado</option><option>Conforme orçamento aprovado</option></select><span className="repair-print">{modalidade}</span></label>
     </div>
    </div>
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
*{box-sizing:border-box}
.repair-root{min-height:100vh;background:#f2f5f9;color:#20344d;font-family:Inter,Arial,sans-serif}
.repair-page{max-width:1120px;margin:auto;padding:30px 24px 52px}
.repair-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:22px}
.repair-heading h1{margin:5px 0;color:#12385f;font-size:30px;letter-spacing:-.5px}
.repair-heading p{color:#718096;font-size:13px}.repair-eyebrow{font-size:10px;letter-spacing:1.5px;font-weight:800;color:#c93545}
.repair-back{color:#55708e;text-decoration:none;font-size:12px}.repair-heading-actions{display:flex;gap:8px}
.repair-heading-actions button,.repair-actions button{border:0;border-radius:8px;padding:12px 18px;background:#c93545;color:#fff;font-weight:800;cursor:pointer}
.repair-tabs{display:flex;gap:8px;margin:0 0 16px}.repair-tabs button,.repair-history-item button{border:0;border-radius:8px;padding:10px 15px;background:#e5ebf2;color:#24415f;font-weight:700;cursor:pointer}
.repair-tabs button.active{background:#153f6b;color:#fff}.repair-notice{padding:11px 14px;border:1px solid #c8dff7;border-radius:8px;background:#eaf4ff;color:#174b7d;font-size:12px}
.repair-sheet{padding:34px 40px;background:#fff;border:1px solid #dfe7ef;border-radius:14px;box-shadow:0 8px 28px #1736540b}
.repair-header{display:grid;grid-template-columns:150px minmax(0,1fr);grid-template-areas:"logo title" "settings settings";align-items:center;gap:18px 28px;padding:20px 22px;margin:0 0 28px;border:1px solid #dce5ef;border-top:5px solid #174b7d;border-radius:11px;background:#f8fbff}
.repair-header>img{grid-area:logo;width:140px;max-height:90px;object-fit:contain;justify-self:center}
.repair-title-block{grid-area:title;display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin:0}
.repair-title-block h2{margin:0;color:#153d67;font-size:24px;line-height:1.2;letter-spacing:.6px;font-weight:900}
.repair-title-block>label{display:flex;align-items:center;gap:10px;width:auto;margin:0;padding:7px 10px;border:1px solid #dce5ef;border-radius:7px;background:#fff;color:#5b6e83;font-size:10px;font-weight:800}
.repair-title-block input{width:135px;min-height:0;margin:0;padding:5px 7px;border:1px solid #dce5ef;border-radius:5px;color:#203a58;font-size:11px}
.repair-brand-controls{grid-area:settings;display:flex;align-items:flex-end;flex-wrap:wrap;gap:12px 16px;width:100%;min-width:0;margin:0;padding:13px 15px;border:1px solid #e3eaf2;border-radius:9px;background:#f1f5fa}
.repair-brand-controls>label{flex:1 1 180px;min-width:150px;margin:0;color:#40566f;font-size:10px;font-weight:700}
.repair-brand-controls input:not([type=checkbox]),.repair-brand-controls select{width:100%;min-height:36px;margin-top:5px;padding:8px 10px;border:1px solid #d3dce7;border-radius:6px;background:#fff;color:#25384f;font-size:11px}
.repair-brand-controls .repair-logo-toggle{display:flex;align-items:center;gap:8px;flex:0 1 220px;min-height:36px}
.repair-brand-controls .repair-logo-toggle input{width:16px;height:16px}.repair-custom-logo-preview{align-self:center;max-width:115px;max-height:54px;object-fit:contain}
.repair-company-print{display:none}
.repair-grid{display:flex;flex-direction:column;gap:22px}.repair-field-group{min-width:0}
.repair-field-group>h3,.repair-text h3{margin:0 0 13px;padding:0 0 9px;border-bottom:1px solid #dce5ef;color:#174b7d;font-size:11px;font-weight:800;letter-spacing:.8px}
.repair-field-pair,.repair-field-vehicle,.repair-field-finance{display:grid;align-items:stretch;gap:14px 16px}
.repair-field-pair{grid-template-columns:repeat(2,minmax(0,1fr))}
.repair-field-vehicle,.repair-field-finance{grid-template-columns:repeat(3,minmax(0,1fr))}
.repair-field-full{grid-column:1/-1;min-width:0}.repair-field-modality{margin-top:14px}
.repair-grid label,.repair-observations{display:block;min-width:0;padding:12px 13px;border:1px solid #e0e7ef;border-radius:9px;background:#f6f8fb;color:#344b65;font-size:11px;line-height:1.4;font-weight:750}
.repair-grid label>input,.repair-grid label>select,.repair-observations textarea{display:block;width:100%;min-width:0;min-height:42px;margin-top:7px;padding:10px 11px;border:1px solid #cfd9e5;border-radius:7px;background:#fff;color:#243b55;font:13px Arial,sans-serif;outline:none}
.repair-grid label>input:focus,.repair-grid label>select:focus,.repair-observations textarea:focus{border-color:#4b7eae;box-shadow:0 0 0 3px #174b7d16}
.repair-extra-payment{margin-top:7px}.repair-text{margin-top:24px}
.repair-text h3{font-size:11px;margin-bottom:9px}.repair-text p,.repair-text li{font-size:10.5px;line-height:1.55;color:#34465d}
.repair-text p{margin:0}.repair-text ul,.repair-text ol{margin:7px 0 0;padding-left:20px}.repair-text li{padding:2px 0}
.repair-observations{margin-top:20px}.repair-observations textarea{min-height:78px;resize:vertical}
.repair-signatures{display:grid;grid-template-columns:1fr 1fr;gap:64px;margin:48px 16px 22px;text-align:center}
.repair-signatures div{display:flex;flex-direction:column;gap:4px}.repair-signatures span{margin-bottom:5px;border-top:1px solid #52647a}
.repair-signatures strong{font-size:10px;color:#30465f}.repair-signatures small{font-size:9px;color:#718096}
.repair-footer{padding-top:11px;border-top:1px solid #e7edf3;text-align:center;font-size:8px;color:#98a4b3}
.repair-actions{display:flex;justify-content:space-between;align-items:center;gap:15px;margin:14px 0;color:#728197;font-size:11px}.repair-print{display:none}
.repair-history{padding:22px;background:#fff;border:1px solid #e2e9f1;border-radius:14px;box-shadow:0 8px 28px #1736540b}
.repair-history-top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px}
.repair-history-top h2{margin:0;color:#123d70;font-size:19px}.repair-history-top p{margin:5px 0 0;color:#718096;font-size:12px}
.repair-history-top input{width:100%;max-width:340px;padding:11px;border:1px solid #d3dce7;border-radius:8px}
.repair-history-item{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:15px 0;border-top:1px solid #e8edf3}
.repair-history-item>div:first-child{display:flex;flex-direction:column;gap:4px;min-width:0}
.repair-history-item strong{font-size:13px;color:#1b3553}.repair-history-item span,.repair-history-item small{font-size:11px;color:#718096}
.repair-history-buttons{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.repair-history-buttons button{white-space:nowrap;min-width:100px}
.repair-history-buttons .repair-open-btn{background:#174b7d;color:#fff}.repair-history-buttons .repair-edit-btn{background:#e7edf5;color:#173b62}
.repair-history-buttons .repair-delete-btn{background:#fff0f0;color:#b42332;border:1px solid #f1c5ca}
.repair-updated-tag{color:#a45a00!important;font-weight:700}.repair-updated-banner{margin:0 0 12px;padding:8px 12px;border:1px solid #e8c98e;background:#fff7e8;color:#8b5700;text-align:center;font-size:10px;font-weight:800}
.repair-empty{padding:25px;text-align:center;color:#718096;font-size:13px}
@media(max-width:760px){
.repair-page{padding:20px 12px 34px}.repair-heading{align-items:flex-start;flex-direction:column}
.repair-heading-actions,.repair-history-top{width:100%;flex-direction:column;align-items:stretch}.repair-heading-actions button{width:100%}
.repair-sheet{padding:18px 14px}.repair-header{grid-template-columns:1fr;grid-template-areas:"logo" "title" "settings";text-align:center;padding:16px 12px;gap:13px}
.repair-header>img{width:125px;max-height:75px}.repair-title-block{align-items:center}.repair-title-block h2{font-size:20px}
.repair-brand-controls{align-items:stretch;flex-direction:column}.repair-brand-controls>label{width:100%;min-width:0}
.repair-field-pair,.repair-field-vehicle,.repair-field-finance{grid-template-columns:minmax(0,1fr)}.repair-field-full{grid-column:auto}
.repair-history{padding:15px}.repair-history-item{align-items:flex-start;flex-direction:column}
.repair-history-buttons{width:100%;display:grid;grid-template-columns:1fr 1fr}.repair-history-buttons button{width:100%;min-width:0}
.repair-history-buttons .repair-delete-btn{grid-column:1/-1}.repair-actions{align-items:stretch;flex-direction:column}
.repair-actions button{width:100%}.repair-signatures{gap:22px;margin:32px 0 16px}
}
@media print{
@page{size:A4 portrait;margin:11mm}
html,body{background:#fff!important;margin:0!important;padding:0!important}
.repair-root,.repair-page{min-height:0!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important;background:#fff!important}
.menu-wrap,.repair-heading,.repair-tabs,.repair-actions,.no-print{display:none!important}
.repair-sheet{padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}
.repair-header{grid-template-columns:115px minmax(0,1fr)!important;grid-template-areas:"logo title"!important;gap:14px!important;padding:0 0 13px!important;margin:0 0 16px!important;border:0!important;border-bottom:2px solid #174b7d!important;border-radius:0!important;background:#fff!important}
.repair-header>img{width:105px!important;max-height:70px!important}.repair-title-block{align-items:flex-start!important}
.repair-title-block h2{font-size:18px!important}.repair-title-block>label{padding:0!important;border:0!important;background:transparent!important}
.repair-title-block input{display:none!important}.repair-brand-controls{display:none!important}
.repair-company-print{display:block!important;text-align:right;font-size:9px;font-weight:700;color:#34465d}
.repair-grid{gap:13px!important}.repair-field-pair,.repair-field-vehicle,.repair-field-finance{gap:8px 10px!important}
.repair-field-group>h3{margin-bottom:7px!important;padding-bottom:5px!important;font-size:9px!important}
.repair-grid label,.repair-observations{padding:7px 8px!important;background:#f5f7fa!important;border:1px solid #dce5ef!important;font-size:9px!important;break-inside:avoid;page-break-inside:avoid}
.repair-grid input,.repair-grid select,.repair-observations textarea{display:none!important}
.repair-print{display:block!important;margin-top:5px!important;padding-top:5px!important;border-top:1px solid #dbe3ec!important;color:#1c3048!important;font-size:9.5px!important;font-weight:700!important;white-space:pre-wrap;overflow-wrap:anywhere}
.repair-text{margin-top:13px!important}.repair-text h3{font-size:9px!important;margin-bottom:6px!important;padding-bottom:5px!important}
.repair-text p,.repair-text li{font-size:8.5px!important;line-height:1.35!important}
.repair-signatures{gap:45px!important;margin:28px 12px 14px!important}.repair-signatures strong{font-size:9px!important}
.repair-footer{font-size:7px!important}
}
`}</style>
 </AuthGate>;
}
