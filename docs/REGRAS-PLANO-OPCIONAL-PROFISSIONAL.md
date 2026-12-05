# Plano opcional do profissional — regras e prévia

Estado: preparação comercial e técnica, sem contratação ou cobrança. Atualização: 04/12/2026.

## Decisões confirmadas pelo proprietário

| Tema | Decisão |
| --- | --- |
| Período inicial | Comissão de 10% nos primeiros seis meses por profissional; base e aplicação financeira ainda dependem das definições abaixo. |
| Marco inicial | Cadastro do profissional, confirmado nesta conversa. Não presumir cadastro de cliente nem publicação do perfil. |
| Depois de seis meses | Profissional escolhe continuar nos 10% ou aderir a R$ 49,90 mensais em substituição à comissão. Sem migração obrigatória. |
| Operação atual | Pagamentos reais bloqueados. Decisão comercial não autoriza cobrança, recorrência ou alteração de contas. |

## Decisões complementares confirmadas

| Tema | Alternativas apresentadas ao proprietário | Estado |
| --- | --- | --- |
| Início da troca | Imediatamente após confirmar a primeira mensalidade. | Confirmado pelo proprietário; não ativado. |
| Cancelamento | Usar até o fim do período já pago e depois voltar aos 10%. | Confirmado pelo proprietário; não ativado. |

O início imediato foi confirmado pelo proprietário nesta conversa, após as primeiras alterações desta etapa. Confirmação de mensalidade será um evento confiável do servidor/provedor, nunca clique local, retorno de navegador ou declaração do usuário. A prévia não recebe nem valida pagamentos. Liberação confirmada às 00h do dia de destino, pelo horário de Brasília; ciclo de renovação confirmado a cada 30 dias completos desde a primeira mensalidade confirmada.

## Outras definições obrigatórias antes da implementação financeira

- Duração confirmada: seis meses de calendário; se o dia original não existir no mês de destino, usar o último dia desse mês. Liberação às 00h do dia de destino pelo horário de Brasília (America/Sao_Paulo), confirmada pelo proprietário.
- Origem confiável da data do primeiro cadastro profissional; conversão cliente/profissional, contas antigas, exclusão/retorno, pausas e duplicidades. Não preencher datas históricas fictícias nem conceder elegibilidade por data informada pelo navegador.
- Base dos 10% confirmada pelo proprietário: somente mão de obra; materiais excluídos. Ainda definir descontos, conclusão/recebimento, etapas, estornos e arredondamento por operação. Taxas e tributos não foram absorvidos automaticamente pela mensalidade.
- Escopo temporal da troca: marco que vincula cada nova contratação e regra de contratos já aceitos. Não recalcular retroativamente serviços ou dívidas nesta prévia.
- Cancelamento confirmado: manter o modelo mensal até o fim do período já pago e então retornar aos 10%. Detalhar solicitação de cancelamento, corte de renovação, data final e serviços afetados. Renovação, consentimento expresso, lembretes, vencimento, falha de pagamento, inadimplência, reativação e devolução ainda precisam de regras. Não interpretar silêncio como escolha ou consentimento.
- Efeito sobre pedidos em aberto, mensagens, histórico e reclamações. Não apagar registros ou bloquear direitos/acompanhamento por cancelamento de plano.
- Requisitos contábeis, contratuais e capacidade do provedor antes de lançamento. Este documento não determina obrigações legais.

## Tela preparada nesta etapa

Na página existente comparar-planos.html, seção “Experimente a escolha após seis meses”, as duas opções começam desmarcadas. Selecionar uma mostra uma explicação de prévia; não há botão de assinatura, pagamento ou ativação. Limpar escolha, sair da página ou restaurar sua sessão de navegação limpa a seleção. Não há rede, banco, cookie, armazenamento persistente nem ligação com cadastro.

O comparador numérico continua separado: seus valores editáveis servem a cenários e não mudam o preço de referência exibido nas opções (10% e R$ 49,90). Nenhuma opção mais barata é selecionada automaticamente. CSP continua com connect-src 'none' e form-action 'none'.

## Critérios para uma futura adesão real, não implementada

Apresentar elegibilidade calculada pelo servidor, preço, base/taxas, data de início, renovação, cancelamento e versão das condições antes de solicitar confirmação explícita. Só implementar após decisões completas e autorização específica para pagamentos reais; manter segurança, idempotência e histórico da regra aceita por contratação. Esta etapa não cria tabelas, migrações, funções de cobrança ou webhook e não habilita pagamento.

## Contagem de calendário e origem da data — 04/12/2026

Decisão do proprietário nesta etapa: seis meses de calendário, com ajuste para o último dia do mês de destino quando necessário. Exemplos: 10/01/2026 → 10/07/2026; 31/08/2026 → 28/02/2027; 31/08/2023 → 29/02/2024. A referência anterior ao cadastro é recusada; no dia civil de destino, a simulação indica que o prazo foi atingido. Decisão posterior confirmada: liberar a escolha às 00h do dia de destino, pelo horário de Brasília. Não é ativação automática.

### Evidências versionadas, não auditoria do banco hospedado

- `supabase/homologacao/bootstrap.sql`: `public.profissionais.criado_em` é timestamptz com default now(), mas é anulável. É candidato à data do registro profissional, não a data de Auth/cliente, aprovação, publicação ou primeiro serviço.
- `supabase/migrations/20261118232831_restringir_escrita_de_perfis.sql`: revoga INSERT/UPDATE amplos e permite colunas explícitas; criado_em não é gravável por authenticated nessa migração. Teste isolado com essa migração impede data forjada em INSERT/UPDATE e preserva a data no upsert e na edição do titular.
- `cadastro.js`: envio do perfil profissional omite criado_em e usa on_conflict=usuario_id com merge. Repetir cadastro/editar não deve reiniciar o período pelo caminho testado.
- Não houve consulta de dados pessoais nem alteração do Supabase. Antes de usar a data financeiramente, conferir estrutura/permissões e origem histórica no ambiente alvo, incluindo alterações privilegiadas, importações e valores nulos. Default não prova toda a história do dado. Não restaurar, inventar ou retroagir datas para preencher lacunas.

### Preparação isolada

`janela-plano-profissional.js` exporta `simularJanelaPlanoProfissional({dataCadastroProfissional,dataReferencia})`, com duas datas civis estritas YYYY-MM-DD. Sem relógio local, conversão automática de timestamp, rede, armazenamento ou vínculo à conta. Retorna data de início, indicador explicitamente de simulação e cobrancaHabilitada=false. Não está conectado ao cadastro, ao comparador, ao pacote público ou ao provedor e não concede elegibilidade real.

Datas inexistentes, referência anterior, formatos/timestamps ambíguos e estouro de ano são recusados. Datas válidas incluem anos bissextos; cálculo não depende do fuso da máquina. Uma futura integração deverá converter o instante confiável em data civil segundo fuso/horário aprovados, consultar o relógio do servidor e falhar de forma fechada em registros sem comprovação. Não aceitar datas enviadas pelo cliente como prova de elegibilidade.

### Pendências após esta etapa

Fuso/horário confirmados: 00h no horário de Brasília. Ainda definir comportamento de nulos/históricos e exclusão/retorno. Ciclo e corte do cancelamento foram definidos nesta etapa: 30 dias completos e cancelamento até o instante da renovação, sem antecedência mínima. Ainda definir inadimplência, atraso e reativação. Nenhuma dessas decisões é inferida pelo módulo; nenhuma migração ou cobrança foi ativada.

## Conferência da homologação e instante de liberação

Conferência atual realizada somente em leitura: RLS ativa, criado_em default now() e sem escrita por anon/authenticated; um perfil com data preenchida, finita e não futura. Não prova origem histórica ou ausência de alterações privilegiadas. Evidências, limites e cálculo isolado por instantes documentados em docs/CONFERENCIA-DATA-CADASTRO-PLANO-PROFISSIONAL.md. A escolha será liberada às 00h de Brasília no dia em que completar seis meses, mas nenhuma conta ganhou elegibilidade real nesta etapa.

## Renovação e corte do cancelamento confirmados

Renovação a cada 30 dias completos (720 horas) desde a primeira mensalidade confirmada. Cancelamento sem antecedência mínima: até o instante da renovação, inclusive, impede a próxima; mantém uso até fim do período já pago e retorna aos 10% depois. Não é o mesmo calendário dos seis meses de elegibilidade.

Especificação, limites, casos de fronteira e pendências em docs/CICLO-RENOVACAO-PLANO-PROFISSIONAL.md. Funções puras adicionais em janela-plano-profissional.js apenas projetam agenda e cancelamento de período informado; não comprovam pagamento nem mudam plano. Cobranças reais seguem bloqueadas.

## Base de comissão confirmada

Decisão expressa do proprietário: somente mão de obra. Materiais não compõem a base dos 10%. Exemplo sem ajustes: mão de obra R$ 200 + materiais R$ 100 → base de R$ 200 e comissão aritmética de R$ 20, sem cobrança. Descontos/devoluções e momento de vinculação do modelo ao serviço ainda aguardam resposta. Não aplicar a pedidos antigos sem separação confiável nem recalcular pagamentos/contratos existentes.

## Desconto na mão de obra: comissão original confirmada

Proprietário respondeu R$ 20 de comissão no exemplo de mão de obra original R$ 200 com desconto de R$ 20. Regra registrada: desconto não reduz a base dos 10%. Materiais continuam excluídos. Devoluções, arredondamento por serviço e momento de vinculação do plano ainda pendem. Preparação isolada em comissao-mao-obra-original.js, com limites e exemplos em docs/COMISSAO-MAO-OBRA-ORIGINAL.md; sem ligação com pedidos reais.

## Cancelamento com devolução integral — decisão confirmada

Após a pergunta explícita sobre devolver os R$ 200 ao cliente e os R$ 20 de comissão ao profissional, o proprietário confirmou a devolução total. Regra: no cancelamento com devolução integral confirmada ao cliente, comissão da plataforma zerada; se a comissão já tiver sido paga, deve ser restituída ao profissional. Não manter comissão sobre esse serviço cancelado e integralmente devolvido.

Essa decisão não define aprovação automática de reclamações, prazos legais, fonte dos recursos, taxas do provedor, devoluções parciais ou mecanismo técnico de estorno. O valor total da devolução do cliente e a restituição da comissão precisam de registros distintos na futura integração, sem duplicar crédito ao cliente. Não deduzir devolução integral do cliente apenas do valor de estorno da mão de obra quando houver materiais ou outros componentes.

O módulo atual ainda recusa qualquer estorno: implementar a exceção de devolução integral em etapa própria, com evidência explícita e testes, mantendo pagamentos reais bloqueados. Devolução parcial e momento de fixação do plano continuam pendentes.

## Exceção integral preparada em 05/12/2026

simularComissaoDevolucaoIntegral preparada/testada isoladamente; não conectada a conta, UI, banco ou provedor. Exige cancelamento confirmado, devolução integral confirmada e total do cliente coerente incluindo materiais. Resultado zero de comissão, com sinalização de restituição já paga e valor pendente de conferência. Não executa reembolso. Veja docs/DEVOLUCAO-INTEGRAL-COMISSAO.md. Referências anteriores à futura implementação dessa exceção descrevem o estado antes desta etapa.
