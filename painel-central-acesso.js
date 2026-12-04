// O transporte é injetado; a autorização é conferida pela RPC no servidor.
export function criarConsultaCentral(controleSessao,transporte){
 if(typeof controleSessao?.requisitar!=='function'||typeof transporte!=='function') throw new TypeError('Dependências inválidas');
 return async function consultar(pagina=0){
 if(!Number.isSafeInteger(pagina)||pagina<0||pagina>500)throw new RangeError('Página inválida');
 const resposta=await controleSessao.requisitar(token=>transporte(token,{p_limite:21,p_offset:pagina*20}));
 if(!resposta.ok){
  const erro=new Error('Consulta não autorizada ou indisponível');
  erro.status=resposta.status;
  throw erro;
 }
 const dados=await resposta.json();
 if(!Array.isArray(dados)||dados.length>21) throw new Error('Resposta inválida');
 return dados;
 };
}


