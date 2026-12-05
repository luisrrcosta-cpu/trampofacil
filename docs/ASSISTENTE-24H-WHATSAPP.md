# Assistente 24h pelo WhatsApp — plano e simulação

Decisão de 05/12/2026: preparar o módulo em paralelo ao piloto. Atendimento por perguntas fixas primeiro; IA opcional só quando demonstrar benefício. Nenhum número, provedor de IA, webhook hospedado, cobrança ou serviço pago ativado. O lançamento comercial exige autorização expressa de Luis. “24h” se refere à triagem automática, não a disponibilidade ou prazo do atendimento humano. Não prometer atendimento emergencial.

## Etapas e reaproveitamento

1. **Perguntas fixas e passagem para a central.** No simulador: (1) pedir serviço, (2) cadastro de cliente, (3) cadastro de profissional, (4) acompanhar, (0) pedir atendimento humano. Pedir categoria e urgência sem pedir senha, documento, foto, telefone ou texto livre nessa rotina. A opção humana está disponível a qualquer momento. A transferência simulada retorna uma intenção, não envia mensagem nem cria chamado. O atendente assume sem respostas concorrentes do bot e sem promessa de tempo de resposta.
2. **Cadastro e reconhecimento.** Integrar ao [cadastro assistido existente no planejamento](CADASTRO-CONTRATACAO-ASSISTIDA.md), sem outra base de clientes. Número do WhatsApp é apenas sinal de contato, não prova da identidade da conta; verificar o titular pelo mecanismo normal antes de vincular ou revelar informações. Não anunciar no chat se a pessoa está cadastrada. Manter a deduplicação e a autorização no servidor, sem senha tratada pelo WhatsApp.
3. **Solicitações.** Reaproveitar [cadastro e protocolo da central](PILOTO-CENTRAL-CHECKLIST.md). Receber o mínimo para triagem, registrar o ID estável do evento para não repetir o chamado, encaminhar apenas a profissionais aprovados, habilitados, compatíveis e disponíveis; aguardar o aceite e manter o acompanhamento humano. Não autorizar contratação ou pagamento em nome do titular.
4. **Integração oficial.** Usar WhatsApp Cloud API direta, com adaptadores separados para receber, classificar e enviar; nos testes, usar apenas adaptadores falsos. No futuro, validar origem e assinatura fora da interface, guardar segredos no servidor, deduplicar reentrega, tratar a janela por conversa e selecionar modelos aprovados quando exigidos. Sem bot não oficial ou disparos de marketing. Confirmar termos específicos vigentes para IA antes de integrar; manter o uso restrito ao atendimento do TrampoFácil, não oferecer um assistente geral.
5. **IA econômica.** Se aprovada, usar um modelo pequeno apenas para classificar pedido ambíguo, com texto mínimo, limites de entrada/saída, orçamento reservado antes da chamada e revisão humana quando houver dúvida. Áudio, vídeo, fotos, verificação documental e decisões de alto impacto ficam fora da primeira versão. Sem tarifa válida ou saldo, usar menus e fila humana; o sistema só envia uma resposta sem custo quando a gratuidade do canal for confirmada.
6. **Painel de custos e bloqueio.** Teto combinado configurável de **R$ 50/mês inicialmente**, para Meta e IA. Mostrar limite, saldo, previsto/reservado, confirmado e divergências por fornecedor, sem conteúdo das conversas. O núcleo simulado contabiliza centavos e bloqueia reservas acima do saldo; repetição não autoriza novo gasto. Para ativar, exigir configuração auditada e restrita, reserva atômica durável entre processos, mês em America/Sao_Paulo, histórico de preços e câmbio conservador, teto de uso do provedor quando disponível, limites por requisição e conciliação com faturas. Não liberar reservas em resultado desconhecido. Se uma fatura exceder o reservado, registrar o valor real, travar novos envios pagos e revisar; o simulador não é garantia sobre faturas externas.

## Proteção de dados

Avisar quando a interação é automática e como pedir um humano. Tratar só o necessário à finalidade; definir hipóteses legais, retenção, atendimento aos direitos, fornecedores e acesso aos dados antes de usar informações reais. Não enviar gravações, documentos, credenciais ou conversa completa ao modelo. Guardar apenas referências operacionais e informações necessárias à central, com acesso por função e registros restritos, separados dos custos agregados. Consultar a [Lei 13.709/2018, texto consolidado](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) antes de aprovar a operação. O teste não certifica conformidade.

## Tarifas e autorização antes de ativar

Consultar a [documentação oficial de preços da Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) e a [tabela oficial da API da OpenAI](https://developers.openai.com/api/docs/pricing) se for o fornecedor escolhido. A Meta descreve cobrança por mensagem entregue nas categorias pagas, com preços por mercado e categoria; respostas comuns de serviço na janela aberta de 24h não são cobradas pela Meta. Isso não torna grátis uma chamada de IA externa. Não há valores de fornecedores embutidos no código. Antes de qualquer ativação, registrar tabela vigente para Brasil, moeda/data, categorias e exceções, modelo escolhido e preços de entrada/saída, câmbio, tributos, volume provável e projeção combinada. Apresentar o custo a Luis para autorizar; o teto não é autorização para contratar ou gastar.

## Entrega inicial verificada

Perguntas e encaminhamento humano em memória, além do resumo agregado e do limite de gastos simulados. Sem persistência, identificação de conta, registro de chamado, modelo contratado ou painel web. Os valores dos testes são fictícios e não representam tarifas da Meta nem de IA.

```sh
node --test tests/assistente-whatsapp-simulacao.test.js
```
