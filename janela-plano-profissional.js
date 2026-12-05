// Preparação isolada: datas civis explícitas, sem conta, relógio, rede ou cobrança.
function anoBissexto(ano){return ano%4===0&&(ano%100!==0||ano%400===0);}
function diasMes(ano,mes){return [31,anoBissexto(ano)?29:28,31,30,31,30,31,31,30,31,30,31][mes-1];}
function lerDataCivil(valor){
 if(typeof valor!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(valor))throw new TypeError('Data civil inválida.');
 const [ano,mes,dia]=valor.split('-').map(Number);
 if(ano<1||mes<1||mes>12||dia<1||dia>diasMes(ano,mes))throw new RangeError('Data civil inválida.');
 return {ano,mes,dia};
}
export function simularJanelaPlanoProfissional({dataCadastroProfissional,dataReferencia}={}){
 const cadastro=lerDataCivil(dataCadastroProfissional);lerDataCivil(dataReferencia);
 if(dataReferencia<dataCadastroProfissional)throw new RangeError('Referência anterior ao cadastro.');
 const indice=cadastro.mes-1+6,ano=cadastro.ano+Math.floor(indice/12),mes=indice%12+1;
 if(ano>9999)throw new RangeError('Data fora do intervalo suportado.');
 const dia=Math.min(cadastro.dia,diasMes(ano,mes));
 const inicioEscolha=[String(ano).padStart(4,'0'),String(mes).padStart(2,'0'),String(dia).padStart(2,'0')].join('-');
 return Object.freeze({inicioEscolha,atingiuSeisMesesNaSimulacao:dataReferencia>=inicioEscolha,cobrancaHabilitada:false});
}

function lerInstanteComFuso(valor){
 if(typeof valor!=='string')throw new TypeError('Instante com fuso obrigatório.');
 const m=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(valor);
 if(!m)throw new TypeError('Instante com fuso obrigatório.');
 lerDataCivil(m[1]);
 if(Number(m[2])>23||Number(m[3])>59||Number(m[4])>59)throw new RangeError('Horário inválido.');
 if(m[5]!=='Z'){
  const horas=Number(m[5].slice(1,3)),minutos=Number(m[5].slice(4));
  if(horas>14||minutos>59||horas===14&&minutos!==0)throw new RangeError('Fuso inválido.');
 }
 const ms=Date.parse(valor);if(!Number.isFinite(ms))throw new RangeError('Instante inválido.');return ms;
}
const calendarioBrasilia=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',era:'short'});
function dataCivilBrasilia(ms){
 const partes=Object.fromEntries(calendarioBrasilia.formatToParts(ms).map(p=>[p.type,p.value]));
 if(partes.era!=='AD')throw new RangeError('Data fora do intervalo suportado.');
 const data=partes.year.padStart(4,'0')+'-'+partes.month+'-'+partes.day;lerDataCivil(data);return data;
}
// Os instantes devem vir de evidências e relógio confiáveis do servidor na futura integração.
// Aceitar o formato aqui não autentica a origem: esta função só faz uma simulação isolada.
export function simularJanelaInstantesPlanoProfissional({cadastroProfissionalEm,referenciaServidorEm}={}){
 const cadastro=lerInstanteComFuso(cadastroProfissionalEm),referencia=lerInstanteComFuso(referenciaServidorEm);
 if(referencia<cadastro)throw new RangeError('Referência anterior ao cadastro.');
 const dataCadastroProfissional=dataCivilBrasilia(cadastro),dataReferencia=dataCivilBrasilia(referencia);
 return Object.freeze({...simularJanelaPlanoProfissional({dataCadastroProfissional,dataReferencia}),
  dataCadastroProfissional,dataReferencia,fuso:'America/Sao_Paulo',horarioLiberacao:'00:00'});
}

const duracaoCicloMensalidadeMs=30*24*60*60*1000;
// Projeta datas; não afirma que houve renovação ou que algum período foi pago.
export function simularAgendaMensalidade30Dias({primeiraMensalidadeConfirmadaEm,referenciaServidorEm}={}){
 const primeira=lerInstanteComFuso(primeiraMensalidadeConfirmadaEm),referencia=lerInstanteComFuso(referenciaServidorEm);
 if(referencia<primeira)throw new RangeError('Referência anterior à primeira mensalidade.');
 const intervalosCompletos=Math.floor((referencia-primeira)/duracaoCicloMensalidadeMs);
 const marco=primeira+intervalosCompletos*duracaoCicloMensalidadeMs,proximo=marco+duracaoCicloMensalidadeMs;
 if(proximo>Date.parse('9999-12-31T23:59:59.999Z')||!Number.isFinite(proximo))throw new RangeError('Agenda fora do intervalo suportado.');
 const marcoAnteriorOuInicialEm=new Date(marco).toISOString(),proximoMarcoEm=new Date(proximo).toISOString();
 if(proximoMarcoEm.length!==24||marcoAnteriorOuInicialEm.length!==24)throw new RangeError('Agenda fora do intervalo suportado.');
 return Object.freeze({duracaoDias:30,intervalosCompletos,marcoAnteriorOuInicialEm,proximoMarcoEm,cobrancaHabilitada:false,confirmaRenovacao:false});
}

// O período pago precisa ser evidenciado pelo servidor/provedor na futura integração.
// Esta função não deduz pagamento a partir da agenda projetada.
export function simularCancelamentoMensalidade30Dias({periodoPagoInicioEm,periodoPagoFimEm,cancelamentoRecebidoEm}={}){
 const inicio=lerInstanteComFuso(periodoPagoInicioEm),fim=lerInstanteComFuso(periodoPagoFimEm),cancelamento=lerInstanteComFuso(cancelamentoRecebidoEm);
 if(fim-inicio!==duracaoCicloMensalidadeMs)throw new RangeError('Período pago deve ter 30 dias completos.');
 if(cancelamento<inicio)throw new RangeError('Cancelamento anterior ao período informado.');
 if(cancelamento>fim)return Object.freeze({situacao:'apos_limite_exige_conferencia',impedirProximaRenovacaoNaSimulacao:null,manterMensalidadeAteEm:null,retornoComissaoEm:null,cobrancaHabilitada:false});
 return Object.freeze({situacao:'cancelamento_no_prazo',impedirProximaRenovacaoNaSimulacao:true,
  manterMensalidadeAteEm:new Date(fim).toISOString(),retornoComissaoEm:new Date(fim).toISOString(),cobrancaHabilitada:false});
}
