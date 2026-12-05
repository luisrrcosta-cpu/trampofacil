# Auditoria local do piloto privado do TrampoFácil

Data: 05/12/2026. Base: `52c347ac`, na branch separada do Dot. Todos os ensaios descritos aqui usaram contas fictícias, rede simulada ou um PostgreSQL descartável. As verificações não equivalem a uma validação com contas reais na prévia hospedada.

## O que foi verificado

| Área | Evidência do ensaio local | O que continua pendente |
| --- | --- | --- |
| Contratação e histórico | No Chromium em largura de celular, cliente solicita e aceita a proposta, profissional registra início e entrega, cliente conclui. O histórico é coerente nos dois lados e uma terceira conta não vê o pedido. | Repetir na prévia privada, com contas de teste autorizadas e sem cobrança. |
| Central e experiência móvel | Triagem empresarial a 320 px, contratação a 390 px e revisão administrativa a 360 px. Operador registra chamado urgente sem duplicar quando a primeira resposta se perde; consulta e acompanha o mesmo protocolo até o encerramento. | Conferir o pacote mesclado e o login normal do operador na prévia; não reaplicar a migração. |
| Segurança e dados | Testes de sessão, isolamento entre contas, leitura e escrita por papel, rejeição de respostas de sessão antiga e rede bloqueada no ensaio. A fila não exibe contato ou endereço óbvio que tenha entrado em chamados antigos no campo bairro. | A máscara cobre a exibição, não limpa o banco e não altera a resposta autorizada da API. Validar o operador e uma conta comum na prévia. |
| Pagamentos simulados | Referências de cartão à vista e parcelado, arredondamento em centavos, estimativa de comissão, cancelamento e devolução integral confirmada. A simulação zera a comissão e sinaliza revisão quando ela já foi paga. Os cenários do provedor foram simulados; dinheiro complementar e split não são confundidos com cobrança integral no cartão. | Pagamento misto, divisão efetiva no provedor, devoluções parciais e repasse real ainda não estão validados. Não inferir taxas de Pix/débito nem usar valores de teste para cobrança. |
| Contratos, reclamações e garantias | Testes locais de revisão, aceite por participante, histórico, permissões e acompanhamento de reclamações; o verificador ignora resultado antigo após troca do arquivo e limpa o selo de sucesso quando o arquivo não é válido. | Não há aprovação de minuta jurídica, ativação de garantia/reembolso automático ou validação jurídica do aceite. O requisito de bloqueio de início por aceite permanece no escopo de teste, não foi reaplicado no banco. |
| Desempenho e estabilidade | Com a imagem da interface reduzida de 417.196 para 15.286 bytes, o pacote estático caiu de 816.519 para 414.609 bytes. A imagem original permanece no repositório. Página inicial, triagens e verificador foram abertos quatro vezes cada, em Chromium a 360 px, sem erro de JavaScript, requisição externa ou largura extra. | Esse ensaio em loopback não mede latência em redes móveis reais nem sob carga de produção. |

## Resultado final

A suíte geral passou com **456 de 456 testes**, sem falhas ou ignorados. Os sete scripts de regressão também passaram. A bateria de navegador inclui contratação e central de ponta a ponta com banco descartável, além da revisão administrativa em tamanho de celular.

## Repetir

```sh
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test --test-concurrency=4 tests/*.test.js
npm run test:regressao
node scripts/preparar-interface.mjs /pasta/temporaria/dist
```

A suíte geral inclui Chromium e PGlite. Não aponte esses testes para a produção. Os módulos das funções experimentais da central estão presentes no pacote da branch, mas as opções permanecem desligadas na configuração versionada. Não use o pacote para sobrescrever a prévia existente: primeiro obtenha o código atual no editor do mesmo Site e compare as diferenças. Só habilite as opções no pacote final da prévia privada dentro do escopo autorizado.

Nenhuma publicação, migração, exclusão de dados, alteração de público ou cobrança real foi executada. A [triagem assistida por IA](PLANEJAMENTO-COMERCIAL-FINANCEIRO-TRAMPOFACIL.md#depois-do-piloto-triagem-assistida-por-ia) ficou no planejamento posterior ao piloto, sem implementação.
