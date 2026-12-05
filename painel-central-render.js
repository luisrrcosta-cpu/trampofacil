import {bairroSeguroParaExibicao} from './triagem-central.js';
import {indicadoresFila} from './painel-central-modelo.js';
export function limparPainelCentral(doc) {
 doc.getElementById('chamados-central').replaceChildren();
 for(const id of ['indicadores-central','fila-central','paginacao-central']) doc.getElementById(id).hidden=true;
 for(const id of ['total-central','urgentes-central','aguardando-central','espera-central']) doc.getElementById(id).textContent='—';
}
export function renderizarFilaCentral(doc,chamados,agora=Date.now()) {
 limparPainelCentral(doc);
 const dados=indicadoresFila(chamados,agora);
 const fila=chamados.filter(c=>c && ['novo','aguardando_profissional'].includes(c.estado));
 const corpo=doc.getElementById('chamados-central');
 for(const c of fila){
 const tr=doc.createElement('tr');
 for(const valor of [c.urgencia,c.categoria,bairroSeguroParaExibicao(c.bairro),c.estado,c.criado_em]){
 const td=doc.createElement('td');td.textContent=String(valor??'—');tr.append(td);
 }
 corpo.append(tr);
 }
 for(const [id,valor] of Object.entries({'total-central':dados.totalCarregado,'urgentes-central':dados.urgentes,'aguardando-central':dados.aguardandoProfissional,'espera-central':dados.maiorEsperaMinutos===null?'—':dados.maiorEsperaMinutos+' min'})) doc.getElementById(id).textContent=String(valor);
 doc.getElementById('indicadores-central').hidden=false;
 doc.getElementById('fila-central').hidden=fila.length===0;
 doc.getElementById('status-central').textContent=fila.length?'Chamados carregados.':'Nenhum chamado nesta página.';
}
