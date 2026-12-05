import { prepararTriagem } from './triagem-central.js';

const tipos = Object.freeze({imobiliaria:'Imobiliária',condominio:'Condomínio',comercio:'Comércio',outro:'Outro negócio'});
const modalidades = Object.freeze({avulso:'Serviço avulso',recorrente:'Manutenção recorrente'});
const frequencias = Object.freeze({mensal:'Mensal',trimestral:'Trimestral','a-combinar':'A combinar'});
const servicos = Object.freeze({eletricista:'Elétrica',encanador:'Hidráulica',chaveiro:'Chaveiro','manutencao-residencial':'Manutenção geral'});
const prazos = Object.freeze({programado:'Pode ser agendado',urgente:'Preciso o quanto antes'});

export function prepararTriagemEmpresarial({tipo, modalidade, frequencia='', categoria, urgencia, bairro} = {}) {
  if (typeof tipo!=='string' || typeof modalidade!=='string' || !Object.hasOwn(tipos,tipo) || !Object.hasOwn(modalidades,modalidade)) throw new Error('Tipo de atendimento inválido');
  if (modalidade==='recorrente' ? typeof frequencia!=='string' || !Object.hasOwn(frequencias,frequencia) : frequencia!=='') throw new Error('Frequência inválida');
  const triagem=prepararTriagem({categoria,urgencia,bairro});
  return Object.freeze({
    tipo:tipos[tipo], modalidade:modalidades[modalidade], frequencia:modalidade==='recorrente'?frequencias[frequencia]:null,
    servico:servicos[triagem.categoria], urgencia:prazos[triagem.urgencia], bairro:triagem.bairro,cidade:triagem.cidade,
  });
}

export function conectarTriagemEmpresarial(doc) {
  const form=doc.getElementById('triagem-empresa');
  const resultado=doc.getElementById('resultado');
  const wrapper=doc.getElementById('campo-frequencia-empresa');
  const campo=nome=>form.elements.namedItem(nome);
  const frequencia=campo('frequencia'), bairro=campo('bairro');
  function atualizarFrequencia() {
    const recorrente=campo('modalidade').value==='recorrente';
    wrapper.hidden=!recorrente;
    frequencia.disabled=!recorrente;
    frequencia.required=recorrente;
    if (!recorrente) frequencia.value='';
  }
  function limparErro() {
    bairro.removeAttribute('aria-invalid');
    bairro.removeAttribute('aria-errormessage');
  }
  form.addEventListener('input',()=>{
    atualizarFrequencia();
    limparErro();
    resultado.textContent='';
  });
  form.addEventListener('submit',evento=>{
    evento.preventDefault();
    limparErro();
    try {
      const dados=Object.fromEntries(['tipo','modalidade','frequencia','categoria','urgencia','bairro'].map(nome=>[nome,campo(nome).value]));
      const t=prepararTriagemEmpresarial(dados);
      resultado.textContent='Nada foi enviado. '
        + [t.tipo,t.servico,t.modalidade,t.frequencia,t.urgencia,t.bairro,t.cidade].filter(Boolean).join(' · ')
        + '. Este resumo não confirma preço, prazo nem atendimento.';
    } catch (erro) {
      if (erro?.code==='APENAS_BAIRRO') {
        resultado.textContent=erro.message;
        bairro.setAttribute('aria-invalid','true');
        bairro.setAttribute('aria-errormessage','resultado');
        bairro.focus();
        return;
      }
      resultado.textContent='Confira as opções preenchidas. Nada foi enviado.';
    }
  });
  atualizarFrequencia();
}

if(typeof document!=='undefined') conectarTriagemEmpresarial(document);
