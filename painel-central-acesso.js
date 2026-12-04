// O transporte é injetado; a autorização é conferida pela RPC no servidor.
export function criarConsultaCentral(controleSessao,transporte){
 if(typeof controleSessao?.requisitar!=='function'||typeof transporte!=='function') throw new TypeError('Dependências inválidas');
 return async function consultar(){
 const resposta=await controleSessao.requisitar(token=>transporte(token,{p_limite:20,p_offset:0}));
 if(!resposta.ok){
  const erro=new Error('Consulta não autorizada ou indisponível');
  erro.status=resposta.status;
  throw erro;
 }
 const dados=await resposta.json();
 if(!Array.isArray(dados)||dados.length>20) throw new Error('Resposta inválida');
 return dados;
 };
}

