const formulario=document.getElementById('form-verificar');
const entrada=document.getElementById('arquivo');
const resultado=document.getElementById('resultado');
let versaoVerificacao=0;
entrada.addEventListener('change',()=>{
  ++versaoVerificacao;
  resultado.textContent='';
  resultado.removeAttribute('data-resultado');
});
formulario.addEventListener('submit',async evento=>{
  evento.preventDefault();
  const versao=++versaoVerificacao;
  resultado.removeAttribute('data-resultado');
  resultado.textContent='Verificando localmente…';
  const arquivo=entrada.files?.[0];
  if(!arquivo){resultado.textContent='Escolha um arquivo JSON.';return;}
  if(arquivo.size>262144){resultado.textContent='O arquivo excede o limite de 256 KiB.';return;}
  try{
    const dados=JSON.parse(await arquivo.text());
    if(versao!==versaoVerificacao)return;
    const verificacao=await verificarArquivoContrato(dados);
    if(versao!==versaoVerificacao)return;
    if(verificacao.valido){
      resultado.textContent='Integridade dos hashes de snapshot/minuta conferida. Aceites do arquivo não são comprovados criptograficamente. '+verificacao.falhas.join(' ');
      resultado.setAttribute('data-resultado','valido');
    }else{
      resultado.textContent='Verificação falhou: '+verificacao.falhas.join(' ');
      resultado.setAttribute('data-resultado','invalido');
    }
  }catch{
    if(versao!==versaoVerificacao)return;
    resultado.textContent='Não foi possível ler um JSON válido.';
    resultado.setAttribute('data-resultado','invalido');
  }
});
