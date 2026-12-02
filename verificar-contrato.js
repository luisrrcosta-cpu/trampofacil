const formulario=document.getElementById('form-verificar');
const entrada=document.getElementById('arquivo');
const resultado=document.getElementById('resultado');
formulario.addEventListener('submit',async evento=>{
  evento.preventDefault();
  resultado.textContent='Verificando localmente…';
  const arquivo=entrada.files?.[0];
  if(!arquivo){resultado.textContent='Escolha um arquivo JSON.';return;}
  if(arquivo.size>262144){resultado.textContent='O arquivo excede o limite de 256 KiB.';return;}
  try{
    const dados=JSON.parse(await arquivo.text());
    const verificacao=await verificarArquivoContrato(dados);
    if(verificacao.valido){
      resultado.textContent='Integridade dos hashes de snapshot/minuta conferida. Aceites do arquivo não são comprovados criptograficamente. '+verificacao.falhas.join(' ');
      resultado.setAttribute('data-resultado','valido');
    }else{
      resultado.textContent='Verificação falhou: '+verificacao.falhas.join(' ');
      resultado.setAttribute('data-resultado','invalido');
    }
  }catch{
    resultado.textContent='Não foi possível ler um JSON válido.';
    resultado.setAttribute('data-resultado','invalido');
  }
});
