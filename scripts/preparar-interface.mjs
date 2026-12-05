import {readFile, mkdir, writeFile, lstat, readdir} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const destino=process.argv[2];
if(!destino)throw new Error('Informe a pasta de saída da interface.');
const html=await readFile(resolve(raiz,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script\s+src="([^"]+)"\s+defer><\/script>/g)].map(m=>m[1]);
if(!scripts.length||scripts.some(s=>!/^[-a-z0-9]+\.js$/.test(s)))throw new Error('Lista de scripts inválida.');
const pasta=resolve(destino);
const arquivos=['index.html',...scripts,'login-teste.html','login-teste.js','login-teste-core.js','login-teste.css','verificar-contrato.html','verificar-contrato.js','contratos-verificacao.js','contratos-core.js','triagem-empresarial.html','triagem-empresarial.js','triagem-central.html','triagem-central.css','triagem-central-ui.js','triagem-central.js','encaminhamento-central.js','config-central.js','painel-central.html','painel-central.css','painel-central-modelo.js','painel-central-render.js','painel-central-controlador.js','painel-central-acesso.js','painel-central-cliente.js','painel-central-cadastro.js','painel-central-acompanhamento.js','comparar-planos.html','comparar-planos.css','comparar-planos-ui.js','simulacao-planos-profissionais.js','foto-imagem.js','assets/logo-interface.webp'];
// Nunca inclua sobras de outra compilação nem apague arquivos do operador.
await mkdir(pasta,{recursive:true});
if(!(await lstat(pasta)).isDirectory() || (await readdir(pasta)).length){
  throw new Error('Use uma pasta de saída nova ou vazia para gerar a interface.');
}
for(const arquivo of arquivos){
  await mkdir(dirname(resolve(pasta,arquivo)),{recursive:true});
  await writeFile(resolve(pasta,arquivo),await readFile(resolve(raiz,arquivo)));
}
console.log(JSON.stringify({directory:pasta,files:arquivos}));



