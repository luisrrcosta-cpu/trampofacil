import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

// A prévia só serve estes arquivos, nunca a árvore inteira do repositório.
const publico = [
  'index.html', 'assets/logo-interface.webp',
  'comparar-planos.html', 'comparar-planos.css', 'comparar-planos-ui.js',
  'simulacao-planos-profissionais.js',
  'triagem-empresarial.html','triagem-empresarial.js','triagem-central.html', 'triagem-central.css', 'triagem-central-ui.js', 'triagem-central.js',
  'encaminhamento-central.js', 'config-central.js',
  'verificar-contrato.html', 'verificar-contrato.js', 'contratos-verificacao.js', 'contratos-core.js', 'foto-imagem.js',
  'ambiente.js', 'cadastro.js', 'valores.js', 'simulacao.js', 'sessao.js',
  'transicoes-contratacao.js', 'servicos.js', 'contratos.js', 'avaliacoes.js',
  'reclamacoes.js', 'avisos.js', 'conversa.js', 'simulador.js', 'pagamentos.js',
  'perfil.js', 'fotos-profissionais.js', 'galeria-modelo.js',
  'galeria-profissionais.js', 'perfil-publico.js', 'painel-central-integracao.js',
  'navegacao-principal.js',
];
const rotas = new Map(publico.map(arquivo => ['/' + arquivo, arquivo]));
rotas.set('/', 'index.html');

const tipos = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  webp: 'image/webp',
};

export function criarPreviaLocal() {
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "connect-src 'none'; form-action 'none'; frame-ancestors 'none'");
    if (req.headers.host !== '127.0.0.1:' + req.socket.localPort) {
      res.writeHead(421).end();
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const caminho = req.url.split('?', 1)[0];
    if (caminho === '/config.js') {
      // Não ler nem entregar a configuração de homologação do repositório.
      res.writeHead(200, { 'Content-Type': tipos.js });
      res.end(req.method === 'HEAD' ? undefined : 'window.TRAMPOFACIL_SUPABASE = null;\n');
      return;
    }
    const arquivo = rotas.get(caminho);
    if (!arquivo) {
      res.writeHead(404).end();
      return;
    }
    try {
      const bytes = await readFile(new URL('../' + arquivo, import.meta.url));
      res.writeHead(200, { 'Content-Type': tipos[arquivo.split('.').at(-1)] });
      res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch {
      res.writeHead(500).end();
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const porta = Number(process.argv[2] ?? 8000);
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    console.error('Informe uma porta entre 1 e 65535.');
    process.exitCode = 1;
  } else {
    const servidor = criarPreviaLocal();
    servidor.on('error', erro => {
      console.error('Não foi possível abrir a prévia local:', erro.code);
      process.exitCode = 1;
    });
    servidor.listen(porta, '127.0.0.1', () =>
      console.log('Prévia sem conexão com o banco: http://127.0.0.1:' + porta));
  }
}
