import {prepararTriagem} from './triagem-central.js';
export function criarCadastroCentral(controleSessao,transporte){
 if(typeof controleSessao?.requisitar!=='function'||typeof transporte!=='function') throw new TypeError('Dependências inválidas');
 return async dados=>{
 const t=prepararTriagem(dados);
 const resposta=await controleSessao.requisitar(token=>transporte(token,{p_categoria:t.categoria,p_urgencia:t.urgencia,p_bairro:t.bairro}));
 if(!resposta.ok)throw new Error('Cadastro indisponível ou não autorizado');
 const id=await resposta.json();
 if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw new Error('Resposta inválida');
 return id;
 };
}
