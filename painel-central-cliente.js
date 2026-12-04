import {criarConsultaCentral} from './painel-central-acesso.js';
const origemPermitida='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const urlPermitida='https://asdszqtpydiowgerxwee.supabase.co';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function criarClienteFilaCentral(controleSessao,config,obterOrigem,transporte=fetch){
 if(typeof obterOrigem!=='function'||typeof transporte!=='function')throw new TypeError('Dependências inválidas');
 const permitido=()=>obterOrigem()===origemPermitida && config?.ambiente==='homologacao' &&
 config.url===urlPermitida && config.autenticacaoPronta===true &&
 typeof config.chavePublicavel==='string' && /^sb_publishable_[A-Za-z0-9_-]{1,450}$/.test(config.chavePublicavel);
 const consulta=criarConsultaCentral(controleSessao,(token,payload)=>{
  if(!permitido())throw new Error('Central indisponível nesta origem.');
  return transporte(urlPermitida+'/rest/v1/rpc/central_consultar_fila',{
   method:'POST',headers:{apikey:config.chavePublicavel,'Content-Type':'application/json',Authorization:'Bearer '+token},
   body:JSON.stringify(payload),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),
  });
 });
 return async(pagina=0)=>{
  if(!permitido())throw new Error('Central indisponível nesta origem.');
  const dados=await consulta(pagina);
  const campos='bairro,categoria,criado_em,estado,id,urgencia';
  if(!dados.every(c=>c && typeof c==='object' && !Array.isArray(c) && Object.keys(c).sort().join(',')===campos &&
   typeof c.id==='string' && uuid.test(c.id) && ['eletricista','encanador','chaveiro','manutencao-residencial'].includes(c.categoria) &&
   ['urgente','programado'].includes(c.urgencia) && ['novo','aguardando_profissional'].includes(c.estado) &&
   typeof c.bairro==='string' && c.bairro.trim().length>=2 && c.bairro.length<=80 && !/[\u0000-\u001f\u007f-\u009f]/.test(c.bairro) &&
   typeof c.criado_em==='string' && Number.isFinite(Date.parse(c.criado_em))) || new Set(dados.map(c=>c.id)).size!==dados.length)
   throw new Error('Resposta inválida da central.');
  return dados;
 };
}

