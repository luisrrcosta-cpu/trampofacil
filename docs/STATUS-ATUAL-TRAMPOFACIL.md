# Estado atual recuperável — TrampoFácil

## Situação atual — 03/12/2026

- Branch `codex/v16-seguranca-integracoes`, último commit de código/teste: `0c48e550`.
- API de contratos autenticada para criar rascunho, consultar versões/aceites e registrar aceite. Criação e aceite usam chaves idempotentes estáveis após recarga. A interface confere autoria, horários, paginação e encadeamento das revisões; inclui cópia para impressão/PDF, sem afirmar assinatura jurídica.
- CI do commit `0c48e550` passou com 325/325 testes gerais e de interface (workflow 46922907693), incluindo exportação JSON e verificação offline dos hashes. Financeira (46922907626), concorrência contratual (46922907540), concorrência PostgreSQL (46922907625) e empacotamento da prévia privada (46922907606) também passaram.
- O catálogo privado de minutas segue vazio. Não há minuta jurídica aprovada, nem foram inseridos contratos ou aceites de teste na homologação. A regra que condiciona início do serviço aos aceites continua como candidata não aplicada.
- Bloqueios para ativar contratos em uso: revisar e aprovar a minuta com advogado brasileiro e confirmar a identidade da operadora. Não inferir identidade civil nem coletar CPF/endereço adicional antes de definir necessidade, finalidade e retenção.
- Produção e dados de produção permanecem intocados. Pagamentos e repasses reais continuam bloqueados; decisões financeiras pendentes estão em `docs/PENDENCIAS-FINANCEIRAS-LANCAMENTO.md`.
- Modelo comercial aprovado em 02/12: plataforma digital + central WhatsApp + atendimento empresarial; piloto em São João da Boa Vista e meta de R$ 10 mil/mês de receita própria, excluindo GMV e valores repassados. Plano em `docs/PLANEJAMENTO-COMERCIAL-FINANCEIRO-TRAMPOFACIL.md`; custos, preços e equilíbrio aguardam cotações/medição, sem gasto autorizado.
- Banco autorizado para trabalho: `TrampoFacil-Homologacao` (`asdszqtpydiowgerxwee`). Não alterar `main` nem produção.

## Contexto histórico — estado recuperado em 27/11/2026

Os itens a seguir registram o marco histórico de 27/11. As entradas cronológicas posteriores no fim deste documento registram as mudanças subsequentes e prevalecem onde houver diferença.

Atualização: 27/11/2026, após persistência de aceites contratuais de ensaio e concorrência testada. As entradas históricas posteriores podem descrever versões já superadas.

- Última fonte contratual 358f29fa0d14b9c1e83d661499456110a0ac12a6: versões e aceites privados candidatos, ainda não aplicados ou ligados à interface. CI 46028997667: 296/296 e regressões aprovadas; cinco disputas PostgreSQL 46028997862 aprovadas. Registro privado de minutas implementado em candidato isolado nesta etapa. Próximo: API autenticada/idempotente e leitura pelas partes; depois telas de aceite.
- Pendências financeiras integrais: docs/PENDENCIAS-FINANCEIRAS-LANCAMENTO.md. Nenhuma cobrança/repasse real autorizada.
- Repositório luisrrcosta-cpu/trampofacil; branch codex/v16-seguranca-integracoes. Não alterar main/produção.
- Banco autorizado: TrampoFacil-Homologacao, asdszqtpydiowgerxwee.
- Base de rascunhos contratuais e91eaec4db60f899334fa1b2e45e12a1f0b5642b: validação de escopo, materiais, valores e prazos, ainda sem integração à interface ou gravação de contratos.
- CI da base contratual 46025053481: 289 testes e regressões aprovados; financeiro 46025053516, concorrência PostgreSQL 46025053500 e pacote 46025053450 success. Isso não comprova assinatura, PDF ou fluxo de aceites ainda inexistentes.
- Código funcional da interface f2fdc90edf66d1f0b59158e8507d340b83dedc8a: múltiplas especialidades em cadastro, edição, revisão administrativa e busca.
- Migração 20261127134954_especialidades_profissionais_homologacao.sql gerada pelo CLI e aplicada somente na homologação após testes.
- CI geral/interface 46011312669: 284 testes aprovados, zero falhas e regressões aprovadas. Concorrência PostgreSQL 46011312676, financeiro 46011312736, prévia 46011312885 e cadastro inclusivo 46011312645: success.
- Três disputas reais adicionais entre edição de especialidades e aprovação comprovadas em conexões independentes; nenhum banco Supabase usado nos testes de concorrência.
- Prévia privada: https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site . Fonte privada 7e7f7637b918b3fa062212b12f7d5e914d2922fc; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_ec806b92da888191883db233a6cdff1f; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_fc458be0818081919fb26b1a9a3261e2: succeeded/ready confirmado em 27/11. Acesso somente do proprietário preservado.
- Publicação anterior da logo oficial confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_385a70aca6588191b6472a3552583f57.
- Instagram @trampofacil.digital; slogan Conectando você ao profissional certo.; região inicial São João da Boa Vista/SP e região.
- Até dez especialidades adicionais, uma por linha; salvas com o cadastro. Alterar exige nova revisão e retira o perfil da busca. Snapshots completos em aprovação, ajuste e recusa. Busca encontra especialidade sem duplicar perfil, preservando cidade e paginação.
- Modelo revisado: coluna array na linha profissional e projeção no catálogo, serializadas pelo lock existente. A tabela privada do SQL de preparação não foi criada nem aplicada.
- Cartão público mantém o serviço principal; a especialidade a contratar deve ser detalhada na descrição do pedido. Não modifica solicitações antigas nem comprova habilitação profissional.
- RLS preservada, anônimo sem edição e helper privado sem EXECUTE para authenticated; advisors mantêm nove INFO e um WARN preexistentes. Nenhuma lista de especialidades inserida em perfis existentes para teste.
- Suporte de Integrações: chamado 1484168775 recebido via formulário em 27/11/2026 às 12:24 (Brasília); e-mail de confirmação encontrado em Spam, prazo informado de até 48 horas úteis. Não confundir com o caso geral anterior 75359297. Recebimento não resolve a tentativa; não reenviar checkout.
- Financeiro incerto preservado; pagamentos/repasses reais bloqueados. Sem exclusões, alteração de produção, convites, coleta de documentos ou novo checkout.
- Estimativa ponderada agora 59%, comunicar aproximadamente 60% do escopo regional com pagamentos; faixa de incerteza 50–70%. Não é autorização de lançamento. Prazo técnico inicial 15–30 dias úteis continua referência provisória, além da espera externa pelo PagBank.
- Próxima frente: contratos versionados, escopo/materiais/prazos e aceites eletrônicos auditáveis. Minutas ainda não são contratos vigentes.

## Entregas atuais na homologação
1. Cadastro de clientes e profissionais CPF, MEI e empresa, atividade regular ou ocasional, sem coletar números de documentos em campos públicos.
2. Autenticação normal, RLS, isolamento entre contas e catálogo restrito a perfis publicados e disponíveis.
3. Pausa/retomada de novos pedidos; alterações relevantes exigem nova análise. Contratos existentes preservados.
4. Contratação, orçamento, aceite, início, entrega, conclusão, histórico e mensagens.
5. Pedido fiscal, confirmação de atendimento, declaração de entrega e confirmação de recebimento. Não emite ou verifica notas fiscais.
6. Fila administrativa privada, aprovação por versão, orientações, recusa com motivo e auditoria; concorrência validada sem aprovar perfis existentes só para teste.
7. Nota privada de 1 a 5 após conclusão, registrada pelo cliente e visível às partes, com data em Brasília; sem comentário livre ou reputação pública.
8. Busca, filtros, resumo e ordenação dos pedidos carregados; prioridade para ações pendentes e retorno do histórico ao pedido.
9. Confirmação antes de descartar cadastro preenchido e edição de perfil ao atualizar/trocar tipo; logout limpa os dados privados.
10. Aviso de perda/retorno de conexão, sem reenvio automático. Não há persistência offline nem garantia de recuperação após fechar/recarregar a página.
11. Preparação financeira de teste e consulta autenticada da tentativa salva, sem cobrança ou repasse real.
12. Guia Como funciona pela página inicial, sem login; orientações para clientes e profissionais.
13. Pedido não enviado isolado por conta após expiração de sessão; formulário desbloqueado ao retornar do login.
14. Layout verificado em 320/360/390/768px, incluindo nomes longos e botões renderizados.

15. Reclamação privada, resposta profissional e acompanhamento administrativo com histórico/reabertura, sem decisão financeira automática.
16. Avisos internos de contratação, mensagens e reclamações; leitura individual e abertura do pedido, sem push/e-mail externo.
17. Até dez especialidades adicionais com edição atômica, revisão por versão e busca; profissão principal e pedidos antigos preservados.
18. Logo oficial azul/laranja, slogan, Instagram e região inicial; arte extraída do PDF aprovado, sem redesenho.

## Bloqueios reais e próxima ação

| Área | Estado comprovado | Próxima ação necessária |
| --- | --- | --- |
| Checkout sandbox | Tentativa de R$ 1,00 com resultado incerto, sem CHEC_id recuperado | Obter CHEC_id ou evidência da rejeição no provedor antes de qualquer novo POST |
| Suporte PagBank | Caso de atendimento geral 75359297 confirmado pelo atendente em 25/11; não encaminhado às Integrações. Formulário técnico sem envio confirmado | Etapa adiada a pedido do proprietário; continuar desenvolvimento independente, sem exigir ligação ou repetir formulários |
| Notificação autêntica | Receptor e proteção testados, mas integração externa completa não demonstrada | Confirmar contrato de assinatura/payload e validar evento autêntico no sandbox |
| Documentos/habilitações | Escopo privado planejado | Definir e validar procedimento antes de coletar documentos ou exibir selo de verificação |
| Lançamento/financeiro real | Não autorizado | Entregar evidências e definir operação antes de solicitar ativação específica |

- Tentativa preservada: preparação `88cecf6d-cf3b-4112-a8ca-9a33d767a58e`; referência `tf-sandbox-89934739-87f9-4c53-b8ca-8b757dd81f53`.
- Não reenviar o checkout, apagar o claim, reabrir o pedido ou criar outra preparação para contornar a incerteza.
- Relato técnico: docs/RASCUNHO-SUPORTE-PAGBANK-CHECKOUT-INCERTO.md. Não copiar CPF, senha, OTP ou token para o repositório.
- Novos testes internos ou refinamentos de tela não resolvem o bloqueio externo. Revisão de lançamento em docs/REVISAO-PRONTIDAO-TRAMPOFACIL.md.

## Evidências concluídas — preservar
- Contratação, nota e consulta da tentativa já tiveram verificações autenticadas registradas; não pedir repetição manual sem falha ou alteração relevante.
- Avaliações: RLS/grants verificados, ensaio com identidades fictícias e ROLLBACK concluído; nenhuma avaliação criada em nome das contas existentes.
- Os números de registros em entradas históricas são fotografias datadas, não contagens permanentemente atualizadas.
- Última consulta de advisors em 26/11 manteve os avisos preexistentes: INFO RLS sem políticas em tabelas privadas intencionalmente bloqueadas e WARN de proteção contra senhas vazadas. Nenhuma política reduzida.

## Limites obrigatórios
- Não alterar produção/main, excluir dados ou reduzir RLS/grants.
- Não habilitar cobrança, pagamento ou repasse real.
- Não pedir senha, OTP ou token nem gerar sessão administrativa para contornar login.
- Antes de DDL, inspecionar tabelas/migrações; não reaplicar estruturas concluídas.
- Manter acesso privado da prévia e dados sensíveis fora do repositório.

## Evidências detalhadas
- docs/RETOMADA-VALIDACAO-INTEGRADA-2026-11-23.md
- docs/ATENDIMENTO-NOTA-HOMOLOGACAO-2026-11-23.md
- docs/REVISAO-INTERNA-APLICADA-2026-11-23.md
- docs/PAINEL-REVISAO-HOMOLOGACAO-2026-11-23.md
- docs/CONCORRENCIA-REVISAO-2026-11-23.md
- docs/ORIENTACOES-AJUSTE-PERFIL-2026-11-23.md
- docs/ULTIMA-ORIENTACAO-AJUSTE-2026-11-23.md
- docs/RECUSA-PUBLICACAO-HOMOLOGACAO-2026-11-24.md
- docs/CONCORRENCIA-RECUSA-2026-11-24.md
- docs/REVOGACAO-RECUSA-2026-11-24.md


## Declaração de entrega de nota — 24/11/2026
- Migração entrega_pedido_nota aplicada somente na homologação, com RLS, sem UPDATE/DELETE e sem SECURITY DEFINER.
- Profissional declara entrega após atendimento; cliente consulta. Não comprova emissão, validade fiscal ou recebimento.
- CI completa, testes de interface/recuperação de rede e integração PostgreSQL com ROLLBACK aprovados.
- Zero entregas e identidades QA persistidas. Avisos de segurança sem alteração.
- Telas empacotadas para publicação privada; confirmação de publicação deve ser consultada pelo identificador retornado, sem presumir conclusão.
- Evidência: docs/ENTREGA-NOTA-HOMOLOGACAO-2026-11-24.md.


## Recebimento do documento pelo cliente — 24/11/2026
- Entrega declarada anterior confirmada como publicada (succeeded/ready).
- Confirmação exclusiva do cliente, após entrega declarada; duas partes consultam. Sem emissão/verificação fiscal, efeitos no serviço ou pagamentos.
- CI geral/interface, concorrência, financeiros e prévia aprovados; integração remota com ROLLBACK aprovada.
- Migração recebimento_pedido_nota aplicada somente na homologação. Zero recebimentos/identidades QA persistidos; RLS ativa e sem UPDATE/DELETE.
- Novas telas preparadas para publicação privada; não presumir conclusão sem verificar status retornado.
- Evidência: docs/RECEBIMENTO-NOTA-HOMOLOGACAO-2026-11-24.md.

## Verificação de checkout sandbox — 24/11/2026
- Funções de checkout e webhook ativas na homologação; chamadas sem autenticação/assinatura retornaram 401.
- Acrescentada cobertura para doze respostas divergentes do provedor; suíte checkout: 9 testes aprovados.
- Integração real do provedor ainda pendente; não confundir sondagens 401 ou respostas simuladas com checkout completo.
- Evidência: docs/VALIDACAO-CHECKOUT-SANDBOX-2026-11-24.md.

## Exclusividade de assinatura no webhook — 24/11/2026
- Rota ECDSA agora rejeita a presença simultânea de x-authenticity-token, inclusive vazio, antes de consultar chave, ler corpo ou registrar evento.
- 24 testes locais de checkout/chaves/assinatura/receptor aprovados; inclusão destas suítes no workflow financeiro com instalação travada pelo lockfile.
- Correção aplicada exclusivamente ao webhook-pagbank-sandbox da homologação, versão 2. Dependências implantadas preservadas; somente o receptor foi modificado.
- Evidência: docs/ASSINATURA-EXCLUSIVA-SANDBOX-2026-11-24.md.

## Acesso autenticado e bloqueio do ensaio externo — 24/11/2026
- CI do commit 7631bc5: geral/interface 45521487164, financeiro 45521487308 e concorrência 45521487325 concluídos com success.
- Acesso ao site privado e login normal do cliente por código concluídos pelo proprietário, sem sessão administrativa. Tela Minhas solicitações exibiu um pedido enviado concluído.
- Consulta agregada da homologação: uma solicitação concluída, uma em andamento, nenhuma aceita; zero checkouts e zero notificações.
- Webhook com apenas assinatura fictícia retornou 401 ASSINATURA_INVALIDA. Pelo caminho do código, a consulta de chave foi concluída (ou atendida pelo cache); isso não comprova checkout ou evento autêntico do provedor.
- Próximo ensaio externo exige novo orçamento de teste aceito com participação legítima da conta profissional. Não reabrir pedidos existentes nem aprovar perfil somente para obter acesso ao teste.

## Ensaio externo autenticado do checkout — 24/11/2026
- Login normal nas duas contas de teste concluído; sessões mantidas em abas separadas, sem guardar tokens em disco.
- Novo pedido explicitamente fictício criado pela interface: Teste checkout sandbox — sem serviço real. Profissional propôs R$ 1,00; cliente aceitou. Pedidos anteriores preservados.
- Preparação 88cecf6d-cf3b-4112-a8ca-9a33d767a58e registrada. Uma chamada de criação de checkout retornou resultado não confirmado; banco confirmou estado incerto, valor 100 centavos, sem checkout_id, pagamento_real_habilitado=false e repasse_habilitado=false.
- Não reenviar a operação, apagar o claim ou gerar outra preparação para contornar a incerteza. Antes de novo POST, conferir a tentativa no provedor por referência usando acesso autorizado; ainda não há checkout nem pagamento autenticado confirmado.
- Logs anteriores mostraram apenas inicialização/encerramento. Acrescentado diagnóstico interno mínimo: TRANSPORTE, HTTP com status 400–599, ou RESPOSTA_INVALIDA. Nunca registrar corpo da resposta, token ou dados do comprador. Erro público e bloqueio de repetição preservados.
- Onze testes locais de checkout/pacote Edge aprovados. Adaptador e entrada atualizados somente em criar-checkout-sandbox da homologação, versão 2 ACTIVE; demais dependências implantadas preservadas.

## Recuperação somente leitura de checkout — 24/11/2026
- Login no painel PagBank Sandbox retornou à tela inicial sem causa explícita. Não insistir em novas tentativas automáticas, não presumir senha incorreta nem contornar controles.
- Novo adaptador interno server/consultar-checkout-sandbox.js usa somente GET no host fixo sandbox.api.pagseguro.com/checkouts/CHEC_id, com TLS, timeout, sem redirecionamentos ou retries.
- Exige contexto confiável do servidor: checkoutId, UUID interno, referência tf-sandbox-UUID e valor. Confere identidade, item, quantidade, valor e ausência de acréscimos/descontos/frete/recorrência.
- Retorno mínimo: estado ACTIVE/INACTIVE/EXPIRED, valor e flags pagamentoConfirmado=false/liberarRepasse=false. Não retorna dados do comprador, links, pagamentos associados ou corpo bruto; não escreve no banco.
- Quatro testes locais aprovados e incluídos no workflow financeiro. Consulta não implantada como endpoint público e não executada com credencial real.
- Continua pendente recuperar CHEC_id da tentativa incerta, referência tf-sandbox-89934739-87f9-4c53-b8ca-8b757dd81f53. O endpoint oficial exige o ID: https://developer.pagbank.com.br/reference/consultar-checkout . Não há consulta por referência comprovada para este produto. 404 não prova que uma criação anterior falhou; não reabrir o claim nem reenviar POST.

## Interface após checkout incerto — 24/11/2026
- Resultado HTTP malsucedido, falha de rede ou resposta inválida deixam Gerar checkout sandbox desativado, com orientação para conferência. Reabrir a mesma preparação durante a sessão mantém o bloqueio, sem nova chamada.
- O bloqueio de interface é adicional; o claim durável do servidor continua impedindo outro POST ao provedor após recarga/logout. Estado de sessão não é persistido no navegador.
- Teste de navegador ampliado para rede, HTTP 503 e link/resposta inválidos, verificando reabertura e contagem de requisições.
- Cinco testes locais de envios duplicados passaram. Execução local de Chromium impedida por socket() Operation not permitted antes dos testes; validar interface pelo GitHub Actions antes de publicar.

- Validação remota concluída: geral/interface 45526874590, financeiros 45526874544, concorrência 45526874565 e prévia 45526874554 com success no commit 878ba44f405b78514903ffe454c8c4301eb787c4.
- Prévia privada empacotada da fonte f16181b01a72e5f7ba94903129b6abaa45aa8dec. Publicação solicitada, ainda pending/publishing; consultar deployment_id appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3e0a42f6871881918a4b8d34b6a0e48e antes de afirmar que está disponível. Version_id appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_fcb7075cc084819182a6eabbd24a3bdc. Acesso permanece somente ao proprietário.

## Publicação confirmada e escopo documental — 24/11/2026
- Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3e0a42f6871881918a4b8d34b6a0e48e confirmado succeeded/ready. As anotações anteriores pending descrevem o momento do envio, não o estado atual.
- Plano em docs/PLANO-VERIFICACAO-PRIVADA-PROFISSIONAIS.md define etapas fictícias, acesso específico, isolamento, auditoria e decisões pendentes. Não houve coleta de documentos, criação de bucket, nova permissão ou selo de verificação.
- Integração real do checkout continua bloqueada pela tentativa incerta sem CHEC_id. Não repetir POST nem tentativas de login no PagBank sem mudança relevante.

## Consulta autenticada da tentativa salva — 24/11/2026
- Endpoint consultar-tentativa-checkout-sandbox implantado somente na homologação, versão 1 ACTIVE. Autenticação normal no Auth; SELECT com filtro pelo titular e transação read only. Sem alteração de schema/grants, acesso ao PagBank ou mutação de registros.
- Retorna somente estado local e flags de pagamento/repasse falsas; ausência e outro titular têm o mesmo 404. Corrupção/flag financeira incompatível falha fechada. Não devolve identidade, dados do orçamento, URL ou corpo do provedor.
- Interface inclui Consultar tentativa de checkout. Estado salvo existente bloqueia novo envio; resposta inválida não autoriza reenvio. Não presume que estado criado comprova pagamento.
- 19 testes locais aprovados (checkout, duplicidade e estado). SQL da homologação em read only/ROLLBACK confirmou incerto e flags falsas; chamada HTTP sem sessão retornou 401. Fluxo HTTP autenticado testado com API de Auth simulada e PGlite, não com a sessão real do navegador.
- Aguardar CI da interface antes de publicar as novas telas. A tentativa incerta anterior não foi reenviada nem resolvida.

- CI confirmada success: geral/interface 45527910268, financeiros 45527910213, concorrência 45527910279 e prévia 45527910321 no commit 23ae7994cd7c8f52f322baa014bddf624e0def8f.
- Telas preparadas da fonte hospedada 88d63c6b3b6787f6e7d81e615212a9cf9a3f6815. Publicação privada solicitada, pending/publishing. Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5d7294fd3ca881919b39512d70659832; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_def216c744fc8191861286498bb38a34. Consultar status antes de afirmar disponibilidade.

## Consulta validada com sessão real do cliente — 24/11/2026
- Publicação da consulta confirmada succeeded/ready: deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5d7294fd3ca881919b39512d70659832.
- Após retomada do navegador, cliente entrou normalmente por código seguro. Mesmas condições de crédito à vista recuperaram a preparação 88cecf6d-cf3b-4112-a8ca-9a33d767a58e; não foi criado outro orçamento ou checkout.
- Botão Consultar tentativa de checkout executado na interface publicada. Tela mostrou resultado incerto e manteve Gerar checkout sandbox desativado; consulta e retorno às solicitações disponíveis.
- Contagem antes/depois: uma tentativa, uma incerta, flags de cobrança real e repasse desativadas. Integração autenticada da consulta local comprovada; não comprova checkout ou notificação real do PagBank.
- Próximo bloqueio externo permanece recuperar CHEC_id/conferir a tentativa no provedor. Não repetir POST nem recriar preparação para contornar esse estado.

## Conferência externa pendente — 24/11/2026
- Pesquisa oficial não confirmou consulta por referência para recuperar checkout sem CHEC_id. Orientação geral de idempotência não foi tratada como autorização para reenvio desta tentativa.
- Rascunho pronto, não enviado: docs/RASCUNHO-SUPORTE-PAGBANK-CHECKOUT-INCERTO.md. Inclui referência, timestamp, valor e perguntas sobre criação, idempotência, acesso ao sandbox e assinatura de notificações. Sem credenciais ou documentos pessoais.
- Bloqueio principal de pagamentos é externo: obter CHEC_id/evidência de rejeição e compatibilidade do webhook. Consulta local, bloqueio de duplicação e testes automáticos não substituem isso. Não ativar pagamentos reais.

## Revisão de prontidão consolidada — 24/11/2026
- Documento docs/REVISAO-PRONTIDAO-TRAMPOFACIL.md separa evidências internas, pendências externas e condições para propor lançamento.
- Consulta atual: um checkout registrado, zero flags reais ativas, zero notificações recebidas e zero notificações financeiras. Advisors sem mudança em relação aos avisos já registrados.
- Não foram criados novos testes, alterado código executável, reenviado checkout ou modificada produção nesta revisão. Não confundir consolidação de evidências com conclusão da integração PagBank.

## Solicitação ao suporte — resultado não confirmado
- Proprietário autorizou explicitamente encaminhar nome, contato, documento e relato ao suporte PagBank pelo formulário Pipefy. Dados pessoais ficaram no formulário externo; não copiar para este repositório.
- Formulário oficial preparado e botão Abrir Chamado acionado uma única vez. O hCaptcha exigiu arrastar uma letra; proprietário relatou dificuldade e recebeu controle manual.
- Após retorno de controle, desafio não estava mais visível; botão Abrir Chamado permaneceu desativado. Não houve tela de sucesso ou número de protocolo observado.
- Situação do chamado: ENVIO NÃO CONFIRMADO. Não registrar como aberto e não duplicar o envio sem conferir confirmação no canal de contato/suporte. Rascunho técnico continua em docs/RASCUNHO-SUPORTE-PAGBANK-CHECKOUT-INCERTO.md.
- Login no sandbox e envio do suporte são bloqueios distintos. Não há checkout ou pagamento confirmado e nenhum novo POST de checkout foi feito.

## Busca e organização das solicitações — 24/11/2026
- Cliente e profissional podem pesquisar título/descrição dos pedidos carregados, sem distinção de acento/maiúsculas; filtros por enviadas/recebidas e situação combinam entre si. Botão Limpar filtros restaura a lista.
- Busca e tipo são apagados ao trocar de sessão; pesquisa não cria requisições ao servidor e não é persistida. Aviso de escopo explica a paginação para pedidos anteriores.
- Sete testes locais de segurança/duplicidade e regressões de finanças, valores, sessão, estados, contratação, rascunhos e interface aprovados. Chromium local ausente; aguardar teste de navegador no CI antes de publicar.
- Teste de navegador ampliado para busca, filtros combinados, limpeza, ausência de novas chamadas e troca de conta.

- CI aprovada no commit 583e295c43f690171dbf1d4c14767f7daad4c0c9: geral/interface 45606175322, financeiros 45606175133 e concorrência 45606175189. Correção do seletor de teste após falha inicial; não houve publicação com CI falhando.
- Fonte hospedada f7cc8f75fdbac1704c50b2cfafba17a851ae291e. Atualização privada solicitada e ainda pending/publishing: deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_4b81dfeb75e8819183aeae92d9f9e314; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_4bfb12b433248191be719cb4d1aeaba8. Consultar status antes de afirmar disponibilidade. Acesso restrito ao proprietário preservado.

## Resumo de solicitações e última atualização — 25/11/2026
- Publicação anterior dos filtros confirmada succeeded/ready, deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_4b81dfeb75e8819183aeae92d9f9e314.
- Painel mostra contagens das solicitações carregadas por situação e pendência de ação da conta, explicitamente antes dos filtros e sem presumir totais do banco.
- Cada pedido mostra a última atualização com elemento time e horário de Brasília. Não representa agendamento ou início do serviço.
- Contagens são limpas na troca de sessão. Sem consulta adicional, alteração de banco ou efeito financeiro.
- Sete testes locais e regressões aprovados; aguardando CI de navegador antes de publicar novas telas.

- CI confirmada success no commit 33c551b6ddfed609fc0e80988b8163bf948c18d6: geral/interface 45617330934, financeiros 45617330968, concorrência 45617331245 e prévia 45617330959.
- Fonte hospedada dfc1d088c8cd799da87b5f036892d2164a58e13e; publicação privada solicitada pending/publishing. Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_4574e30c8a88819189f8ff34869c34bd; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_9ed9fedc7c5481918703ec04025fb3e2. Consultar antes de afirmar conclusão.

## Retorno do histórico ao pedido — 25/11/2026
- Publicação do resumo e datas confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_4574e30c8a88819189f8ff34869c34bd.
- Ao voltar do histórico, lista continua sendo atualizada; foco retorna ao título do pedido se ele estiver entre os carregados e passar nos filtros. Não força exibição de pedido filtrado ou fora da página.
- Respostas após outra navegação, busca mais nova ou troca de conta não alteram o foco. Rascunho e incerteza de mensagens mantêm comportamento anterior.
- Doze testes locais de sessão/duplicidade e regressões aprovados. Teste de navegador ampliado para foco após atualização e preservação da busca; aguardar CI antes de publicar.

- CI confirmada success no commit 79afc04b450dd6b8872dbf77b906b5540d892500: geral/interface 45618154895, financeiros 45618154958, concorrência 45618155170 e prévia 45618155079.
- Fonte hospedada c5ed5724721ec4b0992fd68956e906891386228f. Publicação privada solicitada pending/publishing: deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_940228f975a8819199fcdb4e22d2f65a; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_d1240a64eee48191a99a455708497b25. Consultar antes de afirmar disponibilidade.

## Avaliação privada após conclusão — implementação de 25/11/2026
- Revisão confirmou ausência de avaliações no código, tabelas e migrações da homologação.
- Implementada nota de 1 a 5, uma por solicitação concluída, registrada pelo cliente e lida apenas pelas partes. Sem comentário livre, reputação pública ou impacto financeiro.
- Migração gerada pela CLI: supabase/migrations/20261125125859_avaliacoes_servico_homologacao.sql. RLS e grants restritos; autor/data definidos no servidor, sem UPDATE/DELETE ou SECURITY DEFINER.
- Tela consulta antes de oferecer registro; resposta perdida exige consulta, sem reenvio automático. Autor, solicitação, nota e data são validados antes de exibir.
- Testes PGlite e regressões locais aprovados. CI de navegador pendente; estrutura ainda não aplicada remotamente e novas telas ainda não publicadas nesta etapa.


## Avaliações privadas — validação e implantação em 25/11/2026
- Código: 898ca9756b729b2099491eeec3f05d1e4030b773; ajuste da prévia: 5ae299799810a09136ebaf79b1222a7a77839908. As quatro verificações GitHub Actions passaram (interface/browser, financeiro, concorrência e pacote da prévia).
- Migração avaliacoes_servico_homologacao aplicada somente em asdszqtpydiowgerxwee. RLS ativa, INSERT restrito a solicitação/nota; autor e data definidos pelo banco, sem UPDATE/DELETE e sem leitura anônima.
- Ensaio remoto validar_avaliacoes_rollback.sql passou com roles reais no fluxo completo até conclusão, inserção única, bloqueio de alteração, terceiros e sessões anônimas. ROLLBACK final; zero avaliações persistidas. Nenhuma avaliação criada em nome das contas existentes.
- Advisories de segurança antes/depois iguais: INFO rls_enabled_no_policy e WARN auth_leaked_password_protection já existentes.
- Publicação privada solicitada: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5f256e4ca5588191826ee1c075631ed2; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_b1a1597c83dc81919364c837929e2ee7; fonte f91221b37c4a8c24858db554c2fc34c73d49301c. Retorno pending/publishing; confirmar no próximo turno, sem afirmar publicação concluída.
- Pagamentos reais/repasse continuam desabilitados; tentativa PagBank incerta segue bloqueada e depende de conferência externa.


## Avaliações disponíveis na prévia privada — 25/11/2026
- Confirmado succeeded/ready no deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5f256e4ca5588191826ee1c075631ed2, fonte f91221b37c4a8c24858db554c2fc34c73d49301c. As anotações pending anteriores são históricas.
- CI do registro b446f24b1139c630d174713c771651c2ff367257 também aprovada: geral/interface, financeiro e concorrência. Nenhum novo teste manual repetido.
- Revisão de prontidão atualizada com as avaliações entregues e situação correta do suporte: envio não confirmado, sem protocolo. PagBank continua dependente da conferência externa; não reenviar checkout.
- Sem alterações executáveis, banco ou acesso nesta confirmação. Produção e pagamentos reais preservados.


## Data da avaliação e integração da tela — 25/11/2026
- Avaliação confirmada agora exibe data/hora em Brasília com elemento time e datetime ISO. Falha ou nova consulta oculta a data anterior; sem alteração do contrato ou do registro no banco.
- Teste da aplicação completa com API simulada cobre persistência visual após recarga sem POST, consulta tardia após logout e retorno ao login após 401. Usa os scripts reais do index.html, além do ensaio isolado anterior.
- Sintaxe e três testes locais de acesso/segurança aprovados. Teste de navegador aguardando CI; ainda não publicada esta alteração de tela.

- CI aprovada no commit 49e3b6fd8a7f71c3d784f14d2951fcf06f054807: suíte geral 45621476099 (253 testes, zero falhas), financeiro 45621476135, concorrência 45621476003 e prévia 45621476193. O novo teste da aplicação completa passou.
- Fonte hospedada eff5d05865074ae26529621b1009d6e95994264c. Publicação privada solicitada pending/publishing; deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_58cf280a15948191b717e5f527c81dc0; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_5d7ee60474d48191853ce85bdaf83447. Conferir status no próximo turno antes de afirmar conclusão. Acesso continua somente do proprietário; banco e pagamentos não alterados nesta etapa.


## Saída do cadastro sem perda acidental — 25/11/2026
- Publicação anterior da data da avaliação confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_58cf280a15948191b717e5f527c81dc0.
- Corrigido Voltar nos cadastros de cliente e profissional: se houver campo alterado, confirmar antes de descartar. Cancelar mantém campos, modalidade e contador; aceitar limpa antes de voltar. Formulário vazio segue sem confirmação.
- Teste de navegador em largura de celular cobre cliente, modalidade, descrição, recusa/aceite e ausência de chamadas externas. Sintaxe validada; CI pendente antes de publicação.

- Após ajustar o seletor do teste, CI geral aprovada no commit 46e96624c775bb49870399c6c9c4676b21b7e9f7: run 45623671597, 254 testes aprovados e zero falhas, incluindo confirmação/cancelamento em tela de celular. Financeiro 45623671587 e concorrência 45623671428 também success; prévia e cadastro inclusivo já haviam passado no commit de implementação 29025513b5abf9f062eaf5d7e12f10104f68f7d9.
- Fonte hospedada e0ab99652648a84ab2cc541dfe945cd61439086a. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_08857e694fb081918c045300f53b326b; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_55be58f6edd08191a318da1e41398a92. Conferir no próximo turno antes de afirmar conclusão. Somente comportamento do botão Voltar do cadastro; não garante preservação após recarga/fechamento do navegador. Sem armazenamento de novos dados, alteração de banco ou efeito financeiro.


## Proteção de alterações no perfil — 25/11/2026
- Saída do cadastro publicada e confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_08857e694fb081918c045300f53b326b.
- Atualizar cadastro/trocar tipo agora pede confirmação se houver alterações não salvas no perfil. Cancelar conserva campos e restaura o seletor para o tipo em edição. Perfil sem mudanças recarrega normalmente.
- Referência em memória atualizada somente após carga/gravação confirmada. Falha de gravação mantém proteção; logout continua limpando dados sem confirmação. Disponibilidade preserva o rascunho.
- Teste da aplicação com API simulada cobre cancelamento, troca cliente/profissional, gravação confirmada e falha, modalidade e logout. Aguardando CI antes de publicar.

- CI aprovada no commit caf73a54fc27a785475a8f29f2b2eed93bc7cefd: geral/interface 45625746013 (255 testes, zero falhas), financeiro 45625745985, concorrência 45625746091 e prévia 45625745925. Nove testes locais de sessão/segurança também passaram.
- Fonte hospedada 8f38ad6efb5b79b335531768836aee8dbb06dcda. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_ad07e404b17c8191bd9fc2af6b070d99; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_4dd26ce0a24481919a1a867ad35895e3. Conferir no próximo turno antes de afirmar disponibilidade. Proteção cobre recarga pelo app e troca de tipo, sem promessa de recuperar após fechamento ou recarga do navegador. Sem alteração de banco ou pagamento.


## Aviso contextual de conexão — 25/11/2026
- Proteção da edição de perfil publicada e confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_ad07e404b17c8191bd9fc2af6b070d99.
- Confirmado timeout de 15 segundos já existente nas chamadas; preservado.
- Aviso de perda/retorno da conexão com role status e aria-live. Orienta conservar a tela e conferir envio pendente antes de repetir. Não envia, consulta, recarrega, salva ou limpa dados automaticamente.
- Eventos online/offline indicam a conectividade do dispositivo; não comprovam disponibilidade do Supabase nem resultado de gravação. Não há promessa de funcionamento offline ou persistência após fechar a página.
- Testes locais de segurança e regressões aprovados; teste de navegador com rede offline/online, foco, preenchimento e zero requisições aguardando CI antes de publicar.

- CI aprovada no commit 05ff6455cb79cddc6681b6cdfd7ffb8b39aa9363: geral/interface 45626595596 (256 testes, zero falhas), financeiro 45626597535, concorrência 45626595548, prévia 45626595591 e cadastro inclusivo 45626595686.
- Fonte hospedada ef6af1a2ba18f8eb9d728fd68c4bf5bf24d2634c. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_45a5a68d178081919b0f04ce52e5a979; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_40236a31f630819189a90d60fd337850. Conferir status no próximo turno antes de afirmar conclusão. Nenhuma nova persistência, requisição de recuperação ou alteração financeira.


## Identificação do serviço nas confirmações — 25/11/2026
- Diálogos de proposta, aceite, início, entrega, conclusão e cancelamento exibem o título do serviço. Atualizar proposta exibe valor anterior e novo para conferência antes da decisão.
- Nenhuma regra de transição, payload, autorização ou pagamento alterada. Sintaxe e regressões locais aprovadas; validar a suíte existente de interface antes de publicar. Sem novos testes para simples alteração de texto.


- CI confirmada success no commit 2b2e0c589f96e7613ca581e24f8af30bf0ba2c44: geral/interface 45627923791, financeiro 45627923745, concorrência 45627923735 e prévia 45627923862. Conferência na página Actions; nenhum teste manual repetido.
- Arquivo dist/servicos.js da prévia comparado integralmente ao servicos.js desse commit, com igualdade confirmada e sintaxe aprovada. Fonte hospedada 9d1c466fa58400f2fa1670b53999f32b6bb815ef.
- Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_f902ffe516988191878a1788a4f10800; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_ce3eb28b0044819184a6ce0f32df817e. Confirmar status no próximo turno antes de afirmar disponibilidade. Acesso somente ao proprietário preservado; nenhuma alteração de banco, produção ou pagamentos.


## Confirmações publicadas e dependência externa — 25/11/2026
- Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_f902ffe516988191878a1788a4f10800 confirmado succeeded/ready; fonte 9d1c466fa58400f2fa1670b53999f32b6bb815ef. As anotações pending anteriores são históricas.
- Revisão de prontidão consultada: a próxima ação do checkout depende de confirmação do suporte/provedor, sem novo CHEC_id ou evidência de rejeição disponível nesta conversa. Necessário obter do proprietário eventual confirmação/protocolo recebido antes de duplicar o chamado.
- Nenhum novo ensaio, repetição de login, coleta documental ou POST de checkout executado. Sem nova funcionalidade ou resolução financeira nesta conferência.


## Retomada do aplicativo sem dependência do PagBank — 26/11/2026
- Proprietário solicitou adiar o suporte externo após desgaste com formulários, CAPTCHA e transferências. Não exigir ligação ou novos ensaios manuais para continuar o aplicativo. Caso geral 75359297 registrado, sem evidência de encaminhamento técnico. O checkout incerto permanece preservado; não repetir POST nem habilitar pagamentos reais.
- Implementado pedido de confirmação ao Voltar à busca de nova solicitação com título, descrição ou modelo alterado. Cancelar conserva campos, contador, aviso e tentativa em memória; confirmar descarta e volta à busca. Pedido vazio sai sem confirmação, operação pendente não navega. Logout continua limpando dados, sem confirmação adicional.
- Não há persistência após recarga/fechamento. Nenhuma alteração de banco, permissões ou fluxo financeiro.
- Commits de código 106b12e90245ef646cc1ef36e7e78e566a5a3c1e e testes 361f8605031be3c42ebada58ea881ce83fb785b1. Quatro testes locais passaram; CI geral/interface/regressões 45805601078, financeiro 45805601112 e concorrência 45805601314 concluídos success; prévia 45805582596 e cadastro inclusivo 45805582511 success no commit de implementação.
- Fonte hospedada 6db09b549bd002fb97cff8ebfdcd750ddfc46af2. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_7298bffaa5d481918330219eac14e745; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_d15a422f75c88191b5ee1d114f592d06. Confirmar status antes de afirmar disponibilidade. Acesso somente ao proprietário preservado.


## Ordenação de solicitações carregadas — 26/11/2026
- Proteção de saída da nova solicitação confirmada publicada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_7298bffaa5d481918330219eac14e745. Cabeçalho acima identifica a última publicação confirmada, não a atualização ainda em processamento.
- Seletor permite atualização mais recente, mais antiga ou aguardando minha ação primeiro. Usa a sequência original retornada pelo servidor; escopo limitado aos cards carregados, combinado com busca/filtros. Não altera cursor, consultas, banco ou regras financeiras.
- Move os mesmos cards, preservando campos de proposta e handlers. Limpar filtros e troca/encerramento de sessão restauram recentes. Não promete preservar rascunho após recarregar a lista ou fechar o navegador.
- Implementação 2731a5b7bac0ed223a04f7de9e7f87d32a60e128; rótulo acessível corrigido em fed577ba17e3c10085025e861c83dfdaf6fd8f68; testes finais 74bd53ac52e36f9fbb98097cbc18604bad19f0bc. Falhas iniciais do ensaio de navegador corrigidas antes de publicar.
- CI final geral/interface/regressões 45807229647, financeiro 45807229830 e concorrência 45807229651 concluídos success. Prévia 45806728660 success na implementação final. Teste de navegador cobre três ordens, proposta digitada, busca, limpeza, ausência de novas consultas e encerramento da sessão fictícia.
- Fonte hospedada 30ca5c4b001f62f2b6fd06105dc314bd86376343. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3994119fb5fc8191bc852027359ddcbf; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_78044ae7741881919973c9991c4d65cb. Confirmar status no próximo turno antes de afirmar disponibilidade. Acesso continua somente ao proprietário.
- PagBank adiado a pedido do proprietário. Nenhuma ligação, formulário externo ou novo checkout solicitado/executado.


## Rótulos explícitos dos seletores — 26/11/2026
- Ordenação anterior confirmada publicada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3994119fb5fc8191bc852027359ddcbf. O filtro Aguardando minha ação já existia; não foi duplicado.
- Corrigidos 12 rótulos de select no cadastro profissional, edição de perfil, modelo de pedido, filtros, preparação de teste e simulador. Associação label for/id evita incluir opções no nome do campo. IDs preexistentes e nomes de formulário preservados; regras, valores e requisições inalterados.
- Conferência HTML: 13 seletores com rótulos explícitos únicos, sem IDs duplicados. Suíte existente de interface/regressões 45807921748, financeiro 45807921771, concorrência 45807921744 e pacote 45807921776 aprovados no commit 9fbb95869345146d5ec75ff570d97d106e3ceee1.
- Fonte hospedada cad0f39d7b2536a88b829c7ca42718fab4102e2c. Publicação privada em processamento: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_7556be11a7748191b1cfc698261d3cf2; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_c9425ed6f87c81918df8a9cd3c3829fd. Confirmar status no próximo turno. Cabeçalho identifica a última publicação já confirmada.
- Nenhum banco, permissão, produção, checkout ou pagamento alterado. PagBank permanece adiado.


## Publicação dos seletores confirmada — 26/11/2026
- Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_7556be11a7748191b1cfc698261d3cf2 confirmado succeeded/ready. Fonte cad0f39d7b2536a88b829c7ca42718fab4102e2c. Cabeçalho atualizado; anotações pending anteriores são históricas.
- Nesta retomada apenas foi conferida a publicação e atualizado o ponto de continuidade. Nenhuma nova funcionalidade, teste manual repetido, alteração de banco ou operação financeira.
- PagBank segue adiado, com tentativa incerta preservada. O aplicativo não está autorizado para pagamentos reais nem lançamento em produção.


## Proteção de orçamento ao atualizar a lista — 26/11/2026
- Identificada perda de valor de proposta ainda não enviado ao usar o botão Atualizar. Campo registra somente seu valor inicial no próprio DOM; clique manual verifica diferença ou entrada numérica incompleta antes de consultar.
- Cancelar confirmação preserva valor e cards, sem consulta. Confirmar autoriza atualização; erro de consulta conserva os cards e a edição. Campo sem alteração atualiza sem confirmação. Operação ocupada não abre nova confirmação.
- Escopo desta proteção: botão Atualizar das solicitações. Não cobre outras ações que recarregam a lista, retorno do histórico, fechamento/recarregamento do navegador ou persistência offline. Logout continua limpando os dados privados.
- Código ef29948486fcba2ec3bdf65aad2b0e08abf4eb5f; teste 8efe3a249cb9c16215ed5f7c3ca681027d3c2130. Sintaxe validada; CI geral/interface/regressões 45828513461, financeiro 45828513486 e concorrência 45828513474 concluídos success. Pacote da prévia 45828512991 aprovado na implementação.
- Teste no navegador com API fictícia: cancelamento sem GET adicional; confirmação com erro HTTP 500 conserva proposta; confirmação com consulta bem-sucedida descarta; campo vazio atualiza sem diálogo; encerramento limpa a lista.
- Fonte hospedada f7cdd8113ab117d24ec729997c569baa398c73be. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_336c9392e73c81919ac691db9389d163; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_690739d9f1648191a8a91801a4d16c9b. Confirmar status no próximo turno antes de afirmar disponibilidade. Cabeçalho ainda identifica a última publicação confirmada.
- Nenhuma alteração de banco, acesso, produção ou pagamento. PagBank permanece adiado.


## Proteção de proposta ao navegar — 26/11/2026
- Publicação da confirmação no botão Atualizar confirmada succeeded/ready: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_336c9392e73c81919ac691db9389d163. Cabeçalho atualizado para essa última publicação confirmada.
- Reutilizada detecção de valores alterados. Abrir histórico/mensagens (inclusive sugestão de negociação) e botão Página inicial da lista agora pedem confirmação antes de descartar proposta não enviada. Cancelar conserva campos e tela; não limpa conversa nem inicia requisições. Confirmar restaura os valores iniciais e permite navegar.
- Botão Atualizar conserva comportamento anterior: confirmar não limpa antes da consulta; falha mantém edição. Logout continua limpando sem confirmação. Sem persistência após fechar/recarregar navegador; recarga causada por outras ações concluídas ainda não preserva propostas de outros cards.
- Código final de aplicação f0950ff70de0a0ef16958fee68c2a95a8f82d873; teste final 50cfdecd64d8c3d8b9f579b9b0b453b7aa299c33. CI geral/interface/regressões 45829502830, financeiro 45829502640 e concorrência 45829502628 success; pacote 45829198052 success na implementação final. Ajustes nos seletores do teste feitos antes de publicar.
- Teste móvel cobre cancelamento de histórico e saída sem consulta/sem perder valor, saída confirmada com descarte, além dos cenários de atualização anteriores.
- Fonte hospedada c901b840a226f08576aed724081f6229a274d1c2. Publicação privada solicitada pending/publishing: appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_ac0ed81dd0d881919426a94a7e9cfa2a; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_6899381ade488191863393f579838e35. Conferir status no próximo turno antes de afirmar disponibilidade.
- Nenhuma alteração de banco, RLS, produção ou pagamentos; PagBank segue adiado.


## Navegação protegida publicada — 26/11/2026
- Deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_ac0ed81dd0d881919426a94a7e9cfa2a confirmado succeeded/ready; fonte c901b840a226f08576aed724081f6229a274d1c2. Cabeçalho consolidado; pending anterior é histórico.
- Nesta retomada foi concluída a conferência de publicação. Sem nova implementação, reexecução manual de testes ou operação financeira.
- Próxima lacuna conhecida de propostas: recarga automática após concluir uma ação pode substituir edições não enviadas de outros cards. Antes de corrigir, definir preservação em memória condicionada ao mesmo titular, pedido, estado e versão do orçamento; nunca restaurar sobre estado atualizado de outra parte, nem manter dados após logout. Validar resposta tardia e falha sem alterar regras financeiras.
- Ambiente de execução informado indisponível nesta retomada. Não presumir nova alteração ou teste local concluído.


## Preservação de propostas em recargas automáticas — 26/11/2026
- Implementação salva na branch autorizada em 224a2ba2b6518b79be9e835c877d369a5690897d; testes finais em 0452d8f68a360a1814aad6daafaa31087e2d331c.
- Recargas automáticas recuperam apenas o valor do campo, em memória, para o mesmo ID, estado, timestamp exato e valor inicial do orçamento. Novos handlers e dados vêm da resposta atual; não transportar permissões ou closures antigas. Recuperação ocorre somente após validação de resposta e conferência da mesma sessão/versão da consulta.
- Mudança de versão/estado/valor inicial impede restauração. Entradas numéricas incompletas com badInput não são recuperadas. Pedido ausente não cria card nem rascunho persistido. Não há armazenamento local/offline.
- Atualizar manual continua com descarte explícito quando confirmado, sem restaurar a edição após sucesso; falha conserva o card. Navegação e logout mantêm as proteções/limpeza anteriores.
- CI completa: geral/interface/regressões 45832183670, financeiro 45832183722 e concorrência 45832183567 success. Prévia 45832181764 success no commit de implementação. Teste móvel verifica recarga automática da mesma versão preservando valor, timestamp novo descartando e estado aceito removendo campo; testes anteriores de confirmação e sessão permanecem aprovados.
- NÃO PUBLICADO: ambiente local indisponível, exec_command retornou No usable execution environment is available. Alteração validada e salva no GitHub, mas ainda não sincronizada com a fonte Sites. Prévia privada permanece na fonte c901b840a226f08576aed724081f6229a274d1c2, deployment ac0ed81dd0d881919426a94a7e9cfa2a já confirmado no cabeçalho.
- Próxima ação concreta quando o ambiente voltar: abrir fonte Sites pelo helper, comparar e copiar servicos.js do commit 0452d8f68a360a1814aad6daafaa31087e2d331c para dist/servicos.js; empacotar/push e publicar mantendo proprietário como único público. Não refazer testes manuais nem reenviar checkout.
- Sem alterações de banco, produção, permissões ou pagamentos. PagBank continua adiado.


## Revisão administrativa e datas de decisões — 26/11/2026
- Revisados código da autorização administrativa, aprovação, recusa e consulta privada. Controles de revisor ativo, autoavaliação, versão e consulta própria observados; não houve inspeção ou alteração das configurações remotas do banco nesta etapa.
- Melhoria de interface: datas de solicitação, orientação e recusa em Brasília com time/datetime. Limpeza após falha ou troca de conta. Sem novas consultas, permissões ou mudanças de regras.
- Código 0b5d95e27a8654c2b4550d44a11c38fa136b0852; testes ac0b91b449d9f036b67a73fb863ad538f8a66e5d. CI geral/interface/regressões 45833974781, financeiro 45833974971 e concorrência 45833974850 success; prévia 45833971649 success na implementação.
- Evidências e limites: docs/REVISAO-PAINEL-ADMINISTRATIVO-2026-11-26.md.
- NÃO PUBLICADO: ambiente local indisponível. Na retomada sincronizar tanto servicos.js pendente da preservação automática como perfil.js desta entrega. Prévia continua na fonte c901b840a226f08576aed724081f6229a274d1c2; não repetir ensaios manuais sem necessidade.
- Sem alteração de produção, SQL, banco, acesso ou pagamento. PagBank continua adiado.


## Acesso negado em decisões administrativas — 26/11/2026
- Corrigida apresentação de HTTP 403 após carregar a fila: aprovação, ajuste e recusa limpam dados/paginação e mostram área reservada, sem repetir decisão. Backend e permissões não foram alterados; a negativa já ocorria no servidor.
- Código 80297aa5ba9edaed1dcb623cab7c7f553ccec678; testes f5f4278e980f1857e0e7c7ed5425207fec66d090. CI geral/interface/regressões 45834717676, financeiro 45834717900, concorrência 45834717773 e prévia 45834715042 success.
- Testes usam API fictícia e confirmam cada uma das três decisões após negativa de acesso, limpeza da fila, controle liberado e ausência de repetição. Sem revisor ou perfil real modificado.
- Evidência atualizada: docs/REVISAO-PAINEL-ADMINISTRATIVO-2026-11-26.md.
- NÃO PUBLICADO: ambiente local indisponível. A sincronização futura deve incluir servicos.js (preservação de propostas) e perfil.js atual (datas mais tratamento de 403). A prévia continua na fonte c901b840a226f08576aed724081f6229a274d1c2; cabeçalho identifica a publicação confirmada.
- Sem alteração de banco, RLS, produção ou pagamentos. PagBank adiado.


## Busca na página de revisão administrativa — 26/11/2026
- Campo de busca por nome, serviço e cidade entre os até 50 cards carregados. Normalização de acentos/maiúsculas e combinação de termos; oculta os mesmos cards sem reconstruir formulários nem executar RPC adicional. Resultado vazio e contagem se referem expressamente à página atual, não à fila inteira.
- Busca e resultado apagados em nova carga/paginação, troca de sessão, negativa de acesso ou falha de decisão que limpa os cards. Controles aparecem apenas após uma fila autorizada com perfis. Limpar busca restaura cards e devolve foco ao campo.
- index.html 0f13b433a54b053e2645e823ccf57cfc22ed6daf; perfil.js final e0f360ca9163ef1efb93965e6bf09c38a74a6ea1; testes finais 02b9aa082c7de58ba67d78b0c733069d8638df41. CI geral/interface/regressões 45835566499, financeiro 45835566317 e concorrência 45835566367 success. Pacote 45835420641 success na implementação final. Teste com dois perfis valida busca combinada/acento, resultado vazio, limpeza sem nova consulta e tratamento de 403 de cada decisão sem estado de busca residual.
- NÃO PUBLICADO: correção salva e validada no GitHub. Sincronização futura deve incluir index.html, perfil.js e servicos.js atuais da branch, preservando os rótulos, datas, negativa de acesso e rascunhos já validados. Prévia mantém fonte c901b840a226f08576aed724081f6229a274d1c2 até nova publicação confirmada.
- Sem consulta ou mudança do banco remoto, permissões, produção ou pagamentos. PagBank permanece adiado.


## 26/11 — Auditoria de revisão e publicação privada iniciada

Auditoria somente de leitura em TrampoFacil-Homologacao (asdszqtpydiowgerxwee): cinco tabelas internas de revisão com RLS ativa e sem SELECT/INSERT/UPDATE/DELETE direto para authenticated; anon sem SELECT; schema private sem USAGE para ambas as funções de acesso. As 13 funções de revisão verificadas correspondem aos corpos SQL versionados (normalização de comentários e espaços). Wrappers públicos são invoker; funções revisao_admin são definer, com search_path vazio e execução restrita conforme os grants examinados. Foram verificadas as guardas de revisor ativo, impedimento de decisão sobre o próprio perfil e versão esperada. Nenhuma decisão administrativa ou alteração de banco foi executada. Isto não substitui teste completo autenticado via HTTP. Advisors mantêm avisos conhecidos: tabelas internas com RLS sem políticas e proteção contra senhas vazadas desativada; nenhuma configuração de Auth foi alterada.

Sincronizados os três arquivos já testados: index.html (4897677e3b48c74c378e6ee733d18c4d4a3ce0f2), perfil.js (76f0ca09a7e74ad9b30202920fbb41056f90566a) e servicos.js (b354a265dbe3e458f7c66111b6b12c0f9c03110a). Busca local no painel, datas de revisão, limpeza por acesso negado e preservação de proposta em atualização automática incluídas. Verificação de sintaxe JavaScript e git diff --check aprovadas; testes anteriores permanecem aplicáveis aos mesmos blobs.

Fonte privada enviada: 0342e21c7db4480104ca738acb09cb9559f6820c. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_b7dfb6fd84d08191ac5315e7a7f02a2d. Publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_2f6d2b938f78819189acc918ba8c601b: pending/publishing no retorno inicial. Ainda não confirmada como publicada. URL: https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site. Confirmar estado na próxima retomada, sem iniciar outra publicação. Produção e pagamentos reais permanecem inalterados; tentativa PagBank incerta não repetida.


## 26/11 — Publicação das melhorias confirmada

Consulta posterior confirmou succeeded/ready da publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_2f6d2b938f78819189acc918ba8c601b, versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_b7dfb6fd84d08191ac5315e7a7f02a2d. Busca na página de revisão, datas, tratamento de acesso negado e preservação de propostas nas atualizações automáticas estão incluídos na fonte privada 0342e21c7db4480104ca738acb09cb9559f6820c. Estado pending anterior superado. Não foi realizado novo teste manual autenticado de ponta a ponta nesta confirmação.


## 26/11 — Aviso antes de perder proposta ao fechar a aba

Implementação 408f01e7787f6ff9a4e8b7efbf07ee887c242a4c; testes 9bb5e675b3bb7cb6b7ea9a0c7f3107730f520680. beforeunload solicita aviso nativo se uma conta conectada está na lista com valor de proposta alterado e não enviado. Valor inicial/restaurado e proposta confirmada não geram aviso. O navegador determina a exibição; fechamento abrupto, especialmente em celular, pode não disparar o evento. Nenhum rascunho foi persistido e nenhuma proposta é enviada automaticamente.

CI success: geral/interface 45859041441, financeiro 45859041476, concorrência 45859041404. Teste de interface verifica cancelamento do evento para edição e remoção da proteção ao restaurar/confirmar. Sintaxe JavaScript e git diff --check aprovados.

Fonte privada 42e981d22339d1efdde99968e0a3a734f53bca5b, versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_d2013d438af081918018516cc5c48a2c, publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_2baacf6f68588191a14589fa65c7d651: pending/publishing. Confirmar na próxima retomada; a fonte confirmada no cabeçalho permanece a anterior até confirmação. Sem alterações no banco, produção ou pagamentos.


## 26/11 — Aviso de saída confirmado na homologação

Publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_2baacf6f68588191a14589fa65c7d651 confirmada succeeded/ready. Fonte 42e981d22339d1efdde99968e0a3a734f53bca5b. CI geral/interface 45859041441, financeiro 45859041476 e concorrência 45859041404 success. O estado pending anterior está superado. Sem novo teste manual autenticado nesta confirmação.


## 26/11 — Privacidade do pedido após sessão expirada

Corrigido vazamento potencial de preenchimento entre contas: o formulário mantém titular em memória; após expiração, o novo login do mesmo usuário preserva título/descrição e tentativa idempotente. Login de outro usuário limpa formulário, contador, status e tentativa anterior antes de mostrar a tela. Logout explícito limpa também o titular. A seleção pública do profissional pode permanecer, mas nenhum texto privado da conta anterior é reapresentado. Nenhum armazenamento persistente adicionado.

Corrigido também formulário que permanecia desativado após 401: a troca de sessão libera os controles da nova solicitação, mantendo guardas contra respostas atrasadas. Teste com API simulada verifica POST 401, retorno do titular com texto e controles habilitados, troca para outra conta com campos vazios e chave anterior removida; somente um POST, sem reenvio automático.

Código final 825e38d1862fef3b6e10f535895526328e3c98cb; testes dd111bb6f9b2c0378332d1dc03100e8d9e9ce82c. CI success: geral/interface 45860446844, financeiro 45860446935, concorrência 45860446808. Sintaxe JavaScript e git diff --check aprovadas. Sem alteração de banco, RLS, produção ou pagamentos.

Fonte privada 4af74b7956611d21ac24e8b789bc57c33db3cb15. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_6c0acdc670e8819184e446ff45e811e9; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_e9333b5fc4c0819189e4ef1fc16a09fd: pending/publishing. Confirmar na próxima retomada; não presumir publicada nem criar nova publicação para conferir estado.


## 26/11 — Correção de sessão e privacidade publicada

Confirmado succeeded/ready para appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_e9333b5fc4c0819189e4ef1fc16a09fd, fonte 4af74b7956611d21ac24e8b789bc57c33db3cb15. Preservação do texto para o titular, limpeza ao trocar de conta e desbloqueio do formulário após sessão expirada incluídos. CI geral/interface 45860446844, financeiro 45860446935 e concorrência 45860446808 success. Estado pending anterior superado. Sem novo teste manual autenticado nesta confirmação.


## 26/11 — Telas estreitas e nomes longos

CSS permite quebra de palavras em h1/h2/h3/h4, botões e labels; hash CSP recalculado sem relaxar a política. Código e701d488ac93af084a4e2f25a32a038b730bd2a6. Teste automatizado em Chromium com viewport móvel/toque verifica 320, 360, 390 e 768px: telas inicial, cadastro cliente/profissional, login, novo pedido, lista e simulador sem overflow horizontal; botões renderizados dentro da tela e altura >=40px. Catálogo simulado inclui nome sem espaços com 120 caracteres. Não representa teste em aparelho físico nem todos os estados autenticados.

Primeira execução 45862366634 detectou falha no teste ao medir botões de grupos ocultos; filtro corrigido para elementos renderizados no commit 42be85ede5d9e10e89a79200877b9e4bd1821e0f. Execução final geral/interface 45862641623 success, financeiro 45862641565 success, concorrência 45862641467 success, prévia 45862641479 success. git diff --check aprovado.

Fonte privada 333965503c027496e20c25c8a3864f068370316c; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_1c362985f314819183917ba3a176cb86; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5600da86293c8191ae3f88f227b8111f: pending/publishing no retorno inicial. Confirmar na próxima retomada. Nenhuma alteração de dados, segurança de acesso, produção ou pagamentos.


## 26/11 — Ajuste para celular publicado

Publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5600da86293c8191ae3f88f227b8111f confirmada succeeded/ready. Fonte 333965503c027496e20c25c8a3864f068370316c. Estado pending anterior superado. Testes móveis automatizados e regressões aprovados conforme evidência anterior; sem novo teste em aparelho físico nesta confirmação.


## 26/11 — Guia Como funciona

Tela acessível na página inicial, sem login ou consultas ao banco. Explica contratação pelo cliente, cadastro e análise do profissional, orçamento, acompanhamento e conclusão; esclarece indisponibilidade de pagamentos online e o papel limitado do acompanhamento fiscal. Sem novas operações ou permissões. Código 4f7c9b63a63f5dd9556d0646b1468daaf4601598; testes 670457fd3dcb588dac3a156f69c5f0520fff2028.

Testes verificam abertura, foco no título, retorno à página inicial e zero chamadas API; guia incluído nas verificações de largura 320/360/390/768px. CI success: geral/interface 45863359047, financeiro 45863359051, concorrência 45863359054. git diff --check aprovado; CSS e CSP preservados.

Fonte privada 74d7f208d51520698622601a86bfe346d64a9838. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_6dee5b17655881918bf1f6f8c1e411c9; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3600bc2a2a3081919469a62a20d41c45: pending/publishing. Confirmar na próxima retomada; não afirmar publicada antes de succeeded. Produção e pagamentos inalterados.


## 26/11 — Guia confirmado como publicado

Publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_3600bc2a2a3081919469a62a20d41c45 confirmada succeeded/ready. Fonte 74d7f208d51520698622601a86bfe346d64a9838. Guia Como funciona disponível pela página inicial privada; pending anterior superado. CI geral/interface 45863359047, financeiro 45863359051 e concorrência 45863359054 aprovados conforme registro anterior. Nenhuma operação financeira ou alteração de produção nesta confirmação.


## 26/11 — Ensaio privado preparado, sem abertura de acesso

Roteiro salvo em docs/ROTEIRO-ENSAIO-PRIVADO-SEM-PAGAMENTOS.md, cobrindo cliente/profissional, revisão autorizada de perfil fictício, contratação, mensagens, conclusão, isolamento entre contas e recuperação no celular. Preparação documental apenas; nenhum convite, ampliação de audiência, ensaio com novos participantes ou operação financeira executado. Acesso continua somente do proprietário. Seleção do grupo e autorização concreta de acesso ficam para antes da execução externa.


## 26/11 — Permissões do fluxo principal conferidas

Revisão somente de leitura de clientes, profissionais, solicitações, mensagens e histórico: RLS ativa; anon sem SELECT direto; authenticated sem DELETE. Predicados de titularidade/participação e políticas restritivas de autenticação conferidos. Catálogo ativo separado e busca invoker limitada a campos públicos. Evidência em docs/PERMISSOES-FLUXO-PRINCIPAL-2026-11-26.md. Não é teste autenticado completo nem auditoria de produção. Nenhum dado, grant, política, convite ou pagamento alterado.


## 26/11 — Paginação da busca limitada também no banco

Aplicada somente na homologação a função buscar_profissionais com página máxima 10000 e OFFSET limitado, preservando páginas negativas/nulas como primeira página, retorno de até 20 registros com os mesmos cinco campos públicos e permissões existentes. Código 2bd0d4dc72e0d9f32f5fec17ec95f49714a60845; testes 2e957e83dee3cdc196e14a7eb64e37e0ba09285d. CI geral 45873994148, financeiro 45873995111 e concorrência 45873994052 aprovados. Verificação READ ONLY sob anon após aplicação aprovada; invoker/search_path/grants preservados. Evidência: docs/LIMITE-PAGINACAO-HOMOLOGACAO-2026-11-26.md. Nenhum dado, acesso do site ou pagamento alterado.


## 26/11 — Botão de paginação alinhado ao limite do banco; publicação pendente

Código 60755cce9be14a366bfcea6a2dd381c05213876a: Ver mais fica oculto quando pagina >= 10000, mesmo com página completa. Testes ace86c1651dfed05a07d0c7d22374b951025da22 simulam páginas 0 e 10000 com 20 registros distintos cada, conferem manutenção dos 40 cards, botão oculto e ausência de chamada para 10001. CI geral/interface 45874509075, financeiro 45874507640 e concorrência 45874507587 success.

A alteração da tela ainda NÃO foi publicada: executor indisponível impediu preparar/enviar a fonte Sites. Próxima retomada: sincronizar somente servicos.js a partir do blob 6b4d65a7d818ad38f3f6907a019afa212233bf8e, validar estado remoto e publicar via helper habitual na homologação privada. Fonte hospedada confirmada continua 74d7f208d51520698622601a86bfe346d64a9838. O limite no banco já está aplicado e verificado; pagamentos e audiência não foram alterados.


## 26/11 — Azul escuro e laranja forte solicitados pelo proprietário

Paleta em index.html, commit c3d894f8fdf577f787c439a571a18b265ed79f31: cabeçalho azul-marinho #0b1f3a / #173f70, títulos/ações secundárias #12345b, botões e acentos laranja #ff7900 com texto #102b50. Cartões brancos preservados, voltar em azul claro, buscas populares em laranja suave. Hash CSP atualizado sem relaxar política. Prévia local inspecionada visualmente no navegador; contraste calculado de texto azul sobre laranja 5,38:1, branco sobre azul 12,59:1 e azul sobre laranja claro 11,29:1.

CI geral/interface 45885674266, financeiro 45885674089, concorrência 45885674054 e prévia 45885674031 success. git diff --check aprovado. Publicação também inclui servicos.js blob 6b4d65a7d818ad38f3f6907a019afa212233bf8e (limite do botão Ver mais), já validado anteriormente e pendente do executor.

Fonte privada enviada 8c4497fa2ad0d25e5cad3731e2f8714a7d89e91b. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_7ed76b46aab881918de986198b908c26; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_953a2bb3e398819195fadc48ed2847b4: pending/publishing. Confirmar na próxima retomada; não marcar como publicada antes de succeeded. Não houve alteração de dados, produção, audiência ou pagamentos.


## 26/11 — Modelo escolhido: azul-marinho, letras brancas e detalhes laranja

Primeira paleta confirmada succeeded/ready na publicação 953a2bb3e398819195fadc48ed2847b4 (identificador completo no cabeçalho), incluindo ajuste pendente do botão Ver mais. Proprietário preferiu a sugestão 1 após avaliar o laranja predominante.

Nova alteração CSS em 825a491e5fdab3216f0692928eee017a614c66d2: botões #12345b com texto branco e bordas de 2px #ff7900; Voltar preserva fundo claro/texto azul e borda discreta. Cabeçalho azul e acentos laranja preservados. Hash CSP atualizado sem relaxamento. Contraste branco/azul já calculado em 12,59:1. Inspeção visual da prévia confirmou o modelo. CI geral/interface 45886474111, financeiro 45886474195, concorrência 45886474168 e prévia 45886474286 success; git diff --check aprovado.

Fonte privada nova 4bfc4b983adc3d77d39bd21901f048b5a858a493. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_d0d902754e5c819192357c251be7a14c; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_79a8bf9f5cec8191b7bf2e0873714494: pending/publishing. Confirmar na próxima retomada; cabeçalho permanece com última publicação confirmada até succeeded. Sem alterações funcionais, dados, acesso ou pagamentos.


## 26/11 — Destaque laranja no título de boas-vindas

Modelo de botões azul/branco confirmado succeeded/ready antes desta edição. A pedido do proprietário, título inicial mantém Bem-vindo ao em azul e destaca TrampoFácil! em #c45100, com faixa decorativa #ff7900 abaixo. Texto acessível do heading preservado; alteração somente visual. CSS/CSP conferidos, git diff --check aprovado. Código ac73b16377917222fb0b8c170c2d6f7f967e77a6; CI geral/interface 45886924354, financeiro 45886924175, concorrência 45886924201 e prévia 45886924405 success.

Fonte nova aa7b8e231434e9ccf91adf62416a58f66ae769fb, versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_941e7e704f4c8191bc0886e101f05409, publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_f0cf740c31d08191b6aa55974e8bad53: pending/publishing. Confirmar na próxima retomada; ainda não presumir publicada. Sem mudanças de dados, permissões, funcionalidade ou pagamentos.


## 26/11 — Apresentação dos profissionais e suporte por e-mail

Proprietário aprovou visual azul-marinho/branco com detalhes laranja e título destacado. Publicação anterior do título confirmada succeeded/ready. Proprietário informou ter enviado e-mail ao suporte PagBank; não há resposta/protocolo técnico confirmado nesta conversa. Manter tentativa sandbox incerta sem reenvio.

Melhoria autorizada do catálogo: iniciais decorativas sem foto inventada; nome, serviço e cidade destacados; descrição longa com resumo e details nativo para texto completo. Somente mesmos dados públicos, renderizados com textContent, sem avaliações públicas, selo de verificação ou informações pessoais adicionais. CSS/CSP atualizados. Commits HTML 1ac27e19afd5592d468fd5fd87a1648471b4cf1e e JS a8c79441847f9790d92c3008346da713f6871d09; testes finais 411f4c5bba7056a0f7d9087efeb00910a4b031f3. CI geral/interface 45896838367, financeiro 45896838374 e concorrência 45896838364 success. Testes móveis incluem abrir/fechar descrição completa, preservar quebras e evitar overflow nas quatro larguras. Sintaxe JS e git diff --check aprovados.

Fonte nova 057b11c1c8ef0f15e31ee173fb949e5a7fa5bdb4. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_6fd76a28df0481919147dc2ace788e07; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_b314f55a4c688191a625eaa32bb19978: pending/publishing. Confirmar na próxima retomada. Sem mudança de banco, audiência ou pagamentos.

Durante esta entrega, proprietário perguntou sobre garantia/reclamação/reembolso. Foi consultado CDC arts.20/24/26/49 e orientação Procon-SP. Nenhuma política de disputa, retenção, repasse ou estorno implementada automaticamente; isso depende de definição operacional e revisão jurídica aplicável. Prazo legal de reclamar não equivale a reembolso automático ou prazo de repasse.


## 26/11 — Reclamações privadas e risco de repasse

Proprietário autorizou implementar atendimento de reclamações e estudar proteção contra reembolso após repasse. Entrega funcional apenas na homologação: relato inicial do cliente por pedido, resposta inicial do profissional e fila administrativa para revisor ativo já existente. Partes não alteram/apagam relatos, autoria e data protegidas; sem anexos. Nenhuma decisão, notificação, SLA, bloqueio bancário, liberação, repasse ou reembolso automático implementado. Consultar docs/RECLAMACOES-REPASSES-HOMOLOGACAO.md para escopo e pendências de custódia/reserva/contrato.

Migração supabase/migrations/20261126214707_reclamacoes_servico_homologacao.sql aplicada somente no projeto asdszqtpydiowgerxwee. Verificação: RLS nas duas tabelas, seis políticas, sem autoria inserível pelo cliente, sem UPDATE ou leitura anônima; advisors sem novos achados. Nenhum pedido ou valor alterado e nenhum relato real criado em testes. PagBank sandbox incerto intocado.

Código d1f91ace8515ae0c368ea6bb58fe57e8921f11c1; ajuste da validação de scripts 25ab0359d953e3687e5eec7ee995f9256281722b. CI geral/interface 45901158169, financeiro 45901158142, concorrência 45901158084 e prévia 45901158158 success; suíte anterior mesmo código funcional passou 267 testes e regressões. Browser local indisponível por binário ausente/download bloqueado; testes reais Chromium com API simulada executados e aprovados no CI. Arquivos publicados comparados byte a byte com os testados; git diff --check aprovado.

Catálogo anterior confirmado succeeded/ready antes desta entrega. Nova fonte privada b4a62886df49a799fa742f453024cd0485de7de6; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_dfb34035681c8191bc456f940e0f9ad3; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_5eb7d79f3bdc8191b48e2a818798997d: pending/publishing. Publicação ainda não confirmada; verificar uma vez na próxima retomada, sem presumir publicada. Audiência owner-only preservada. Sem alterações na produção ou pagamentos reais.


## 26/11 — Andamento, respostas administrativas e histórico de reclamações

Publicação anterior de reclamações confirmada succeeded/ready antes desta entrega. A pedido do proprietário, acompanhamento acrescenta status Aguardando análise / Em análise / Atendimento concluído, respostas administrativas visíveis às partes, conclusão e reabertura sem apagar eventos. Conclusão é apenas do atendimento, sem reembolso, quitação financeira ou limitação de direitos. Consulta manual do histórico paginada por versão; avisos/notificações automáticas ainda não implementados.

Migração supabase/migrations/20261126220117_acompanhamento_reclamacoes_homologacao.sql aplicada somente a asdszqtpydiowgerxwee. Verificados RLS, duas políticas, sem INSERT/UPDATE/DELETE direto nem leitura anônima; wrappers públicos invoker e funções internas definer com search_path vazio. Sem novos advisors (9 INFO private sem política + 1 WARN proteção de senhas anterior permanecem). Nenhuma exclusão de dados, evento real de atendimento criado ou movimentação financeira. Tentativa PagBank incerta preservada.

Código funcional 8cb57b483ab2484d7ecc1e6800c54059170a2da3; teste concorrente fe9b08e20b04afdcdc8c5fb02d1a0edb63e17576; fixture HTTPS corrigida 79cbb548a5694dbf98d410bbecbaf1a3d025b8a1; texto de acompanhamento 614e2387f8cd8c26f8ca02e893d260cc92792ebd. CI final: geral/interface 45902696070, financeiro 45902696002, concorrência 45902696012 e prévia 45902696033 success. Suíte anterior funcional passou 269 testes e regressões; mesmo código de testes no CI final. Concorrência PostgreSQL comprovou disputa de lock em conexões independentes, idempotência, conflito de revisão e revogação. Browser testa envio incerto, conclusão, 60 eventos em duas páginas, HTML inerte e troca de sessão. git diff --check aprovado; fonte de interface comparada aos arquivos testados. Ver docs/RECLAMACOES-REPASSES-HOMOLOGACAO.md.

Fonte privada 9e680a00a35a33cb8a59ddd44280c8aabc336207. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_4e83672428988191825c721f2c9d3e69; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_7abf986c31e081919a4f044a8a43b902: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada. Audiência owner-only preservada; nenhum pagamento real habilitado.


## 26/11 — Meus avisos: respostas e atualizações de atendimento

Publicação anterior de acompanhamento confirmada succeeded/ready. Entrega nova na homologação: Meus avisos lista a resposta inicial do profissional para o cliente e atualizações administrativas para ambas as partes. Consulta ao abrir a área ou Atualizar avisos, marcação individual de leitura, resumo de não lidos entre itens exibidos e atalho Ver solicitação. Paginação estável por cursor composto, 50 itens mais sentinela. Sem envio externo ou alertas em segundo plano; novos pedidos e mensagens de conversa ainda fora desta entrega.

Código 45105ee26c01fc89cd9498bbd661e8c2c31de463. Migration supabase/migrations/20261126222715_avisos_atendimento_homologacao.sql aplicada somente em asdszqtpydiowgerxwee. Recibos privados com RLS, sem privilégios diretos de leitura/escrita para authenticated/service_role; função de leitura confere destinatário por auth.uid(), sem parâmetros de outro usuário ou horário. Funções invoker públicas e definer internas com search_path vazio. RPCs sem execução por anon. Advisors sem novos achados: 9 INFO e 1 WARN anteriores mantidos. Nenhuma exclusão de dados, leitura real criada em testes ou movimentação financeira; tentativa PagBank incerta intocada.

CI geral/interface 45905274412 passou 271 testes e regressões; financeiro 45905274351, concorrência 45905274318 e prévia 45905274448 success. Testes novos cobrem destinatários, leitura individual/idempotente, cursor com empate de horário e microssegundos, acesso negado a terceiros/anônimos, perda de resposta sem repetição automática, paginação de 60 avisos, navegação, texto inerte e descarte de resposta após troca de sessão. Arquivos de interface comparados aos testados; git diff --check aprovado. Detalhes em docs/RECLAMACOES-REPASSES-HOMOLOGACAO.md.

Fonte privada 7d1538bb563eec9109a16d0a3ca5e663e1989edf. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_08e3df8b8a1c8191a9e12795e5e2a82a; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_c0f5d607c0dc8191ab6d5fbddf793af2: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir publicada. Acesso owner-only preservado. Sem mudanças na produção ou pagamentos reais.


## 26/11 — Avisos das etapas de contratação

Publicação anterior de Meus avisos confirmada succeeded/ready. Nova entrega inclui solicitações, propostas, aceite, início, entrega, conclusão e cancelamento, derivados exclusivamente de historico_solicitacoes existente. Destinatário é a contraparte; autor não recebe aviso da própria ação, terceiros/revisores fora do pedido não recebem avisos. Tipos/status desconhecidos e atores alheios às partes são ignorados. Eventos antigos elegíveis também aparecem com horário original. Consulta manual; sem push ou envio externo. Conversas ainda não incluídas.

Código a28120d71c545b3ce5808c82f876350b6a22d98a. Migração supabase/migrations/20261126223635_avisos_contratacao_homologacao.sql aplicada somente em asdszqtpydiowgerxwee. CHECK dos tipos de recibo ampliado com contratacao, mantendo tipos anteriores, RLS, chave e privilégios; apenas funções internas de listagem/marcação alteradas. Triggers registrar_solicitacao e validar_solicitacao preservados; nenhum pedido, histórico ou valor alterado. Verificação pós-migração e advisors sem novos achados (9 INFO/1 WARN anteriores mantidos). Sem registros reais criados em testes, exclusão de dados ou efeitos financeiros. Tentativa PagBank incerta intocada.

CI geral/interface 45906109802 passou 273 testes e regressões. Financeiro 45906109794, concorrência 45906109829 e prévia 45906109804 success. Testes novos validam todas as etapas e rótulos, destinatários, ações próprias excluídas, privacidade, leitura idempotente, cursor com empate de horário, perda de resposta, paginação, navegação e saída/troca de sessão. Índices existentes conferidos. Fonte de interface comparada aos arquivos testados; git diff --check aprovado. Detalhes em docs/RECLAMACOES-REPASSES-HOMOLOGACAO.md.

Fonte privada abfc20f58c29f3637602096d12665d2c1f59d785; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_bdb652ed04b8819183438b760812f8a4; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_9aab148fce608191a5088505f3a101ac: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir publicada. Owner-only preservado. Pagamentos reais continuam desativados.


## 26/11 — Avisos privados de mensagens da conversa

Publicação anterior de avisos de contratação confirmada succeeded/ready. Nova entrega inclui mensagens já existentes de mensagens_solicitacoes. Só a contraparte do pedido recebe o aviso; autor, terceiros e revisores fora do pedido não recebem. Corpo da mensagem não é copiado para Meus avisos: texto genérico e botão Abrir conversa, usando abrirConversa(id) sem sugestão, envio ou leitura automática. Recibo é individual do aviso e não é confirmação enviada à outra pessoa. Mensagens antigas elegíveis podem aparecer com horário original; pode ser necessário carregar páginas anteriores da conversa. Consulta manual, sem push/envio externo.

Código a024900325d499de65b89a36c2ca6a67e2b2839b. Migração supabase/migrations/20261126224825_avisos_mensagens_homologacao.sql aplicada somente em asdszqtpydiowgerxwee. CHECK do recibo ampliado com mensagem preservando tipos anteriores, PK, RLS e privilégios; funções internas atualizadas sem mudar APIs públicas ou regras da conversa. Pós-verificação confirmou duas políticas originais da conversa e zero triggers novos de mensagem. Advisors sem novos achados (9 INFO/1 WARN anteriores mantidos). Nenhuma mensagem real criada em testes, exclusão de dados ou movimentação financeira; PagBank sandbox incerto intocado.

CI geral/interface 45907287567 passou 275 testes e regressões. Financeiro 45907287531, concorrência 45907287511 e prévia 45907287470 success. Testes novos cobrem contraparte, corpo privado não exposto, terceiros excluídos, leituras anteriores preservadas, idempotência, paginação, abrir conversa sem envio e saída/troca de conta. Fonte de interface comparada aos arquivos testados; git diff --check aprovado. Detalhes em docs/RECLAMACOES-REPASSES-HOMOLOGACAO.md.

Fonte privada b9098fc82ef213869764b5fc9718158ada171e54; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_168ec099438c819187260b31d88dbf1b; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_e8fe46df85f08191a3bd18c5e8c0408e: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir publicada. Owner-only preservado; pagamentos reais desativados.


## 26/11 — Revisão móvel: abrir solicitações antigas a partir dos avisos

Publicação anterior de avisos de mensagens confirmada succeeded/ready. Corrigido atalho Ver solicitação: se o pedido não está nos primeiros 50, faz GET pontual por ID com validação completa, participação da conta e limite de um registro. Se filtros esconderem o alvo, limpa busca/situação/direção com aviso explícito. Destaca o cartão e foca o título, respeitando conta, versão e página ainda aberta. Sem foco ou dados tardios após saída/troca de sessão.

Consulta extra habilitada somente pelos avisos; retorno normal da conversa preservado. Cursor da lista permanece intacto e páginas seguintes deduplicam o alvo. Pedido pontual é integrado à ordenação por horário com precisão de microssegundos e UUID, respeitando a ordenação selecionada. Títulos longos do resumo de reclamações quebram linha e foco fica contido no cartão. CSS/CSP por hash mantidos, sem relaxamento. Validação de pedidos compartilhada pela lista e consulta por ID; regressões comportamentais substituem as verificações do texto da implementação refatorada.

Código final 955015592e6a84a68ffec05923077fad749b10e6. CI geral/interface 45910877371 passou 277 testes e regressões; financeiro 45910877376, concorrência 45910877381 e prévia 45910877401 success. Browser em 320/360/390/768px testa aviso de pedido antigo, filtros, foco, texto longo, sem transbordamento horizontal, paginação/ordem sem duplicação; negativos cobrem conta alheia, ID divergente/ inválido, ausência, 401 e sessão substituída. API simulada, sem escrita nas solicitações; não é teste em aparelho físico ou pagamento real. Arquivos comparados aos testados e git diff --check aprovado. Ver docs/REVISAO-MOBILE-AVISOS.md.

Sem migração ou mudança no banco, autenticação, audiência, pagamentos, repasses ou estornos. PagBank sandbox incerto intocado.

Fonte privada b320d8fc1de12f09e4b1a94ed6702ff477057349; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_4f9c58b1393c8191b802acde392de362; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_526c45f6b4a08191af4b340c9e7dbf65: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir publicada. Owner-only preservado.


## 26/11 — Ajuda operacional dentro do aplicativo

Publicação anterior da revisão móvel confirmada succeeded/ready. Atualizada a tela Como funciona existente, sem duplicar página: cinco dúvidas expansíveis explicam etapas do serviço, avisos/mensagens, registro/acompanhamento de problemas, opção de cancelamento do aplicativo e diferença entre atendimento concluído e serviço concluído. Mensagens refletem funcionalidades atuais e não criam prazos de garantia, política jurídica ou promessa de reembolso. Preservados os avisos de pagamento indisponível e orientações fiscais existentes.

Atalhos para a ajuda em Minhas solicitações e Meus avisos usam navegação já existente, preservando a confirmação de saída quando há proposta em edição. Details/summary nativos com alvos de toque e foco, quebra de texto e paleta aprovada. CSS/CSP por hash atualizados, sem scripts externos ou novos dados. Alteração somente HTML/CSS: sem novo teste espelhando conteúdo; executadas as verificações existentes, IDs únicos, integridade do hash e git diff --check.

Código fd363a0f15d6da1a8c36a4a18d0bafb64ba5ee9a. CI geral/interface 45911469716 passou 277 testes e regressões; financeiro 45911469918, concorrência 45911469788 e prévia 45911469784 success. Sem mudança no banco, autenticação, transições de contratação, audiência ou pagamentos. PagBank sandbox incerto intocado.

Fonte privada cc2cdaa9ed06fe24879a10384675e22ab50536e4; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_8461787b255c8191b82ee2e3f2b2948b; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_567a082bf174819199b830390287e371: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir publicada. Owner-only preservado; pagamentos reais desativados.


## 26/11 — Consolidação de prontidão e próximos requisitos

Ajuda operacional confirmada publicada succeeded/ready: fonte cc2cdaa9ed06fe24879a10384675e22ab50536e4; deployment appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_567a082bf174819199b830390287e371. Owner-only preservado. CI funcional fd363a0f15d6da1a8c36a4a18d0bafb64ba5ee9a consultada: geral/interface 45911469716 (277 testes e regressões), financeiro 45911469918, concorrência 45911469788 e prévia 45911469784 success. Nenhuma suíte repetida por mera revisão documental.

Revisão somente de leitura no banco: RLS ativo nas nove tabelas públicas essenciais de clientes/profissionais/contratação/conversa/avaliação/reclamações. Recibos privados com RLS e sem SELECT/INSERT direto para authenticated. Cinco RPCs públicas de avisos/acompanhamento/listagem administrativa sem EXECUTE para anon. Metadados não são auditoria integral de produção. Advisors mantêm nove INFO intencionais e WARN anterior de proteção de senhas, sem achado novo ou mudança de Auth.

Fotografia local financeira de 26/11: um checkout, incerto e sem checkout_id; zero flags reais de cobrança/repasse; zero notificações sandbox recebidas e zero processamento financeiro. Não prova ausência de operação no provedor e não autoriza reenvio. Preparação/ref e claim intocados. Proprietário informou e-mail enviado ao PagBank; sem resposta técnica nova confirmada. Os prints posteriores Mercado Pago/Fattor foram expressamente desconsiderados e não alteram o estado do suporte.

Reescrita docs/REVISAO-PRONTIDAO-TRAMPOFACIL.md para consolidar a versão atual, separando avisos internos de webhook financeiro e listando evidências/limites de cada área. Atualizado docs/ROTEIRO-ENSAIO-PRIVADO-SEM-PAGAMENTOS.md com reclamação, resposta, histórico, reabertura, avisos, leitura individual, privacidade e ajuda. Ensaio com novos participantes/aparelho físico não executado; nenhum convite, identidade, decisão administrativa, documento ou pedido criado nesta revisão. Não ampliar audiência sem a autorização aplicável.

Pendências reais: resultado externo do checkout e evento autêntico/assinatura do produto; condições financeiras de custódia/reserva, repasse, reembolso e saldo; ensaio privado do fluxo atual; consolidação operacional de condições/privacidade/Auth antes de propor produção. Verificação documental permanece proposta separada, sem coleta real. Esta entrega é revisão e preparação, não funcionalidade nova, aprovação de lançamento, teste físico ou solução do PagBank. Sem alteração de código do aplicativo, banco, audiência ou operação financeira.


## 27/11 — Retomada consolidada, correção de CI e identidade oficial

Recuperados commits das outras conversas sem sobrepor catálogo/minutas/preparação de especialidades. Falha real na CI 45990154775 diagnosticada pelos logs: require em ES modules no teste novo do catálogo. Corrigida, três casos locais passaram; execução geral 46008039340 confirmou 280/280 e regressões. Sem enfraquecer teste ou retirar cobertura.

Logo aprovada recuperada de TrampoFacil-Logotipo.pdf; imagem extraída e convertida sem perda, comparação RGB integral idêntica. Aplicada na interface com tamanho responsivo, slogan, Instagram e região inicial. Hash CSP recalculado, img-src self mantido, asset incluído no empacotador. 21 arquivos do pacote conferidos byte a byte pelo hash Git com os arquivos da branch testada; não reaproveitar scripts antigos da prévia. A comparação de whitespace com a prévia anterior apontou linhas vazias finais já presentes nos arquivos da branch, sem alterar seus bytes para mascarar a diferença.

Código b9efc5eb2a476e2c1479d32ca4617794b8d54978: quatro workflows success (IDs no resumo). Nenhum teste manual em aparelho físico, contrato assinado ou evento financeiro autêntico nesta entrega. Estimativa e pendências consolidadas na revisão de prontidão, com distinção entre código pronto, proposta e dependência externa.

Fonte privada 67e6832f01cc2f9c35bec6a8fb5081ed231abecf; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_d94bd45705cc8191b14afd67205055bc; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_385a70aca6588191b6472a3552583f57: pending/publishing. Ainda publicando; confirmar uma vez na próxima retomada, sem presumir concluída. Audiência somente proprietário preservada.


## 27/11 — Múltiplas especialidades integradas

Código f2fdc90edf66d1f0b59158e8507d340b83dedc8a. Campo opcional no cadastro e Meu cadastro, uma especialidade por linha (até dez); validação de tamanho, controles, Unicode, duplicatas e repetição do serviço principal no cliente/servidor. Remoção da lista, confirmação de saída e limpeza de sessão incluídas. Revisão mostra e pesquisa a lista, e aprovação/ajuste/recusa comparam snapshot integral. Alteração exige nova análise, usando o mesmo lock da linha do perfil; catálogo inativo na mesma transação. Busca preserva os cinco campos públicos atuais, cidade, limite 20 e paginação, sem duplicar registros.

Seis verificações locais (incluindo catálogo) aprovadas; CI geral 284/284 e regressões; cinco workflows success. Browser testa cadastro, edição, remoção e aprovação com snapshot integral em 320px. PostgreSQL real prova disputa nos dois sentidos e idempotência. PGlite cobre anon/conta alheia, snapshot antigo, lista inválida, recusa, busca e legado. Sem ensaio em aparelho físico ou participantes reais.

Migração aplicada somente na homologação. Conferência posterior: RLS em profissionais e catálogo, três triggers, grant da coluna apenas para edição autenticada sob RLS, anônimo sem UPDATE, função privada sem EXECUTE comum e consulta sem resultado funcionando. Zero listas não vazias nos perfis existentes. Advisors inalterados. Não reaplicar SQL privado de preparação. Decisão técnica documentada em PLANO-MULTIPLAS-ESPECIALIDADES.md, substituindo a proposta de gravação separada por array na mesma linha para evitar estado parcialmente salvo.

Fonte privada 7e7f7637b918b3fa062212b12f7d5e914d2922fc; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_ec806b92da888191883db233a6cdff1f; publicação appgprj_6afeee187e488191b1c58ef23f6f0a98~appgdep_fc458be0818081919fb26b1a9a3261e2: pending/publishing. Ainda publicando; conferir uma vez na próxima retomada. Acesso somente do proprietário preservado.


## 27/11 — Suporte de Integrações recebido e base contratual testada

Formulário novo SIP enviado pelo proprietário em 27/11 às 12:24 (Brasília). Tela de sucesso e e-mail lido confirmam chamado 1484168775, retorno informado de até 48 horas úteis. Mensagem encontrada em Spam. É confirmação de recebimento do suporte, não CHEC_id, rejeição da tentativa ou autorização para novo checkout. Caso geral 75359297 permanece referência histórica; não reenviar formulário/e-mail automaticamente.

Publicação anterior de especialidades confirmada succeeded/ready (deployment no resumo). Nenhum teste manual já concluído repetido nesta retomada.

Implementado contratos-core.js em e91eaec4db60f899334fa1b2e45e12a1f0b5642b, com cinco testes novos. Escopo e condições obrigatórios, materiais discriminados, valores inteiros em centavos com soma exata, datas reais/cronologia, partes distintas e estrutura fechada. Retorno congelado em memória e serialização estável de formato próprio. Não gera autoria, hash criptográfico, assinatura ou contrato vigente. UUIDs/minuta ainda deverão ser derivados/conferidos no servidor autenticado. Módulo não conectado à interface nem às tabelas, sem alteração dos pedidos existentes.

CI 46025053481: 289/289 e regressões aprovadas; financeiro 46025053516, concorrência 46025053500 e pacote 46025053450 success. Ambiente executor indisponível; validação feita pelos workflows do GitHub, sem afirmar execução local. Nenhuma migração, mudança de RLS, implantação de interface, comunicação externa ou movimentação financeira nesta entrega. Próxima etapa continua persistência/versionamento, hash no servidor e aceites individuais com concorrência e autenticação antes da interface.

## Continuidade de 27/11/2026 — versões privadas de rascunho

- Código e2e62ed4dfeb54ee3e31d124672165511c9b32c8: SQL candidato e teste isolado de persistência privada, revisões imutáveis, vínculo ao orçamento e hash SHA-256 calculado no banco. Sem RPC pública ou integração às telas. Não aplicado ao Supabase.
- CI 46026929535: 290 testes aprovados, zero falhas; financeiro 46026929643 e concorrência existente 46026929704 success. O teste novo de storage usa PGlite; disputa das novas revisões em conexões PostgreSQL independentes ainda pendente.
- Pendências: registro confiável de minutas, API autenticada/idempotente e leitura pelas partes, aceites, PDF e guarda de início. Gerar migração pelo CLI quando executor disponível, completar validação e só então aplicar em homologação. Não executar o candidato manualmente como atalho.
- Esclarecimento financeiro ao proprietário: cobrança antecipada pela plataforma e repasse pós-conclusão são proposta operacional, dependente de confirmação dos recursos do PagBank; retenção, liberação e devolução automáticas não estão implementadas. Pix/crédito/débito precisam de homologação. Dinheiro direto ao profissional não passa pela plataforma e não permite estorno automático por ela. Recomendação de adiar dinheiro no lançamento ainda não é decisão aprovada nem funcionalidade implementada.
- Chamado técnico PagBank 1484168775 recebido; nenhuma resolução técnica inferida. Tentativa incerta preservada e pagamentos/repasses reais bloqueados.

## 27/11/2026 — persistência privada de aceites de ensaio e concorrência

- Retomada conferiu head bb412c2167f0a86631dc4e1d36bc0b8378ac54f8, documento e homologação asdszqtpydiowgerxwee. Consulta somente leitura confirmou ausência de tabelas de contratos/aceites. Não reaplicar especialidades nem repetir checkout incerto.
- Commits 33fc0626b7c345f5b578a569d4c252162b726715 e 48275da822f9f5f1877b0b94e15e6460a749a381; última fonte testada 358f29fa0d14b9c1e83d661499456110a0ac12a6. SQL candidato aceites_rascunho_contrato.sql registra cliente e profissional separadamente, deriva ator/papel/sessão/data e exige confirmação positiva do hash exibido da revisão atual. Sem RPC pública ou acesso direto de anon/authenticated/service_role; RLS habilitada e versões/aceites imutáveis.
- Validação de sessão: claim autenticado não anônimo, expiração, session_id existente para o mesmo usuário, not_after e lock da sessão. Tempo conferido novamente após aguardar lock do pedido. Mudança de valor, data, participantes, estado ou revisão impede aceite. Nova revisão não herda aceite anterior; evidência antiga permanece. Corrigido tratamento de participantes/status NULL no candidato de versões.
- Sete testes locais de contratos/storage aprovados; CI geral 46028997667: 296/296 testes, zero falhas e regressões aprovadas; concorrência contratual 46028997862 comprova cinco disputas em conexões PostgreSQL independentes: revisão vence aceite; aceite anterior preservado sem herança; envio concorrente sem duplicação; revogação; expiração durante espera. Financeiro 46028997832 e concorrência anterior 46028997771 success.
- Executor voltou nesta retomada; testes locais executados. CLI Supabase não instalado. Nenhuma migração gerada/aplicada: os SQLs continuam candidatos, isolados dos dados hospedados, até completar API e critérios de ativação. Não usar aplicação manual como atalho.
- Pendências contratuais: registro confiável e conteúdo integral das minutas, API autenticada de criação/leitura e aceite com retorno idempotente por operação, UI de exibição e confirmação individual, PDF verificável, guarda de início e regra explícita para pedidos históricos. Unicidade no banco evita duplicação, mas não equivale a API idempotente concluída. Estes aceites de ensaio não são assinatura disponível ao público nem contrato vigente.
- Todas as pendências financeiras solicitadas estão em docs/PENDENCIAS-FINANCEIRAS-LANCAMENTO.md: pagamento antecipado, repasse após conclusão, comissão, dinheiro/misto, etapas, reclamações/garantias/reembolsos. Sem decisão financeira implícita ou ativação. PagBank 1484168775 segue aguardando retorno técnico; sem reenvio da tentativa incerta, comunicações externas ou alteração de produção.


## 27/11/2026 — registro privado do texto integral das minutas

- Única pendência executada nesta retomada: registro confiável de minutas. Base consultada: último commit 71c13c24bca210b63c751be1b8c2ab4c1825e193 e este documento; sem auditoria de banco ou histórico de commits.
- Candidato isolado supabase/homologacao/minutas_rascunho_contrato.sql: catálogo privado sem seeds, texto integral exato em UTF-8, versão única, hash SHA-256 e data derivados pelo banco, imutabilidade, RLS e ausência de permissões comuns. Somente o responsável pela implantação pode cadastrar textos; nenhum participante/public RPC pode publicar minuta.
- Cada versão contratual recebe versão/hash da minuta por trigger, ignorando valores fornecidos pelo chamador, com FK composta para o registro imutável. O hash do snapshot continua com sua semântica anterior; o hash da minuta é evidência separada vinculada à versão, ainda sem exposição pela API. Nova minuta exige identificador novo. Não contém texto jurídico aprovado nem declara contrato vigente.
- Validação local descartável PGlite: 8/8 testes de storage, minutas e aceites aprovados. Novo teste cobre texto integral/acentos, hash comparado a node:crypto, minuta desconhecida, valores forjados de vínculo, permissões, duplicidade, edição/exclusão e nova versão sem perda da anterior. Não constitui teste de concorrência PostgreSQL da nova extensão.
- Nenhum SQL aplicado ou migração gerada; candidato pressupõe versões vazias e falha caso haja registros preexistentes sem vínculo. Não fazer backfill automático. Gerar migração pelo CLI e validar integração/concorrência antes da aplicação futura em homologação. Produção, dados hospedados, segurança e bloqueio financeiro preservados.
- Próxima tarefa: API autenticada/idempotente de criação/leitura e aceite. UI, PDF, guarda de início e decisões financeiras permanecem pendentes; nenhuma dessas tarefas foi iniciada nesta retomada.


## 01/12/2026 — API autenticada/idempotente de contratos

- Retomada na branch `codex/v16-seguranca-integracoes`, base `6b17aab2afe8bde0a8b0fa43dde598f58a628ce8`. Implementada em `supabase/homologacao/api_contratos_rascunho.sql` uma API PostgREST/RPC para criar versão, consultar histórico/minuta/aceites e registrar aceite individual.
- Criação e aceite exigem UUID de operação estável; o banco vincula chave, usuário, tipo e hash canônico do pedido. Retry idêntico devolve o mesmo recurso; mesma chave com corpo/tipo diferente é recusada. Revisão, anterior, autor, horários e hashes permanecem derivados/validados no banco.
- Consulta e operações são restritas às partes autenticadas do pedido. Aceite exige sessão válida, revisão atual e hash exibido idêntico. Histórico permite paginação de até 50 revisões; a resposta de aceite não expõe o UUID interno da sessão. Wrappers públicos são `SECURITY INVOKER`; rotinas privilegiadas ficam no schema privado, permitido somente a contas autenticadas. RPCs negadas a `anon` e `service_role`; tabelas privadas continuam sem acesso direto.
- Documentação de chamadas e corpos: `docs/API-CONTRATOS-ELETRONICOS.md`. Testes novos em `tests/contratos-api.test.js` cobrem criação, idempotência, conflito de chave, consulta/paginação, minuta integral, autorização de participantes, hash, sessão, aceite e privilégios.
- Verificação: 18/18 testes contratuais aprovados; `npm run test:local` 164/164; `git diff --check` aprovado. `npm test` totalizou 268/301; 33 testes dependentes de Chromium falharam porque o executável `/usr/lib/chromium/chromium` não existe neste executor. Não indica falha funcional da API; a suíte contratual passou localmente.
- SQL mantido como candidato isolado, sem migração gerada/aplicada no Supabase; nenhuma alteração na produção ou dados hospedados. Leitura do projeto `TrampoFacil-Homologacao` retornou `INACTIVE`; inspeção de migrações/tabelas falhou por indisponibilidade e não restaurei/retomei o projeto. A API fica disponível em PostgREST após aplicar na homologação, sobre as estruturas de versões, minutas e aceites já descritas acima. Sem implantação pública, UI, PDF, assinatura avançada ou decisão jurídica; confirmações de ensaio não declaram contrato vigente. Pagamentos reais continuam bloqueados.

## 02/12/2026 — endurecimento dos RPCs da API contratual

- Revisão de segurança: os três pontos de entrada expostos em `public` agora são wrappers `SECURITY INVOKER`. A lógica privilegiada foi movida para funções no schema privado, com `search_path` vazio, checagem de conta autenticada/participante e execução restrita a `authenticated`. O schema privado deve permanecer fora da lista de schemas expostos no Data API.
- Teste estrutural verifica que os wrappers públicos não são `SECURITY DEFINER`, rotinas internas estão no schema privado e permissões de `anon`/`service_role` são negadas. Não alterei RLS ou permissões das tabelas contratuais.
- Revalidação: 18/18 testes contratuais e 164/164 testes locais passaram; suíte geral 269/302, com os mesmos 33 testes de navegador bloqueados pela ausência de `/usr/lib/chromium/chromium`.
- Homologação restaurada no plano gratuito e em `ACTIVE_HEALTHY`. Inspeção anterior à alteração confirmou 33 migrações, nenhuma estrutura contratual existente e zero linhas nas tabelas de solicitações/negócios. Migração CLI `20261202000911` aplicada somente em `TrampoFacil-Homologacao`; inclui versões, minutas, aceites, operação idempotente e os três RPCs.
- Verificação hospedada: as quatro tabelas privadas contratuais estão com RLS habilitada e zero registros; nenhum usuário, pedido, minuta ou aceite de ensaio foi criado. ACL confirma wrappers públicos `SECURITY INVOKER`, execução apenas por `authenticated`, e nenhuma execução por `anon` ou `service_role`; rotinas privilegiadas no schema privado também negam `service_role`. Advisors de segurança não apontaram item novo (permanece o aviso anterior de proteção contra senhas vazadas desativada); três avisos de performance anteriores continuam nas políticas de clientes/profissionais/solicitações.
- A API está disponível em PostgREST na homologação, mas a criação exige uma minuta confiável no catálogo privado, que continua sem seeds. Não testei aceite com usuários reais nem alterei pedidos existentes. Produção intocada; pagamentos reais continuam bloqueados.
- Reteste após a instalação: 5/5 casos de API contratual e 164/164 testes locais aprovados. `npm test`: 269/302 aprovados; os 33 testes de navegador falharam por falta do binário `/usr/lib/chromium/chromium` no executor (o wrapper `/usr/bin/chromium` aponta para esse caminho ausente). `git diff --check` aprovado.

## 02/12/2026 — interface de consulta e aceite de contratos

- A interface agora oferece às partes autenticadas consulta do histórico de versões, minuta integral e aceites existentes; só permite aceitar a revisão mais recente, quando a solicitação permite aceite. Exibe todos os campos do snapshot, os hashes da versão/minuta e o estado de cada participante.
- Antes de exibir ou aceitar, valida correspondência da solicitação e das partes, a serialização canônica do snapshot, consistência dos valores/datas e os hashes SHA-256 de snapshot e minuta. Conteúdo é inserido como texto, nunca como HTML. A caixa de confirmação precisa ser marcada; conflito de revisão manda consultar novamente. Retry após resultado incerto reutiliza o UUID da operação, preservado durante renovação de token da mesma conta; troca/saída de conta invalida operações e conteúdo pendente.
- Implementados testes de navegador para revisão/aceite, tentativa sem consentimento, retry idempotente após resposta incerta, prevenção de XSS por texto e isolamento em troca de conta. O Chromium local `/usr/bin/chromium` não inicia porque seu executável alvo `/usr/lib/chromium/chromium` está ausente; os dois testes específicos passaram na CI.
- Não há interface para criar versão: o catálogo de minutas confiáveis segue sem sementes e não foi publicado texto jurídico. Sem PDF, assinatura avançada ou guarda de início de serviço. A interface informa que o registro técnico, por si só, não confirma vigência jurídica. Produção, dados hospedados e pagamentos reais permanecem intocados/bloqueados.
- Validação local dos módulos de contrato, storage, API e CSP: 20/20 testes aprovados; `node --check` e `git diff --check` aprovados. A suíte geral local registrou 269/304: 35 testes de navegador não iniciaram por ausência do binário Chromium. Na CI, suíte geral 304/304 aprovada (workflow 46786472703), inclusive os dois novos testes de navegador; financeiro e as duas workflows de concorrência também passaram (46786472844, 46786472966 e 46786473047).
- A verificação de prévia isolada aprovou (workflow 46786053730) após incluir o novo módulo na lista fechada de scripts. A prévia apenas prepara um artefato isolado; não publica em produção.
- A primeira execução da CI apontou uma allowlist de scripts desatualizada e seletores de teste que não refletiam o rótulo prefixado e o painel expansível da minuta. Ambos foram corrigidos; os workflows finais passaram.

## 02/12/2026 — concorrência dos retries da API contratual

- A suíte existente de PostgreSQL isolado agora aplica a migração final e cobre também retries concorrentes dos RPCs: mesma chave e mesmo corpo para criação/aceite retornam o mesmo recurso; mesma chave com snapshot/hash diferente é recusada sem criar revisão ou aceite duplicado. Minuta de texto explicitamente técnico e de ensaio é semeada somente no banco descartável local da CI, nunca no Supabase.
- Revalidação local: 18/18 testes de contratos, minutas e aceites passaram; `node --check scripts/testar-concorrencia-contratos-pg.mjs` e `git diff --check` passaram. Este executor não tem cliente/servidor PostgreSQL local, portanto a disputa entre conexões reais depende da workflow `Concorrencia de contratos isolada`, acionada pelo commit.
- CI no PostgreSQL 17 confirmou os nove cenários concorrentes (workflow 46778335292); testes gerais 302/302 e regressões aprovados (46778335465), financeiro aprovado (46778335304) e concorrência PostgreSQL anterior aprovada (46778335252). Os quatro RPC retries agora têm evidência concorrente real.
- Próxima frente: integrar a consulta e os aceites à interface, produzir uma cópia PDF e definir a guarda de início com regra explícita para pedidos históricos. Não ativar criação de contratos até haver minuta textual confiável registrada; o rascunho jurídico atual não foi publicado nem tratado como aprovado.

## 02/12/2026 — regra candidata para início de serviço

- Criado `supabase/homologacao/inicio_servico_contrato.sql`, candidato isolado. Na transição `aceita` → `em_andamento`, pedidos criados antes do instante de ativação são preservados sem exigência retroativa; pedidos criados a partir do corte exigem a última versão vinculada ao orçamento/partes atuais e aceites explícitos do cliente e profissional para o mesmo hash.
- A checagem ocorre no banco, sob o lock natural da atualização da solicitação, na mesma ordem de lock usada pela criação/aceite de versão. Falta de regra, versão válida ou qualquer aceite bloqueia o início. A tabela privada do corte é imutável e sem privilégios para `anon`, `authenticated` ou `service_role`.
- Novo teste PGlite cobre pedidos anteriores e posteriores ao corte, ausência de versão, aceite unilateral, papel/usuário incorreto, revisão mais recente sem aceites e imutabilidade/permissões da regra. 19/19 testes locais relacionados a contratos, API, storage e elegibilidade passaram; sintaxe do teste PostgreSQL e `git diff --check` passaram.
- O workflow PostgreSQL independente foi estendido com duas disputas: último aceite vence e permite o início que aguardava o mesmo lock; tentativa de início com apenas um aceite falha antes de o aceite concorrente ser registrado. A primeira execução parou no setup porque o fixture não concedia `SELECT` ao papel que faz `UPDATE ... WHERE`; a permissão foi adicionada somente ao banco descartável e a execução final passou.
- CI: 305/305 testes gerais passaram (workflow 46788715969); as duas corridas PostgreSQL contratuais e as concorrências anteriores passaram (46788715956 e 46788716245); financeiro passou (46788715982). Os quatro checks foram executados sobre a revisão final do código.
- Ainda é apenas um candidato: não foi convertido/aplicado como migração. Só deve ser ativado depois de registrar minuta aprovada e oferecer a criação de versões na interface; antes disso, bloquearia novos pedidos legítimos. PDF verificável continua pendente. Produção, dados hospedados e pagamentos reais permanecem intocados/bloqueados.

## 02/12/2026 — cópia de contrato para impressão/PDF

- Cada versão consultada agora oferece “Imprimir / salvar em PDF”. A página de impressão contém o snapshot canônico original, os dados da contratação, a minuta integral, os dois hashes SHA-256 e os aceites por papel/usuário/data; quando falta um aceite, isso aparece explicitamente.
- A cópia é montada com DOM e `textContent`, sem inserir resposta como HTML; carrega a política CSP e a folha de estilo autorizada já existentes, sem script, fonte ou recurso externo. O navegador abre a caixa de impressão e a pessoa escolhe “Salvar como PDF”.
- Os hashes permitem comparar o conteúdo da cópia com os registros consultados, mas não são assinatura do arquivo PDF: o documento exportado pode ser alterado e não certifica vigência ou validade jurídica. A interface informa esse limite; nenhuma assinatura avançada ou selo jurídico foi criado.
- Adicionado teste de navegador para cópia íntegra, hashes, minuta em texto seguro, aceite e chamada de impressão. Localmente, 21/21 testes relacionados a contratos e CSP passaram; `node --check` e `git diff --check` passaram. O executor local não tem Chromium funcional; na CI, a suíte geral passou 305/305 (workflow 46790648625), inclusive o teste da janela de impressão. Financeiro e as duas workflows de concorrência passaram (46790648403, 46790648569, 46790648451); a prévia isolada passou após incluir os estilos de impressão (46790293935). A primeira CI mostrou que a asserção buscava uma frase diferente do rótulo real do documento; a verificação agora confere os rótulos, usuário e declaração confirmada.
- A regra de início segue como candidato isolado, não aplicado. Produção, dados hospedados e pagamentos reais permanecem intocados/bloqueados.

## 02/12/2026 — preparação autenticada de rascunho na interface

- Adicionado `listar_minutas_contrato_rascunho`, wrapper `SECURITY INVOKER` com rotina interna privada; retorna somente versão, conteúdo integral e hash do catálogo confiável a partes autenticadas em pedidos com proposta válida. `anon` e `service_role` não executam as funções.
- A interface permite à parte preparar uma versão em proposta/contrato aceito, discriminando mão de obra e materiais em centavos, datas, escopo e condições. Antes do envio exige minuta selecionada, conferência local do hash e confirmação de leitura; a criação fica separada dos aceites individuais. A chave idempotente é mantida quando a resposta é incerta.
- Catálogo vazio é tratado como bloqueio explícito: a tela informa que não há minuta confiável habilitada e não envia chamada de criação. Não foi cadastrado texto, semeada minuta de ensaio ou criada versão/aceite real.
- Migração aditiva `20261202001012_catalogo_minutas_contrato_homologacao.sql` aplicada somente em `TrampoFacil-Homologacao` após confirmar estado `ACTIVE_HEALTHY`. Verificação hospedada confirma as funções com ACL restrita e zero minutas registradas. Produção não foi consultada ou alterada nesta operação.
- Testes locais de API, núcleo, persistência e regra de início: 20/20 aprovados; sintaxe e `git diff --check` aprovados. `npm test`: 271/306 aprovados; os 35 erros locais são de navegador e decorrem do executável Chromium ausente em `/usr/lib/chromium/chromium`. Na CI do commit `3d98d8e3`, a suíte geral passou 306/306 e regressões, financeiro, concorrência contratual, concorrência PostgreSQL e prévia isolada passaram (workflows 46792968879, 46792969004, 46792969322, 46792968893 e 46792969053). O teste de navegador confirmou que catálogo vazio não chama a RPC de criação.
- O PDF segue cópia para consulta, sem certificação de assinatura/validade. A guarda de início permanece candidata, não aplicada. Pagamentos reais continuam bloqueados.

## 02/12/2026 — cobertura do caminho de criação de rascunho

- Exercitei a trilha de catálogo com minuta fictícia em teste e encontrei uma referência ausente à serialização canônica, que impedia a interface de enviar qualquer criação. Corrigido o valor antes de formar a chave idempotente.
- Novo teste de navegador cobre leitura segura da minuta (sem interpretar HTML), valores cujo detalhamento soma exatamente o orçamento, datas, retry após resposta incerta com o mesmo UUID e separação entre criar rascunho e aceitar. A minuta é fixture local; o teste não usa Supabase.
- 20/20 testes locais de API, núcleo, storage e início passaram; `node --check` e `git diff --check` passaram. O executor local segue sem Chromium funcional; na CI do commit `8b743497`, 307/307 testes passaram, incluindo a criação autenticada com minuta fictícia, perda de resposta e retry idempotente. Regressões, financeiro, concorrência contratual, concorrência PostgreSQL e prévia isolada também passaram (workflows 46794021640, 46794021748, 46794021767, 46794021826 e 46794021661).
- Catálogo hospedado continua vazio e não recebeu novos dados. Nenhuma versão foi criada em homologação; produção e pagamentos reais permanecem intocados/bloqueados.

## 02/12/2026 — revisão de jurisprudência e requisitos da minuta

- Consultei fontes oficiais atuais: CDC, Código Civil, Decreto 7.962/2013, MP 2.200-2, LGPD e dois acórdãos recentes do STJ sobre marketplace/intermediação. Os casos indicam análise ligada às funções reais, defeito/nexo e promessas publicadas; não há cláusula que garanta imunidade da plataforma. A decisão sobre Booking.com é específica para hospedagem e não resolve o caso da TrampoFácil.
- Registrei os achados e requisitos em `docs/REVISAO-JURIDICA-CONTRATOS-2026-12-02.md` e atualizei a minuta existente. O documento é pesquisa de produto para revisão por advogado brasileiro, não parecer nem minuta aprovada.
- Lacuna técnica anotada: os snapshots e a cópia de impressão exibem IDs de conta, mas não identificação legível das partes nem da operadora; também não há dados estruturados para pagamentos/arrependimento integrados ao contrato. Não acrescentei CPF/endereço nem ampliei coleta de dados sem definir necessidade, base legal, acesso e retenção.
- Próxima etapa depende de validação do texto e dos dados necessários com advogado e da confirmação da identidade da operadora. Não cadastrar a minuta, ativar a guarda de início ou alterar os contratos existentes até esses critérios serem cumpridos. Catálogo de homologação continua vazio; produção, dados e pagamentos reais permanecem intocados/bloqueados.


## 02/12/2026 — trilha de autoria da versão contratual

- A consulta já devolvia `autor_usuario_id` e `criado_em`, derivados pelo banco, mas a interface não os exibia nem validava sua coerência. Agora rejeita versões cujo autor não seja o cliente ou o profissional do pedido e exige data/hora parseável.
- A interface e a cópia para impressão mostram o instante registrado pelo servidor, o papel e o ID autenticado do autor. O texto explicita que isso identifica a conta/papel no sistema, não o nome ou identidade civil. Snapshot e hash existentes não foram alterados.
- O teste de navegador cobre apresentação na cópia e rejeição de autor terceiro; passou na suíte geral da CI (46834531295). Os 12 testes contratuais não visuais passaram localmente. A suíte completa local encontrou bloqueios apenas nos testes de navegador: o wrapper Chromium aponta para `/usr/lib/chromium/chromium`, ausente neste executor. Concorrência de contratos, concorrência PostgreSQL, financeiro e prévia isolada passaram na CI (46834531304, 46834532090, 46834532719 e 46834531523). Produção, dados hospedados e pagamentos reais intocados/bloqueados.


## 02/12/2026 — validação estrita dos horários da trilha contratual

- A consulta valida agora timestamps de autoria e aceite como data/hora com segundos e fuso, além de conferir os dias civis do calendário. Rejeita valores apenas parseáveis mas fora do formato, datas inexistentes, autores terceiros e aceites malformados antes de exibir a versão.
- Testes locais: 12/12 casos de API, núcleo e início passaram; sintaxe JavaScript e `git diff --check` aprovados. A suíte geral/interface passou na CI (46835798106), junto com financeira (46835798181), concorrência de contratos (46835798260), concorrência PostgreSQL (46835798403) e prévia isolada (46835798277). Os testes de navegador confirmaram datas válidas e rejeitaram autor terceiro, data impossível e timestamp de aceite incompleto. Não altera dados, snapshot, hash, permissões, produção ou pagamentos reais.


## 02/12/2026 — ordem temporal de versão e aceite

- A validação da consulta também exige que cada aceite tenha instante igual ou posterior ao registro da versão aceita. A comparação considera o instante absoluto, então offsets de fuso diferentes são aceitos quando representam horário igual ou posterior.
- Testes locais: 12/12 casos de API, núcleo e início passaram; sintaxe e `git diff --check` aprovados. A suíte geral/interface passou na CI (46870608891), assim como financeira (46870608657), concorrência de contratos (46870608548), concorrência PostgreSQL (46870608649) e prévia isolada (46870608512). Os testes de navegador confirmaram rejeição de aceite anterior e aceitação de timestamps equivalentes em UTC e fuso de Brasília. Sem escrita no banco ou mudança financeira.


## 02/12/2026 — integridade da paginação do histórico de contratos

- A interface exige revisões em ordem decrescente, sem números repetidos, rejeita `tem_mais` acompanhado de página vazia e só concatena páginas cujas revisões sejam estritamente anteriores ao cursor enviado.
- Testes locais: 12/12 casos de API, núcleo e início passaram; sintaxe JavaScript e `git diff --check` aprovados. A suíte geral/interface passou na CI (46874552402), assim como financeira (46874552324), concorrência PostgreSQL (46874552275), concorrência de contratos (46874552480) e prévia isolada (46874552286). O navegador confirmou paginação normal e rejeição de revisão repetida ou fora do cursor. Sem alterações no banco, nos snapshots, na produção ou nos pagamentos.


## 02/12/2026 — encadeamento imutável do histórico contratual

- A consulta verifica `anterior_id` e `revisao_anterior`: revisão 1 não tem predecessor, as demais apontam para exatamente a revisão anterior, páginas ligam-se ao último item já visto e a última página termina na revisão 1.
- Testes locais: sintaxe JavaScript, `git diff --check` e 12/12 casos de API, núcleo e início passaram. A suíte geral/interface passou na CI (46875749799); também passaram financeira (46875749651), concorrência de contratos (46875749742), concorrência PostgreSQL (46875749736) e prévia isolada (46875749832). O navegador cobriu paginação normal, predecessor divergente, página vazia com `tem_mais`, término inconsistente, ordem crescente e revisões duplicadas. Sem alteração no banco, produção ou pagamentos.


## 02/12/2026 — idempotência de criação após recarga

- A interface deriva a chave UUIDv8 da conta autenticada e do snapshot canônico do rascunho. Repetir a mesma criação gera a mesma chave mesmo após recarregar a página; conta ou conteúdo diferente gera chave diferente. Nenhum snapshot ou chave é persistido no navegador.
- Testes locais: 13/13 casos de API, núcleo e início passaram; sintaxe JavaScript e `git diff --check` passaram. CI do commit `2fd4e222`: 310/310 testes gerais e de interface aprovados (workflow 46877648813); regressões financeiras aprovadas (46877648877), concorrência contratual (46877648776), concorrência PostgreSQL (46877648850) e prévia isolada (46877648805). O teste de navegador existente cobre retry após resposta incerta na sessão.
- Nenhum dado foi escrito no Supabase. Produção permanece intocada e pagamentos reais bloqueados.


## 02/12/2026 — idempotência de aceite após recarga

- A chave de aceite agora é UUIDv8 determinístico, calculado com SHA-256 sobre a conta autenticada, a versão imutável, o hash exibido e a declaração expressa. Uma repetição após resposta incerta ou recarga usa o mesmo identificador e retorna o registro original do banco; mudança de conta, versão ou hash gera outra chave.
- Removida a dependência de mapa em memória para tentativas de aceite. Nenhum conteúdo contratual ou chave é salvo no navegador.
- Testes locais: 14/14 casos de API, núcleo e início passaram; sintaxe JavaScript e `git diff --check` passaram. A CI inicial identificou que o mock visual não servia `contratos-core.js` na tentativa de aceite; corrigi o fixture. A cobertura visual agora perde a resposta, recarrega a página, restaura a mesma conta autenticada e repete o aceite, verificando a mesma chave. No commit `ac105e09`, a suíte geral/interface passou 311/311 (workflow 46883378053); financeira (46883378020), concorrência contratual (46883378300) e concorrência PostgreSQL (46883378004) também passaram.
- Nenhum dado foi escrito no Supabase. Produção permanece intocada e pagamentos reais bloqueados.


## 02/12/2026 — retry de criação após recarga

- O teste de navegador da criação agora provoca resposta incerta, recarrega a página, restaura a mesma conta autenticada, reabre o formulário e reinsere os dados idênticos. A segunda chamada reutiliza a primeira chave e consulta uma única versão/revisão.
- CI do commit `c9ed386b`: 311/311 testes gerais e de interface passaram (workflow 46885601968); financeira (46885601868), concorrência contratual (46885601922) e concorrência PostgreSQL (46885601851) também passaram. Nenhum dado hospedado foi alterado.


## 02/12/2026 — especificação OpenAPI da API contratual

- Adicionei uma especificação OpenAPI 3.1 com autenticação Supabase, parâmetros e formatos de resposta dos quatro RPCs, paginação, retries e envelope genérico de erro PostgREST.
- A especificação esclarece que UUID idempotente não é assinatura, autenticação ou prova jurídica. Testes automatizados validam o parse JSON, os quatro endpoints, referências resolvidas, autenticação global, defaults SQL e declaração expressa de aceite; passaram na suíte 313/313 do workflow 46890612868.
- Nenhum RPC, schema, dado de homologação ou configuração foi alterado nesta etapa.


## 02/12/2026 — formato exato de aceite no histórico OpenAPI

- Separei o schema de aceite retornado pela RPC de registro do formato embutido no histórico: a consulta retorna usuário, papel, hash, declaração e data; o registro também retorna os IDs do aceite e da versão.
- O teste OpenAPI agora compara esses campos com a saída real do SQL. CI: 313/313 testes aprovados, com as verificações financeiras e de concorrência também verdes.


## 02/12/2026 — paridade de caminhos e modelos OpenAPI

- O teste OpenAPI exige exatamente os quatro caminhos RPC e seus operationIds, confere os modelos de entrada e as referências de resposta de cada endpoint, além das chaves reais de aceite em registro e consulta.
- CI: 313/313 testes gerais e de interface passaram (workflow 46893587809); financeiro e concorrências passaram nos workflows 46893587839, 46893588051 e 46893587962.


## 02/12/2026 — paridade de respostas OpenAPI e SQL

- A suíte compara os campos declarados para cada resposta com as chaves `jsonb_build_object` correspondentes nas funções SQL: catálogo, criação, consulta, aceite e aceites do histórico.
- CI do commit `9835bdee`: 314/314 testes gerais/interface passaram; os workflows financeiro e de concorrência também passaram. Nenhuma alteração de banco ou dados hospedados.


## 02/12/2026 — paridade do snapshot e da versão criada

- O teste de conformidade compara os 13 campos obrigatórios do snapshot da especificação com a lista do gatilho SQL e confere que as propriedades da resposta de criação existem na tabela de versões e alterações de minuta.
- CI do commit `21bc25f4`: 314/314 testes gerais/interface passaram; financeiro e concorrências também passaram. Sem alteração no banco ou dados hospedados.

## 02/12/2026 — isolamento financeiro da API de contratos

- Acrescentei um teste de integração PostgreSQL/PGlite que cria um registro de preparação financeira preexistente no banco descartável, executa criação, consulta e aceite autenticados e compara o registro antes/depois. O cenário falha se a API passar a alterar aquela preparação.
- CI do commit `80251957`: 315/315 testes gerais e de interface passaram (workflow 46898192963); financeira (46898192739), concorrência contratual (46898192790) e concorrência PostgreSQL (46898192688) passaram.
- O teste usa somente banco efêmero e dados fictícios. Nenhum dado foi escrito no Supabase; pagamentos reais seguem bloqueados e produção permanece intocada.

## 02/12/2026 — auditoria automatizada de privilégios da API contratual

- Os testes agora conferem nas funções do banco que os quatro wrappers públicos são `SECURITY INVOKER`, os helpers privados mantêm `search_path` vazio e os privilégios de execução seguem os papéis esperados. Também validam RLS habilitado e ausência de `SELECT` direto por `anon`, `authenticated` e `service_role` nas tabelas privadas de versões, aceites, idempotência e minutas.
- CI do commit `00f4629e`: 316/316 testes gerais/interface passaram (workflow 46899417789); financeira (46899417747), concorrência contratual (46899417781) e concorrência PostgreSQL (46899417654) também passaram.
- Verificação realizada em banco de teste efêmero. Nenhuma alteração no Supabase, em produção ou nos pagamentos reais.

## 02/12/2026 — idempotência contratual isolada por usuário

- Acrescentei uma regressão na qual cliente e profissional usam a mesma chave de criação e, depois, a mesma chave de aceite. Cada conta obtém seu próprio recurso, retries repetidos retornam o recurso daquela conta e o histórico contém os dois aceites corretos.
- CI do commit `577038e8`: 317/317 testes gerais/interface passaram (workflow 46903737901); financeira (46903739451), concorrência contratual (46903737594) e concorrência PostgreSQL (46903737676) passaram.
- Execução somente em banco efêmero. Sem alteração no Supabase, em produção ou nos pagamentos reais.

## 02/12/2026 — colisão entre tipos de operação idempotente

- Adicionei teste para usar a mesma chave da conta primeiro em criação e depois em aceite, e também no sentido inverso. Ambas as colisões são recusadas; a versão/aceite original permanece único.
- A primeira execução revelou que o teste consultava a tabela de operações sob o papel `authenticated`. Ajustei a leitura de verificação para depois de `reset role`, sem ampliar permissões do produto.
- CI final do commit `28014a98`: 318/318 testes passaram (workflow 46910688076); financeira (46910688056), concorrência contratual (46910688366) e concorrência PostgreSQL (46910688361) passaram.
- Testes em banco efêmero; nenhum dado hospedado, produção ou pagamento real foi alterado.

## 02/12/2026 — aceite limitado a sessão Supabase atual

- Acrescentei teste de integração para rejeitar token JWT expirado, sessão pertencente a outra conta e sessão revogada, mantendo sucesso com sessão válida. As tentativas inválidas não deixam aceites nem chaves idempotentes persistidos.
- A primeira CI encontrou colisão no ID de sessão fictício usado pelo teste; substituí-o por um ID livre. CI final do commit `7ececa2c`: 319/319 testes passaram (workflow 46912950010); financeira (46912949698), concorrência contratual (46912949899) e concorrência PostgreSQL (46912949938) passaram.
- Testes em banco descartável, sem escrita no Supabase, alteração de produção ou pagamentos reais.

## 02/12/2026 — não enumeração de pedidos pela API contratual

- Acrescentei teste para conferir que uma conta alheia recebe a mesma resposta `Contrato indisponível` para pedido real ou inexistente nos RPCs de consulta, catálogo, criação e aceite.
- O cenário também confirma que chamadas não autorizadas não acrescentam versões, aceites ou chaves de operação no banco de teste.
- CI do commit `d5bc56aa`: 320/320 testes gerais/interface passaram (workflow 46915480628); financeira (46915480944), concorrência contratual (46915480666) e concorrência PostgreSQL (46915480812) passaram.
- Somente banco descartável. Nenhum dado Supabase ou produção foi alterado.

## 02/12/2026 — retry de aceite exige sessão Supabase ativa

- Encontrei que a resposta idempotente do aceite podia ser recuperada antes de consultar `auth.sessions`. A função agora valida JWT não anônimo, expiração, `session_id` associado ao usuário e sessão não revogada antes de procurar/reentregar o recurso. Mantém `FOR SHARE` na sessão e revalida expiração depois do lock da operação.
- Teste confirma: sessão revogada não recupera a resposta; depois de nova autenticação do mesmo usuário, o retry retorna o aceite original sem duplicá-lo. CI do commit `7a4827a3`: 321/321 testes gerais passaram (workflow 46919562743); financeiro (46919562735), concorrência contratual (46919562795) e concorrência PostgreSQL (46919562790) também passaram.
- Migração aditiva `20261202154925_validar_sessao_retry_contrato` aplicada somente ao projeto ativo `TrampoFacil-Homologacao` (`asdszqtpydiowgerxwee`). O histórico Supabase confirmou essa versão; inspeção mostrou `search_path` vazio, execução permitida a `authenticated`, negada a `anon`/`service_role` e validação em `auth.sessions`. Os registros de versões, aceites, minutas e operações continuaram vazios.
- Advisors pós-aplicação: avisos INFO existentes para tabelas privadas com RLS e sem políticas (bloqueio intencional); um WARN de proteção contra senhas vazadas desativada. A migração substitui somente a função; não criou tabelas ou grants novos. Sem dados de teste no Supabase, sem produção e sem pagamentos reais.


## 02/12/2026 — exportação e verificação local de cópia contratual

- A tela de consulta permite baixar um JSON com o snapshot serializado, hash da versão, texto/hash da minuta e metadados exibidos dos aceites. A ferramenta local `verificar-contrato.html` recalcula os hashes de snapshot e minuta sem enviar o arquivo pela rede.
- A verificação recusa conteúdo adulterado ou vínculos inconsistentes, usa `textContent` e CSP restrita, não carrega terceiros e limita o arquivo a 256 KiB. O empacotador da prévia inclui a página e os scripts do verificador.
- Limite explícito: a conferência prova somente consistência entre conteúdo e hashes informados no arquivo. Não autentica a origem, não confirma emissão pelo banco e não comprova os metadados de aceite como assinatura ou prova jurídica.
- CI final do commit `0c48e550`: 325/325 testes gerais/interface passaram (workflow 46922907693); regressões financeiras `46922907626`, concorrência contratual `46922907540`, concorrência PostgreSQL `46922907625` e empacotamento da prévia `46922907606` também passaram.
- Nenhuma migração ou escrita no Supabase; sem publicação da prévia, produção intocada e pagamentos reais bloqueados.


## 02/12/2026 — modelo híbrido e plano financeiro de validação

- Registrada a decisão de operar plataforma digital própria, central de atendimento pelo WhatsApp e atendimento empresarial, começando por São João da Boa Vista. Incluídos chamados urgentes, B2B, manutenção recorrente, comissão/assinatura opcional, disponibilidade e expansão condicionada a validação.
- Fixada a primeira meta em R$ 10.000 mensais de receita própria da plataforma. GMV e valores devidos/repassados aos profissionais são medidos separadamente. Sem preço, comissão ou plano financeiro inventado: investimento, custos e ponto de equilíbrio têm fórmulas e campos a preencher com cotações e dados do piloto.
- O documento define funil sem cadastro para triagem inicial, autenticação para ações privadas/contratuais/financeiras, métricas de conversão, tempo de resposta, qualidade, CAC e rentabilidade, além de fases de execução de baixo custo.
- Nenhuma alteração de código, banco, dados ou configuração de pagamento nesta etapa documental. Pagamentos reais continuam bloqueados e despesas pagas exigem autorização.


## 03/12/2026 — formalização do modelo híbrido e da meta comercial

- Direção do proprietário registrada: plataforma digital própria + central WhatsApp + atendimento empresarial; foco inicial em urgências residenciais e manutenção; planos profissionais opcionais; controle de disponibilidade/resposta e atendimento B2B recorrente.
- Meta fixada em R$ 10.000 mensais de receita própria da plataforma, sem somar GMV ou valores devidos/repassados aos profissionais. O plano inclui custos iniciais e operacionais, fórmula do ponto de equilíbrio, indicadores e condições de expansão.
- Não inventei cotações ou tarifas: valores de investimento e custos aguardam medição do piloto, orçamentos e orientação contábil. Não há contratação ou despesa autorizada.
- O fluxo sem cadastro fica restrito à triagem inicial; autenticação segue obrigatória para pedidos privados, contratação, aceites, reclamações de parte e pagamentos. A central de WhatsApp depende da definição/publicação do número oficial antes de ser ligada à interface.
- CI do commit financeiro/documental anterior `4e905aa1`: 325/325 testes gerais (workflow 46999544613); financeira (46999544402), concorrência contratual (46999544573) e concorrência PostgreSQL (46999544444) passaram.
- Nenhuma alteração de código ou banco nesta etapa de planejamento; produção e pagamentos reais intocados. Próxima implementação comercial deve ser escolhida com métricas do piloto e guardas de privacidade/antispam.


## 03/12/2026 — resposta PagBank localizada; checkout segue sem confirmação técnica

- Resposta do suporte de Integrações encontrada em Spam: recebida em 30/11/2026 às 15:44 UTC; autenticação SPF, DKIM e DMARC aprovada. O suporte informa checkout criado com CHEC_id `CHEC_22C0015D-4CCD-4BAF-8A94-02B80D26861` para a tentativa já registrada.
- A informação do atendente não substitui a consulta atual do endpoint sandbox. Referência esperada: `tf-sandbox-89934739-87f9-4c53-b8ca-8b757dd81f53`; item de R$ 1,00. Não está confirmado pagamento, status atual ou correspondência integral dos campos.
- Próximo passo técnico é executar somente GET pelo adaptador sandbox existente e comparar CHEC_id, referência e valor. Neste ambiente não há mecanismo de invocação autenticada suportado para essa consulta ao provedor; não inserir token em chat ou usar bypass. Link de pagamento não aberto; nenhum POST repetido, pagamento ou repasse realizado.
- O estado da tentativa continua incerto e bloqueado contra reenvio. O retorno do suporte e a limitação operacional foram registrados em `docs/RASCUNHO-SUPORTE-PAGBANK-CHECKOUT-INCERTO.md`. Não houve mudança em produção ou em dados Supabase.
- A implementação dos contratos segue concluída no commit `0c48e550`, com minuta ainda provisória e catálogo vazio até revisão profissional e confirmação da operadora. Segurança, pagamento real e repasse real continuam bloqueados.


## 03/12/2026 — núcleo inicial da central de triagem

- Componente isolado `triagem-central.js` no commit `69e0183`, com quatro categorias prioritárias, urgência e bairro; sem persistência ou rede. Cidade piloto fixa. Não confirma contratação ou disponibilidade.
- Quatro testes adicionados em `dacb661`. CI financeira e concorrência contratual aprovadas; CI geral e concorrência PostgreSQL ainda em execução na última consulta.
- Próximo: confirmar CI, integrar interface com aviso de privacidade e manter encaminhamento WhatsApp desativado até definição do número oficial. Sem alterações no banco, produção ou pagamentos.


## 03/12/2026 — prévia da central e configuração de contato

- Tela isolada e controlador local em `68cd50e` e `48a84c6`; testes estáticos em `e683cb4`, ainda sem confirmação de execução.
- Contato comercial autorizado pelo proprietário configurado em `c181289`, com encaminhamento desativado. Módulo de geração de link condicionado à configuração criado em `80a6788`. Sem envio automático, publicação ou persistência.
- Próximo: testes do link e navegador, revisão de privacidade e integração à interface. Produção, banco e pagamentos reais intocados.


## 03/12/2026 — integração condicionada do botão WhatsApp

- CI do núcleo `dacb661`: quatro workflows concluídos com sucesso. Testes de bloqueio do encaminhamento adicionados em `dbf6df0`.
- Botão oculto sem href enquanto desativado; controlador limpa link ao editar campos e gera destino somente após validação (`387123e`).
- Estado CI dessa integração: Testes financeiros: in_progress; Preparar previa isolada TrampoFacil: in_progress; Testes isolados do TrampoFacil: in_progress; Concorrencia PostgreSQL isolada: in_progress; Concorrencia de contratos isolada: in_progress.
- Próximo: testar comportamento no navegador e caminho habilitado, revisar aviso de transferência ao WhatsApp e empacotamento antes de ativar. Sem publicação, envio, banco ou pagamentos reais.


## 03/12/2026 — privacidade e testes do encaminhamento

- Aviso de transferência voluntária ao WhatsApp em `10a3ffe`. Geração de link isolada para testar configuração habilitada sem ativar contato em `6da11dc`; testes de destino e codificação em `43079d2`.
- CI de `43079d2` na consulta: Concorrencia PostgreSQL isolada: in_progress; Testes isolados do TrampoFacil: in_progress; Concorrencia de contratos isolada: in_progress; Testes financeiros: success.
- Próximo: validar testes no navegador, revisar empacotamento e ativar somente na homologação. Nenhum envio, publicação, alteração de banco ou pagamento real.


## 03/12/2026 — navegador e pacote da central
- Quatro workflows de `43079d2` e de `541dac0` concluídos com sucesso. Teste Chromium da triagem incluído em `541dac0`.
- Cinco arquivos da central adicionados à lista de empacotamento em `6aa9ed5`; gatilho do workflow corrigido em `875cc56`.
- CI do pacote na consulta: [{"name":"Concorrencia de contratos isolada","status":"in_progress","conclusion":null},{"name":"Testes isolados do TrampoFacil","status":"in_progress","conclusion":null},{"name":"Testes financeiros","status":"completed","conclusion":"success"},{"name":"Preparar previa isolada TrampoFacil","status":"completed","conclusion":"success"},{"name":"Concorrencia PostgreSQL isolada","status":"completed","conclusion":"success"}].
- Próximo: confirmar pacote e testar cenário habilitado em navegador simulado antes de liberar na homologação. Configuração real da central permanece desativada; nenhuma publicação ou envio.


## 03/12/2026 — simulação habilitada aprovada
- Commit `e1fac35`: teste de navegador com configuração fictícia habilitada, destino wa.me validado, link invalidado após edição e tráfego externo bloqueado.
- Quatro workflows concluídos com sucesso: geral 47094730091, financeiro 47094730041, contratos 47094730085 e PostgreSQL 47094730229.
- Próximo: ajustar aviso dinâmico de disponibilidade e ativação restrita à origem de homologação, mantendo bloqueio padrão e testes de regressão. Sem publicação, mensagens reais ou alterações de banco.


## 03/12/2026 — ativação condicionada à origem
- `6aa443a` restringe a exibição do encaminhamento à origem HTTPS exata da prévia privada; não constitui controle de autenticação ou autorização de servidor. `f69f10f` atualiza aviso de disponibilidade.
- `d372d1e` adiciona teste de origem exata, domínio semelhante, HTTP e domínio externo.
- CI consultada: [{"name":"Concorrencia de contratos isolada","status":"in_progress","conclusion":null},{"name":"Concorrencia PostgreSQL isolada","status":"in_progress","conclusion":null},{"name":"Testes financeiros","status":"in_progress","conclusion":null},{"name":"Testes isolados do TrampoFacil","status":"in_progress","conclusion":null}].
- Próximo: confirmar CI e pacote, verificar publicação privada e iniciar painel administrativo autenticado. Nenhuma publicação realizada nesta etapa; produção e pagamentos reais preservados.


## 03/12/2026 — domínio da fila da central
- `95ae2d6` define seis estados e transições; `0437e06` testa fluxo normal, bloqueio de saltos e estados terminais.
- `cbcd63a` ordena chamados em espera por urgência e antiguidade sem mutar a lista; `f41e4aa` testa ordenação.
- Modelo independente da fila de aprovação de profissionais. Não representa autorização de servidor, persistência, contrato ou pagamento.
- Próximo: confirmar CI, definir esquema e autorização administrativa em migração candidata, testar isoladamente antes de aplicar na homologação. Nenhuma alteração de banco ou publicação nesta etapa.


## 03/12/2026 — esquema privado candidato da central
- `855a0f9`: SQL candidato em supabase/homologacao/central-chamados-candidato.sql, esquema privado, RLS e revogação de acesso público, sem políticas permissivas.
- `79711aa`: testes PGlite de acesso negado, categoria inválida e estado inicial.
- CI consultada: [{"name":"Testes isolados do TrampoFacil","status":"in_progress","conclusion":null},{"name":"Testes financeiros","status":"in_progress","conclusion":null},{"name":"Concorrencia de contratos isolada","status":"in_progress","conclusion":null},{"name":"Concorrencia PostgreSQL isolada","status":"in_progress","conclusion":null}].
- Próximo: confirmar CI, revisar autorização administrativa existente e projetar histórico e transições atômicas. Não aplicar SQL antes da revisão. Nenhuma alteração no Supabase hospedado.


## 03/12/2026 — histórico e transição da central
- af2d5bd: histórico privado com RLS, integridade referencial e restrição de transições.
- 602780d: testes isolados do histórico.
- 43aa732: função privada security invoker para alteração atômica com estado esperado e histórico.
- 8220e71: testes de rollback, divergência e acesso negado.
- CI: [{"name":"Concorrencia PostgreSQL isolada","status":"completed","conclusion":"success","id":47098208880},{"name":"Concorrencia de contratos isolada","status":"completed","conclusion":"success","id":47098208919},{"name":"Testes financeiros","status":"completed","conclusion":"success","id":47098208898},{"name":"Testes isolados do TrampoFacil","status":"completed","conclusion":"success","id":47098209304}].
- Próximo: revisar autorização administrativa e derivar operador de identidade autenticada; não expor função com operador fornecido pelo cliente. Nenhum SQL aplicado ao banco hospedado.


## 03/12/2026 — operadores da central
- a53ef98: cadastro privado de operadores, inativos por padrão, vinculado a auth.users, independente dos revisores de perfis.
- f74373b: testes de integridade e acesso negado.
- CI: [{"name":"Testes financeiros","status":"completed","conclusion":"success"},{"name":"Concorrencia PostgreSQL isolada","status":"completed","conclusion":"success"},{"name":"Concorrencia de contratos isolada","status":"completed","conclusion":"success"},{"name":"Testes isolados do TrampoFacil","status":"completed","conclusion":"success"}].
- Próximo: operação privada que deriva operador de auth.uid(), verifica autorização ativa sob lock e chama transição atômica. Sem concessão pública ou implantação remota.


## 03/12/2026 — transição autorizada
- 7f989e2: função privada invoker deriva identidade de auth.uid(), exige operador ativo sob lock e chama transição atômica.
- c0d6416: testes isolados de identidade, operador inativo e revogação.
- CI: [{"name":"Testes financeiros","status":"completed","conclusion":"success"},{"name":"Concorrencia de contratos isolada","status":"completed","conclusion":"success"},{"name":"Concorrencia PostgreSQL isolada","status":"completed","conclusion":"success"},{"name":"Testes isolados do TrampoFacil","status":"completed","conclusion":"success"}].
- Próximo: consulta privada da fila, paginação e autorização. Nenhuma implantação remota; ainda falta camada de acesso autenticada à API.


## 03/12/2026 — consulta da fila central
- 057067e: consulta privada com operador ativo, prioridade urgente, ordenação estável e paginação limitada.
- bc6b947: testes isolados de prioridade, paginação, exclusão de concluídos e autorização.
- CI: [{"name":"Testes financeiros","status":"completed","conclusion":"success"},{"name":"Concorrencia PostgreSQL isolada","status":"completed","conclusion":"success"},{"name":"Concorrencia de contratos isolada","status":"completed","conclusion":"success"},{"name":"Testes isolados do TrampoFacil","status":"completed","conclusion":"success"}].
- Próximo: interface isolada sem dados reais até integração autorizada. Nenhum SQL aplicado remotamente.


## 03/12/2026 — interface da central
- 6117d5a, 46f94d8, 9a19d16: HTML e CSS responsivos, sem conexão remota.
- 3bc027e, b18dfcf: indicadores da página carregada e testes; quatro rotinas CI aprovadas.
- cf757fd, c51da91: indicadores visuais e renderização com textContent e limpeza de dados.
- Teste de renderização adicionado em tests/painel-central-render.test.js; CI ainda não confirmada. Próximo: teste Chromium e integração autenticada. Nenhuma publicação ou implantação SQL.


## 04/12/2026 — validação Chromium da central
- a6f5def: quatro rotinas CI concluídas com sucesso; teste de navegador isolado, texto literal, limpeza e largura móvel.
- Próximo: controlador de sessão com descarte de respostas obsoletas antes de conectar API. Sem publicação ou alteração remota do banco.


## 04/12/2026 — controle de sessão central
- d53f735: controlador descarta respostas obsoletas e limpa dados na troca de sessão.
- 59dffa2: testes de troca de conta, logout e falha; três rotinas CI aprovadas, geral em execução na consulta.
- painel-central-acesso.js: adaptador para controleSessao.requisitar existente, transporte injetado, sem endpoint ativo. Próximo: testar adaptador e revisar camada RPC autenticada. Sem implantação remota.


## 04/12/2026 — pacote da central
- 59dffa2: quatro rotinas CI aprovadas.
- 4c62f65: testes do adaptador de consulta; validação CI pendente.
- Indicadores estilizados e seis arquivos do painel incluídos no pacote de homologação, ainda sem endpoint ativo. Próximo: revisar autorização RPC e executar testes integrados antes de publicar.


## 04/12/2026 — implantação privada da central
- Migração central_privada_base aplicada com sucesso exclusivamente no projeto asdszqtpydiowgerxwee, reunindo os seis candidatos SQL e revogando também service_role nos objetos privados.
- Sem operadores provisionados, sem endpoint público e sem alteração de produção. Próximo: revisar autorização de acesso e provisionamento controlado antes da integração do painel.

- Verificação remota: RLS ativa nas três tabelas; SELECT negado a anon, authenticated e service_role; EXECUTE negado aos três papéis nas três funções, todas security invoker.
- Preparado candidato central-criar-chamado para entrada manual por operador ativo; ainda não aplicado nem testado.


## 04/12/2026 — sessão obrigatória na entrada manual da central

- Retomada pelo último commit a6d7c55ad3e5abe6d9f3f5493cb72db1ac1fe1c3 e pelo documento de progresso. A API contratual já avançou em outras etapas; nenhum candidato antigo desta conversa foi reaplicado.
- Única tarefa executada: reforçar autenticação do candidato privado central-criar-chamado-candidato.sql antes da camada RPC. Além do operador ativo derivado de auth.uid(), exige role authenticated, usuário não anônimo, exp numérico vigente e session_id válido existente em auth.sessions para o mesmo usuário. Considera not_after e revalida tempo após aguardar lock do operador. Ordem: sessão FOR SHARE, operador FOR UPDATE.
- Teste local PGlite aprovado (1 cenário integrado com múltiplas verificações): cadastro válido e trim, anonimato, role inválida, exp ausente/expirado/tipo incorreto, sessão inválida/inexistente/alheia/revogada/expirada, operador inativo e acesso negado a anon/authenticated/service_role. Uma única linha persistida no banco descartável; tentativas rejeitadas não criam chamados. Verificação de sintaxe JS aprovada.
- Não foi testada concorrência em conexões PostgreSQL independentes nesta entrega. Nenhum SQL aplicado remotamente, endpoint exposto, operador provisionado, publicação ou movimentação financeira. Produção e dados hospedados preservados; pagamentos reais continuam bloqueados.
- Próximo: validar concorrência (revogação e expiração durante espera) e integrar autorização RPC autenticada com provisionamento controlado; ainda não há endpoint ativo do painel. O reforço de sessão desta entrega abrange criação manual; consulta/transição privadas ainda precisam da mesma revisão antes de exposição.


## 04/12/2026 — concorrência isolada da criação de chamados

- Próxima pendência executada sobre 82adb53662a98483aeff4c347d36777f229bef3c: suíte PostgreSQL de conexões independentes para a criação privada da central. Novo script scripts/testar-concorrencia-central-pg.mjs e workflow central-concorrencia.yml, PostgreSQL 17.12 descartável, banco vazio trampofacil_central_test em loopback e sem segredos do projeto.
- Cinco disputas: revogação da sessão vence criação; desativação do operador vence criação; exp do token durante espera; not_after durante espera; criação anterior mantém o chamado enquanto revogação aguarda, e novas criações ficam bloqueadas. A espera é confirmada pelo PID bloqueador, não apenas por temporizador. Resultados dependem da execução CI do commit desta entrega.
- Validação local: sintaxe JS e seis testes aprovados (cadastro integrado existente + cinco guardas contra URL ausente, hospedada, banco incorreto, query e fragmento). Executor sem servidor PostgreSQL e sem pacote postgres local; a execução concorrente completa será verificada no GitHub Actions com npm ci.
- Nenhuma aplicação de SQL hospedado, concessão de acesso, operador provisionado, publicação, exclusão de dados existentes ou movimentação financeira. Produção e bloqueio de pagamentos reais preservados.
- Próximo após CI aprovada: revisar autenticação das consultas/transições e camada RPC antes da integração do painel. Não ativar o candidato de criação somente porque a suíte de concorrência passou.

- Resultado CI confirmado na fonte 1c11f03cdcc3868065caa102a50b79f8462e4750: central 47358828193 aprovada, com os cinco PASS verificados nos logs do job 145130504595. Geral/interface e regressões 47358828172, financeiro 47358828069, concorrência PostgreSQL anterior 47358828132 e contratos 47358828213 também concluíram success. Nenhuma alteração funcional adicional após os testes; este registro apenas consolida a evidência.


## 04/12/2026 — sessão vigente nas consultas e transições da central

- Única pendência executada após 0652a5208b09a747ad2eb8949d057d92a151baa5: revisão da autenticação dos candidatos privados consultar_fila e transitar_autorizado. Exigem role authenticated, is_anonymous=false, exp numérico vigente, session_id existente para auth.uid() e not_after válido, mantendo operador ativo sob lock e identidade fora do payload.
- Ordem de locks: sessão FOR SHARE, operador FOR UPDATE; na transição, chamado FOR UPDATE antes da última validação temporal. Sessão expirada durante espera no operador ou chamado não autoriza alteração. Revoke explícito inclui service_role. A função interna transitar permanece privada e sem alteração de concessões; não foi exposta ao cliente.
- Oito testes locais aprovados: criação existente, consulta com paginação/prioridade e transição/auditoria, com casos negativos de autenticação e papéis comuns, além de cinco guardas de isolamento da suíte PostgreSQL. Sintaxe do script concorrente validada.
- Suíte PostgreSQL da central ampliada com nove disputas adicionais (revogação, desativação, exp e not_after nas duas operações, e exp durante espera no chamado) e fluxo válido com auditoria única. Resultado CI deste commit ainda a confirmar; não confundir execução local PGlite com concorrência real.
- Nenhuma migração aplicada, acesso público concedido, operador provisionado, publicação, exclusão ou pagamento real. Banco hospedado, produção e bloqueio financeiro preservados. Candidatos revistos continuam não aplicados.
- Próximo após CI: camada RPC autenticada e provisionamento controlado da central, com testes antes da integração do painel.

- CI confirmada na fonte 0502e61d20aaf1d5395f58b872ed18275a8ec7b3: central 47359631821 success, logs do job 145133375462 com 14 disputas aprovadas e fluxo válido/auditoria. Geral/interface e regressões 47359631811, financeiro 47359631815, PostgreSQL anterior 47359631882 e contratos 47359631883 também success. Este registro consolida a validação sem mudanças funcionais adicionais.


## 04/12/2026 — camada RPC candidata da central

- Próxima pendência sobre ff7f5015b0dbe76a559ededbfd52418065573ad5: wrappers public.central_criar_chamado, central_consultar_fila e central_transitar_chamado em supabase/homologacao/central-rpc-candidato.sql. SECURITY DEFINER com search_path vazio, nomes qualificados e apenas delegação às operações privadas com sessão/operador verificados. Somente authenticated recebe EXECUTE no candidato; anon, PUBLIC e service_role explicitamente revogados. Tabelas e funções internas continuam inacessíveis diretamente ao cliente.
- Nenhum operador é provisionado. Antes de aplicar futuramente: confirmar em homologação as versões revisadas das três operações e os privilégios do proprietário das funções; gerar migração pelo CLI; provisionar somente identidade confirmada em cadastro privado por acesso administrativo confiável, sem user_metadata, senha compartilhada ou autoativação pelo painel. Não selecionar uma conta por inferência, nem abrir cadastro público de operadores. O provisionamento concreto e a migração seguem pendentes.
- Onze testes locais aprovados, incluindo três novos cenários RPC com SET ROLE authenticated: fluxo válido e auditoria, negação a operador ausente/inativo, isolamento de tabelas/funções, falhas de sessão, anon e service_role e configurações SECURITY DEFINER/search_path. Falhas não criam chamados nem histórico indevido.
- Script PostgreSQL ampliado com chamada RPC sob papel authenticated, disputa de revogação na consulta e expiração durante espera no chamado na transição, e fluxo positivo com acesso direto negado. CI do commit ainda a confirmar.
- Candidato não aplicado: nenhum endpoint remoto ativado, operador criado em ambiente hospedado, publicação, alteração de produção, exclusão ou pagamento real. Integração do painel ainda não conectada à RPC. Não confundir código de acesso testado em banco descartável com disponibilidade no app hospedado.
- Próximo após CI: preparar migração de homologação com dependências revisadas e provisionamento controlado antes de conectar o painel; manter produção e pagamentos reais bloqueados.

- CI confirmada na fonte f7ab0bcd0a2afecc657e9dd7ebf1c615aed0e66c: central 47360964210 success, com os três novos PASS RPC confirmados no job 145138029205; geral/interface e regressões 47360963972, financeiro 47360963983, concorrência PostgreSQL 47360964068 e contratos 47360964050 também success. Nenhuma mudança funcional após a validação; somente registro dos resultados.


## 04/12/2026 — migração de atualização da central preparada

- Única pendência executada sobre adaf4e4b747ae33f33767d30e0679aaac9e89d5a: preparar a migração de homologação das funções revisadas e dos wrappers RPC. Supabase CLI 2.81.3 instalado temporariamente, comandos descobertos via --help; migration new gerou supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql. Nenhum vínculo remoto ou db push executado.
- Upgrade exige proprietário postgres, tabelas da base privada, auth.sessions, transitar interno e RLS habilitado. Substitui funções preservando identidade/dependências, revoga acesso direto também a service_role e mantém apenas EXECUTE dos wrappers para authenticated com validação de sessão/operador. Não contém cadastro, ativação ou modificação de operadores, chamados ou histórico. A base central_privada_base documentada como aplicada anteriormente é pré-requisito; esta migração não inicializa sozinha um banco vazio.
- Treze testes locais aprovados. Novos cenários aplicam/reaplicam o upgrade sobre base descartável com dados, comparam chamados/histórico/operadores integralmente, verificam OID estável, autorização e grants, e comprovam falha sem RLS/base sem instalar RPC parcialmente. Ativação de operador ocorre somente no fixture local, nunca em ambiente hospedado.
- Suíte PostgreSQL da central passou a carregar o arquivo de migração sobre o núcleo privado antes de executar todas as disputas e testes RPC. CI deste commit ainda a confirmar.
- Nenhuma aplicação remota, leitura de dados de usuários, provisionamento, publicação, exclusão ou pagamento. Produção, dados hospedados e bloqueios financeiros preservados.
- Próximo após CI: comparar dependências e privilégios reais somente na homologação, aplicar a migração validada e verificar grants/advisors antes de qualquer provisionamento de identidade confirmada ou conexão do painel. Não habilitar operadores automaticamente nem presumir identidade por e-mail conhecido de outra integração.

- CI confirmada na fonte 8f6b3343a218972ec20e991a164c89195ed18a74: central 47365023897 success, log do job 145152357900 confirma aplicação da migração no PostgreSQL descartável e todas as disputas/RPC. Geral/interface e regressões 47365023959, financeiro 47365023853, PostgreSQL anterior 47365023894 e contratos 47365023878 também success. Validação concluída; nenhuma aplicação no Supabase hospedado nesta etapa.


## 04/12/2026 — RPC da central aplicada exclusivamente em homologação

- Única pendência executada após dd6564c2eb43eebf6fff854299e34994fedf3fad: conferir estrutura/privilégios e aplicar a migração validada da central no projeto asdszqtpydiowgerxwee. Inspeção confirmou proprietário postgres, tabelas esperadas com RLS, funções privadas anteriores e nenhum wrapper público existente. Não houve consulta a dados pessoais ou acesso à produção.
- Aplicado o conteúdo integral de supabase/migrations/20261204152531_central_rpc_autenticada_homologacao.sql via apply_migration, com sucesso. Histórico remoto confirmou versão 20261204153506, nome central_rpc_autenticada_homologacao; o arquivo gerado pelo CLI mantém sua versão de origem no Git. Registrar o mapeamento antes de eventual sincronização CLI; não reparar ou reaplicar histórico automaticamente.
- Verificação posterior: RLS ativa nas três tabelas; SELECT direto negado a anon/authenticated/service_role. Quatro funções internas SECURITY INVOKER sem EXECUTE para esses papéis ou PUBLIC. Três wrappers públicos SECURITY DEFINER, proprietário postgres e search_path vazio, EXECUTE somente para authenticated; anon, PUBLIC e service_role negados.
- Teste real com SET LOCAL ROLE authenticated e claims sintéticos de sessão inexistente: consultar, criar e transitar recusaram com 42501. Nenhum usuário, sessão, operador ou chamado foi inserido para teste. Contagens antes/depois: chamados 0, histórico 0 e operadores 0. O fluxo válido permanece comprovado nos testes descartáveis anteriores; não foi simulada uma sessão válida de usuário real na homologação.
- Advisors de segurança comparados: 16 INFO por tabelas privadas com RLS sem políticas e 1 WARN de proteção contra senhas vazadas desativada já existiam. Após aplicar, apareceram mais 3 WARN authenticated_security_definer_function_executable, um por wrapper público. Exposição é intencional e restrita: controles de sessão existente, validade temporal e operador ativo executam dentro da transação; acesso interno e de papéis não autorizados negado e confirmado. Não declarar zero alertas nem adicionar políticas permissivas para silenciar INFO. Referência: https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable . Aviso preexistente de senhas: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection .
- Nenhum operador provisionado, painel conectado/publicado, dado existente excluído ou produção alterada. Pagamentos reais e repasses continuam bloqueados. Esta entrega é implantação/verificação da migração já testada; não altera código funcional após os 365 testes aprovados e concorrência confirmada da fonte 8f6b3343a218972ec20e991a164c89195ed18a74.
- Próxima pendência: conectar o painel à RPC com sessão e origem de homologação, inicialmente sem operadores provisionados; validar negação/limpeza de dados. Para habilitar acesso operacional depois, confirmar explicitamente a conta de homologação que será operadora, sem inferir identidade de outra integração.


## 04/12/2026 — consulta do painel conectada à RPC na fonte

- Única pendência executada após 118cb02875da7f2a747484d01a29ddd3d957af65: integrar consulta da fila ao login existente dentro do aplicativo. Nova seção Central de atendimento em index.html, ponte painel-central-integracao.js e cliente módulo painel-central-cliente.js. Sem transferência de tokens entre páginas, nova autenticação, armazenamento persistente ou provisionamento de operadores.
- Entrada e requisição exigem origem HTTPS exata da prévia privada e configuração exata de homologação. Requisição POST exclusivamente a central_consultar_fila, somente p_limite=20/p_offset=0, token do controleSessao, chave publicável, cookies omitidos, cache desativado, redirects recusados e timeout. Limite de origem é proteção de configuração da interface; autorização real permanece na RPC.
- Reutiliza controlador/renderização existentes. Troca de sessão/logout invalida respostas pendentes e limpa dados; pagehide limpa fila e pageshow de cache não restaura dados antigos. Negação, erro ou payload inválido limpam tabela/indicadores. Resposta validada por campos exatos, IDs únicos, categorias/estados, bairro e data. Renderização por textContent; tabela com rolagem interna em móvel. Consulta inicial somente ao abrir a central ou atualizar manualmente; sem criação/transição pela interface nesta entrega.
- Cliente: três testes locais aprovados; verificações de sintaxe aprovadas. Teste Chromium integrado preparado com toda API interceptada, incluindo troca de conta durante resposta, logout, origem externa, payload excessivo, acesso negado e largura móvel. Chromium local incompleto; não afirmar sucesso local do navegador. Resultado CI ainda a confirmar.
- Empacotamento inclui novo módulo cliente e script clássico pela lista de scripts do index. CSP de estilo recalculada após ajuste responsivo; política de conexão continua restrita ao mesmo Supabase de homologação.
- Fonte ainda não publicada; nenhum operador habilitado, dado remoto de usuário consultado, alteração de banco, produção ou financeiro. Sem garantia de fila operacional antes do provisionamento de conta confirmada.
- Próximo após CI: validar pacote/publicação privada de homologação e acesso negado sem operadores; confirmar explicitamente a conta de homologação antes de conceder função de operador.

- CI final confirmada na fonte c8c19876f8e5008f51617f08cf4461e6c50ebf8f, após integração 34629f2f1a4809dc10660dfc9d54f2de32078cce: geral/interface e regressões 47368118442 success (369/369, zero falhas), incluindo teste Chromium integrado; pacote privado 47368118350 success após atualização explícita da lista esperada de scripts, sem remover verificação de ordem/integridade. Financeiro 47368118152, PostgreSQL 47368118459, central 47368117994 e contratos 47368118254 success. Nenhuma publicação ou alteração remota nesta entrega.


## 04/12/2026 — prévia privada publicada com consulta da central

- Única pendência executada após ac5637a5ca7f4a479de6e8ce53a7a917b8c50be0: validar pacote e atualizar a prévia privada existente. Acesso confirmado antes da publicação: proprietário exclusivo, nenhuma outra conta/grupo/editor/visitante externo. Mesma identidade de Site appgprj_6afeee187e488191b1c58ef23f6f0a98 e mesma origem HTTPS, sem alterações de compartilhamento.
- Artefato aprovado do workflow 47368118350, fonte c8c19876f8e5008f51617f08cf4461e6c50ebf8f, ID 15857948047. ZIP conferido pelo SHA-256 bab61a295927a080bd025e4c7196decb4d599919a8d9997cc509d016bc85b5fe; todos os arquivos da interface foram copiados integralmente para dist da cópia de hospedagem, preservando manifesto e logo. Verificados CSP de estilos, configuração exclusiva de homologação e presença dos módulos da central. Não foi sobrescrita a interface atual com versão parcial/antiga.
- Fonte privada de hospedagem salva pelo helper: 57eec96c7be04bddc3befa62eb79e08ad50b5a7e. Versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_e46510c984248191b98b51826dd259ea. Publicação appgdep_6b12e15c2f948191bafd33fdad228d0a retornou succeeded com URL https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site . Não é publicação do aplicativo de produção nem alteração da main do GitHub TrampoFácil; somente fonte do Site privado de testes.
- Verificação visível no navegador do endereço publicado: página TrampoFácil em ambiente de testes com aviso de nenhuma cobrança e novo botão Central de atendimento. Clique sem sessão abriu Entrar na conta, sem fila/indicadores, sem envio de e-mail ou credenciais. Voltou à página inicial, deixada disponível para revisão. Não foi tentado login de usuário real nem provisionamento para ultrapassar o bloqueio.
- O fluxo de operador válido, acesso negado e limpeza entre sessões continuam comprovados pelos 369 testes da fonte e cenários Chromium interceptados. Nesta publicação, verificação ao vivo limitada ao bloqueio sem login; não declarar central operacional para conta ainda não autorizada. Nenhum teste novo do código inalterado ou alteração de banco era necessário.
- Produção, dados, políticas e bloqueios financeiros preservados. Nenhuma conta de operador habilitada, mensagem enviada, contrato aceito ou cobrança real.
- Próximo: confirmar explicitamente a conta de homologação que receberá autorização de operador antes do provisionamento. O acesso do proprietário ao Site via ChatGPT não prova qual usuário do Supabase deve operar a central; não inferir a conta por outra integração. Enquanto essa identidade não estiver confirmada, manter operadores vazios e avançar somente em tarefas independentes.


## 04/12/2026 — recuperação de sessão expirada na central

- Conta de operador continua não confirmada pelo proprietário; nenhum provisionamento autorizado por inferência. Única tarefa independente executada após 8de9d68a77b5784449fb2710ea6c655053dbebbe: recuperação do painel após 401 da consulta.
- Adaptador conserva o status HTTP sem ler/exibir o corpo de respostas negadas. A integração encaminha 401 da sessão ainda atual para exigirNovoLogin('central-atendimento'), reutilizando a limpeza global de sessão e o fluxo de entrada existente. 403 permanece acesso negado, sem forçar reautenticação nem tentar obter privilégio. Não envia OTP, renova token ou repete consultas automaticamente.
- Identidade da sessão capturada é conferida antes de encerrar o acesso: um 401 atrasado da conta anterior não pode desconectar a conta nova. Controle de sessão e controlador continuam descartando resultados obsoletos e limpando a fila.
- Seis testes locais de cliente/adaptador aprovados e sintaxe JS validada. Teste Chromium ampliado para 401 atual, 401 atrasado depois de troca de conta, ausência de repetição automática, retorno à central com sessão nova e distinção de 403. Chromium local segue indisponível; resultado CI ainda a confirmar.
- Nenhuma alteração de banco, política, operador ou fluxo financeiro. Produção e pagamentos reais preservados. Próximo: concluir CI e atualizar a mesma prévia privada com o ajuste, mantendo a confirmação do e-mail de operador pendente.

- CI concluída na fonte b89674d7963c3a740f6fcfeb3406bdc0fc790132: geral/interface e regressões 47370178876 success, 370/370 e zero falhas, incluindo Chromium com expiração atual/atrasada. Pacote 47370178882, financeiro 47370178860, central 47370178928, contratos 47370178925 e PostgreSQL 47370178927 success.
- Somente os dois JS alterados foram atualizados na fonte privada já publicada, preservando o restante do pacote e manifesto. Fonte de hospedagem c62987e4a34a3053ef4d3532d9bfd2f2a2367b45. Publicação appgdep_6b12e314bb8c8191afa20a2f357789c6, versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_b62ac5df9fac8191b60cacf14b7b08ad, succeeded em https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site . Público confirmado proprietário exclusivo antes da atualização; compartilhamento e variáveis mantidos.
- Página publicada recarregada no navegador com aviso de testes/nenhuma cobrança e botão da central; não foi criada ou usada sessão real para simular expiração. Cenários de 401 comprovados na CI interceptada. Nenhuma chamada autenticada a dados de usuários, alteração SQL, operador provisionado ou produção alterada.
- E-mail da conta de operador ainda precisa de confirmação explícita do proprietário. Continuar tarefas independentes, como paginação da consulta da central, sem conceder acesso administrativo por inferência.


## 04/12/2026 — paginação autenticada da fila da central

- Tarefa independente após b420b1120205e0ae6aa9ef82152806ab384080a5: navegação Anterior/Próxima na consulta da central enquanto conta de operador permanece sem confirmação. Nenhum provisionamento feito.
- Vinte chamados visíveis por página, consulta de 21 para detectar próxima página sem tentativa vazia automática. Offset=pagina*20, páginas inteiras 0..500, preservando limite de offset 10000 da RPC existente. A linha adicional não é renderizada nem contada nos indicadores. Última página e limite desabilitam Próxima; primeira desabilita Anterior. Atualizar fila reinicia na primeira página.
- Cada página passa pelo mesmo controle de sessão, cliente de origem exata e autorização do servidor. Durante consulta os dados anteriores são removidos e a navegação fica indisponível. Erro/negação limpa tabela, indicadores e controles. Troca de sessão reinicia na página zero e invalida respostas pendentes de qualquer página. Expiração continua usando recuperação de login com proteção contra resposta antiga.
- Fila dinâmica com paginação por offset sobre a ordenação existente (urgência/data/id): não é snapshot congelado, não garante ausência de deslocamento entre consultas se chamados mudarem. Aviso visível orienta Atualizar fila. Não acumula páginas em cache nem mostra total global inventado.
- Dez testes locais de cliente/adaptador/controlador aprovados e sintaxe JS validada. Casos novos cobrem offsets/limites, sentinela fora de indicadores, navegação/limite, falha e troca de conta durante página pendente. Chromium integrado ampliado para ida/volta, indicadores, última página e 403 na navegação; resultado CI ainda a confirmar. Sem nova migração ou alteração de RPC.
- Próximo após CI: atualizar a mesma prévia privada com a paginação; manter operadores não provisionados até confirmação explícita da conta. Produção, dados e pagamentos reais preservados.

- CI da fonte 34a5ae0ba99fbcaf09af43c298049dc4fc38f4ea concluída: geral/interface e regressões 47371476665 success, 373/373, zero falhas, incluindo Chromium com paginação; pacote 47371476614, financeiro 47371476610, central 47371476703, contratos 47371476589 e PostgreSQL 47371476755 também success.
- Seis arquivos estáticos alterados foram atualizados na cópia de hospedagem, preservando manifesto, chave publicável, restante da interface e acesso exclusivo do proprietário. Fonte privada 677761c68191af2c39759071726cd046cacfe144; versão appgprj_6afeee187e488191b1c58ef23f6f0a98~appgver_fa07d956be888191bfeeea0af473f195; publicação appgdep_6b12e4b767a08191863386746dbe461f, succeeded em https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site . Página inicial publicada recarregada no navegador, sem sessão real ou consulta a chamados de usuário; fluxo paginado comprovado pela CI interceptada.
- Nenhum operador habilitado ou dado de banco alterado. E-mail do operador continua pendente de confirmação explícita. Próximas tarefas independentes podem revisar cadastro manual e proteção contra reenvio antes de disponibilizar escrita pela interface; não presumir habilitação de operador a partir de “continua”.


## 04/12/2026 — proposta de planos registrada e comparador isolado

- Retomada pelo último commit 1ec9cc2b84a86260963eb3e81228bf956df1f6f3 e documento de progresso, incorporando a conversa mais recente sobre monetização. Única entrega: registrar a proposta e permitir comparação testável, sem ativação financeira.
- Planejamento comercial e pendências financeiras agora registram: 10% durante seis meses por profissional e proposta de R$ 49,90 mensais depois, substituindo comissão. Adesão opcional foi sugestão do assistente e não decisão confirmada. Base, datas, taxas, cancelamento, estornos, inadimplência e preservação de contratos anteriores continuam explícitos como pendências.
- Novo simulacao-planos-profissionais.js: cálculo puro em centavos com entradas obrigatórias, BigInt para multiplicação e arredondamento comercial do agregado. Retorna comparação e cobrancaHabilitada=false; não usa rede, banco, sessão, cadastro ou provedor; não aplica taxas nem decide elegibilidade/plano. Não incluído na interface ou no pacote publicado.
- Quatro testes locais aprovados: cenários 0/300/499/1000/5000 reais, igualdade, meio centavo, valores grandes, entradas inválidas e ausência de mudança de estado. CI geral deste commit ainda a confirmar.
- Produção, dados, segurança, planos de usuários e bloqueio de pagamentos reais preservados. Nenhuma publicação ou cobrança. Conta de operador da central segue pendente de confirmação explícita de e-mail; não foi inferida.
- Próximo: fechar as regras comerciais pendentes antes de conectar qualquer simulação ao cadastro/plano; demais frentes independentes podem seguir sem implementar cobrança presumida. A questão de informação fiscal antes da contratação também permanece registrada no planejamento, sem afirmar que filtro já existe.

- CI confirmada na fonte 28fa275704fa51d334c48dbbbc6edef4f2378f7d: geral/interface e regressões 47400324135 success, 377/377 e zero falhas; pacote 47400324172, financeiro 47400324152, central 47400324426, contratos 47400324177 e PostgreSQL 47400324214 também success. Nenhuma alteração de interface publicada ou integração de cobrança nesta entrega.


## 04/12/2026 — comparador de planos na interface e adesão opcional confirmada

- Retomada por d6efdcfb63e86e4a0e0137121efe8616962926df e documento de progresso. Decisão respondida pelo proprietário nesta etapa: depois dos seis meses, o profissional poderá escolher continuar nos 10% ou pagar R$ 49,90 mensais. Plano comercial e pendências financeiras atualizados; nenhuma transição obrigatória ou automática.
- Única entrega de interface: comparar-planos.html/css/ui.js, usando o comparador puro já testado. Campos de base mensal, percentual e mensalidade editáveis para cenários, inicialmente com 10% e R$ 49,90; não alteram tarifas nem cadastro. Mensagem explícita de simulação sem contratação/cobrança, escolha opcional, custos não incluídos, base a definir e ausência de avaliação dos seis meses.
- Entrada em vírgula ou ponto com até duas casas, sem milhares/símbolos/expoentes; conversão para inteiros e limites seguros com BigInt. Formatação monetária preserva centavos inclusive nos valores máximos. Resultados são limpos ao editar, restaurar ou sair da página. CSP connect-src none e form-action none; nenhum token, configuração de API, persistência ou comunicação externa.
- Link na seção Simulação de pagamento abre em outra aba com noopener/noreferrer, preservando a sessão em memória do aplicativo. Empacotamento inclui página, CSS, módulo da tela e comparador; ainda sem API de assinatura ou botão de adesão.
- Dois testes locais novos de valores aprovados e sintaxe validada. Teste Chromium com rede interceptada cobre custos, igualdade, erros, edição, restauração, precisão máxima, armazenamento vazio, CSP, tela móvel e ausência de chamadas externas/cobrança. Resultado CI ainda a confirmar; não houve execução de navegador local.
- Próximo: concluir testes e publicar somente na mesma prévia privada. Cobranças, produção, dados, políticas e operadores preservados. Regras de base/taxas/datas/cancelamento ainda precisam ser fechadas antes de implementar adesão efetiva.

- CI confirmada na fonte 2c405eb62841b7267e29d91c8e15a1241b598888: geral/interface e regressões 47402122060 success, 380/380 e zero falhas; comparador Chromium aprovado no job 145282984402. Pacote 47402122146, financeiro 47402122156, central 47402122255, contratos 47402122197 e PostgreSQL 47402122013 também success.
- Pacote aprovado disponível como artefato 15875714727 (workflow 47402122146), SHA-256 9a644ceb3f9019e3f4483796126d52b37a28dde96c5298a14bb2cc83bfe8511a. Código, testes e decisão de adesão opcional estão salvos no GitHub; artefato expira em 11/12/2026 e pode ser refeito a partir da fonte.
- Publicação bloqueada nesta etapa: get_site do mesmo projeto appgprj_6afeee187e488191b1c58ef23f6f0a98 retornou current_user_role/access_mode/access_policy null; create_source_repository_write_credential retornou 404 Sites could not find the requested resource. Nova leitura após CI continuou sem papel de proprietário. Não reutilizar credencial antiga para contornar o bloqueio, mudar compartilhamento, criar cópia pública ou substituir o projeto. Helper sem credencial foi cancelado antes de preparar fonte; nenhuma alteração na hospedagem.
- Última prévia válida continua a publicação de paginação appgdep_6b12e4b767a08191863386746dbe461f. A nova tela de comparação ainda NÃO está publicada. Necessário recuperar reconhecimento de proprietário da conta/espaço correto pelo Sites antes de publicar o mesmo pacote. Enquanto isso, manter produção, dados, plano dos usuários, operadores e pagamentos reais intactos.



## 04/12/2026 — necessidade de nota fiscal antes de escolher o profissional

- Decisão explícita do proprietário: cliente marca “Necessito de nota fiscal” na busca e vê somente profissionais que declararam emitir para os serviços anunciados. Sem categoria pública de “não emite” e sem inferir emissão de CPF, MEI ou CNPJ.
- Checkbox consulta automaticamente serviço/cidade atuais; atalhos, sugestões e paginação preservam o filtro. RPC específica buscar_profissionais_com_nota aplica declaração positiva e disponibilidade antes de LIMIT/OFFSET, mantém os mesmos cinco campos públicos e falha sem substituir por busca irrestrita.
- Cadastro e edição incluem declaração positiva que abrange serviço principal e especialidades. Alterações da declaração invalidam a publicação, participam da versão revisada e impedem aprovação com versão antiga. Padrão falso significa ausência de declaração; cadastros existentes não ganham declaração presumida nem identificação pública negativa.
- Ao escolher um resultado filtrado, a exigência aparece na solicitação e é prefixada à descrição enviada, preservando persistência, visibilidade para ambas as partes e idempotência do pedido existente. Limite total de 3.000 caracteres inclui o prefixo. Não altera o fluxo posterior de acompanhamento da nota nem comprova emissão/regularidade fiscal.
- SQL aditivo supabase/rascunhos/busca_nota_fiscal_homologacao.sql preparado e testado em PostgreSQL isolado via PGlite, SEM aplicação remota. Mantém RLS e RPC antiga, permissões por coluna existentes e acesso somente de leitura ao catálogo. Não altera produção nem habilita pagamentos.
- Teste de banco do SQL proposto aprovado localmente: edição pelo titular, bloqueio de terceiros/anonimato, revisão, retirada da busca, retorno à análise, especialidades/cidade sem acentos, filtros antes da paginação e retorno restrito. Sintaxe JS aprovada. Novo teste Chromium cobre busca automática, paginação, falha sem fallback, exigência no pedido, declaração/remocão e mobile; execução local indisponível porque o executável Chromium não existe no ambiente. Aguardar CI antes de considerar a tela validada.
- Publicação segue bloqueada pelo acesso do Sites já registrado. Antes de publicar, concluir CI, gerar migração pelo CLI e aplicar SOMENTE na homologação identificada, após conferência de histórico. Tela nova depende dessa migração. Não reaproveitar credenciais antigas nem mudar compartilhamento para contornar acesso. Operadores, dados existentes e bloqueio de cobranças reais preservados.


- Validação final confirmada na fonte 1677b41ee40013703f2825719b60053ab46bd5a3: workflow 47409086599 success, job 145307444588, 382/382 testes e zero falhas; regressões de finanças, valores, sessão, contratação, rascunhos e interface aprovadas. Novos testes de banco e Chromium aprovados, incluindo tela de 320 px, busca/paginação, resposta 404 sem fallback irrestrito e exigência persistida no pedido.
- Correções incorporadas após revisão: recadastro grava explicitamente a declaração desmarcada, evitando preservar declaração antiga por omissão no upsert; saída do cadastro compara checked/defaultChecked, evitando confirmação indevida em formulário vazio e protegendo uma declaração recém-marcada.
- Demais workflows da mesma fonte também success: pacote 47409087263, cadastro inclusivo 47409086381, financeiro 47409086511, contratos 47409086796, PostgreSQL 47409087262 e central 47409086339.
- SQL final está em supabase/rascunhos/busca_nota_fiscal_homologacao.sql, ainda SEM aplicação no banco remoto. CLI Supabase indisponível neste executor; gerar migração pelo CLI quando disponível antes de implantar. Não publicar interface dependente antes disso. Consulta somente de estrutura confirmou ausência de emite_nota_fiscal na homologação. Nenhuma declaração real, conta de operador ou dado existente foi alterado.
- Entrega de código concluída e testada; ativação segue pendente da implantação em homologação e recuperação do acesso de edição do mesmo Sites. Não está visível na prévia atual. Produção, compartilhamento e pagamentos reais preservados.


## 04/12/2026 — filtro de nota fiscal implantado somente na homologação

- Retomada pelo último commit f998513661127880066f7b577cfd22a95346fda6 e pelo progresso. Única tarefa: transformar o SQL fiscal já validado em migração e implantar/verificar em asdszqtpydiowgerxwee, preservando a publicação existente.
- CLI Supabase 3.5.0 disponibilizado de forma temporária via npm exec, sem alterar dependências/lockfile do aplicativo. Comando migration new consultado por --help e executado; arquivo gerado: supabase/migrations/20261204193655_busca_nota_fiscal_homologacao.sql. Conteúdo integral é o SQL já aprovado, sem alteração de lógica. Rascunho removido do Git e teste atualizado para usar a migração real. Commit de preparação c742ff51cf47b4c881ef4557c83845d42b14bcb0.
- Teste isolado de banco executado novamente com o novo caminho: aprovado, abrangendo declaração, revisão de versão, acesso de terceiros/anonimato, retirada da busca, especialidades/cidade e paginação. Mantida a evidência anterior de 382/382 e regressões aprovadas da fonte 1677b41ee40013703f2825719b60053ab46bd5a3; nenhuma mudança de código funcional de interface nesta etapa.
- Pré-conferência remota: funções existentes compatíveis com o SQL validado; histórico sem busca_nota_fiscal_homologacao; campo ainda ausente; RLS ativa; contagem de um perfil e um registro de catálogo. Nenhuma declaração presumida.
- apply_migration concluído com sucesso SOMENTE na homologação. Histórico remoto confirmou versão 20261204193743, nome busca_nota_fiscal_homologacao. Arquivo de origem gerado pelo CLI tem versão 20261204193655: manter esse mapeamento e não reaplicar/reparar o histórico automaticamente.
- Verificação posterior somente de leitura: mesmas contagens de perfil/catálogo (1/1), zero declarações e zero resultados no filtro positivo; RLS segue ativa nas duas tabelas. RPC é SECURITY INVOKER com search_path vazio, executável por anon/authenticated e não por service_role/PUBLIC; anon sem UPDATE no novo campo do catálogo; helper privado continua inacessível ao authenticated. Nenhum dado de usuário foi editado/excluído e nenhum operador habilitado.
- Advisors de segurança mantiveram os avisos preexistentes: 16 informações de RLS sem política em tabelas privadas, três wrappers autenticados SECURITY DEFINER da central e proteção de senha vazada desabilitada. Nenhum aviso novo relativo ao filtro fiscal. Não alterar políticas/central/autenticação fora desta tarefa.
- Sites conferido novamente: papel/acesso null; solicitação de credencial devolveu 404. Não houve atualização de hospedagem, nova cópia ou mudança de compartilhamento. Filtro agora pronto no banco de homologação, mas a tela continua NÃO publicada; próxima pendência é recuperar acesso ao mesmo projeto Sites e publicar o pacote validado. Produção e bloqueio de pagamentos reais preservados.


## 04/12/2026 — conferência final da migração e pacote para publicação

- Retomada pelo commit 6e76b48052ea469711f2fed70948fc83bae0b6d4 e progresso. Concluída a conferência dos resultados automáticos que ainda não estavam registrados para a migração gerada pelo CLI.
- Fonte c742ff51cf47b4c881ef4557c83845d42b14bcb0: workflow geral 47410259382 e job 145311561695 success, 382/382 testes, zero falhas e regressões aprovadas. Financeiro 47410259312, central 47410259259, contratos 47410259322 e PostgreSQL 47410259298 também success.
- Pacote de interface aprovado da fonte 1677b41ee40013703f2825719b60053ab46bd5a3: workflow 47409087263, artefato 15881630433, nome trampofacil-previa-homologacao, não expirado na consulta; digest informado pelo GitHub sha256:4c1c22e9ca3b6b9ba02eb01992b938aa7db4a7fbef22c619585699077381f6bc, validade até 11/12/2026. Comparação GitHub entre essa fonte e 6e76b48052ea469711f2fed70948fc83bae0b6d4 confirma alterações somente no progresso, caminho da migração e referência de teste: nenhum arquivo da interface foi alterado após a validação do pacote.
- Não houve nova execução de testes, aplicação de migração, modificação de cadastro, operador, pagamento ou hospedagem nesta conferência. Banco de homologação segue com o filtro já implantado. Pendência continua exclusivamente a publicação da interface no mesmo Sites privado quando seu acesso de edição for restabelecido. Não criar outra cópia ou flexibilizar compartilhamento.


## 04/12/2026 — primeira aplicação da identidade visual aprovada

- Proprietário aprovou nesta conversa o conceito em azul e laranja com fotos e galeria como direção visual. Retomada pelo commit b7c3316fe85b483cf1d06fbadbfb76682622f891 e progresso. Única etapa de implementação nesta entrega: aplicar os componentes e a identidade visual à interface existente, preservando os fluxos.
- Cabeçalho compacto com logo oficial preservado; página inicial com chamada “Encontre quem resolve”, busca como ação principal e demais acessos mantidos. Busca com seis ícones vetoriais decorativos locais, cartões mais legíveis, campos confortáveis e destaque laranja para buscar/solicitar serviço. Filtro fiscal e todos os identificadores/handlers existentes preservados.
- Sem fontes ou imagens remotas novas, bibliotecas, chamadas de rede, mudança de autenticação ou banco. Nenhuma pessoa/foto/trabalho fictício da proposta foi inserido. Profissionais continuam com iniciais até implementar envio e exibição seguros de fotos; galeria e página pública detalhada continuam pendentes. Não criar botões sem destino ou selos de verificação.
- Melhorias de leitura: alvos de toque de pelo menos 48 px nos controles principais, contornos de foco, texto de formulário de 16 px, SVGs decorativos sem alterar nomes acessíveis e campos de seleção com indicador. Regras visuais limitadas à tela para preservar impressão de contratos; hidden continua prevalecendo nos componentes.
- HTML conferido localmente: IDs únicos, seis ícones e hash SHA-256 da folha inline atualizado na CSP, sem liberar estilos/scripts genéricos. Sintaxe do novo teste aprovada. Teste Chromium novo cobre larguras 320/390/768/1024, controles por teclado, nome dos atalhos, filtro, conteúdo oculto, texto ampliado e ausência de corte lateral/violação de CSP. Execução de navegador e regressões ainda a confirmar pela CI.
- Produção, dados, compartilhamento, assinatura e pagamentos reais preservados. Não houve publicação: acesso de edição do Sites continua pendente. Próximo nesta etapa: confirmar CI, corrigir eventuais regressões e salvar resultado no progresso. Depois, planejar implementação segura de fotos/galeria sem aproveitar imagens fictícias como cadastros reais.


- Validação concluída na fonte ce4b96f24e9432b571acb2bd1c97a47e022e0fe7: geral/interface 47415610439 success, job 145330392322, 383/383 testes e zero falhas; novo teste visual Chromium aprovado, junto das regressões de interface, sessão, contratação, rascunhos e finanças.
- Pacote 47415610488, financeiro 47415610441, PostgreSQL 47415610550, contratos 47415610444 e central 47415610446 também success. Artefato privado de publicação 15883831487, nome trampofacil-previa-homologacao; digest informado pelo GitHub sha256:9a2d22248393122b30ae136e871b074e9d7f51660a9787368e477fc8dd8177c9, não expirado na consulta.
- Conferência do mesmo Sites nesta etapa continuou com current_user_role/access_mode null. Nenhuma fonte de hospedagem foi editada, nenhum compartilhamento alterado e nenhuma publicação realizada. Novo visual está salvo e validado, mas AINDA NÃO está no site.
- Etapa visual de base concluída. Próxima tarefa de desenvolvimento do visual aprovado: preparar envio/armazenamento/exibição seguros da foto do próprio profissional (validação de formato/tamanho, isolamento por conta, retirada/substituição e exposição somente apropriada ao catálogo aprovado), antes de galeria de trabalhos ou avaliações. Não inserir fotos fictícias, expor dados privados ou presumir comprovação de identidade. A publicação das entregas prontas continua dependente do acesso ao mesmo Sites.


## 04/12/2026 — fotos de perfil com armazenamento privado e revisão

- Retomada por b8207915e2feec3c68ef9797d5a47ba1835cf8dd e progresso. Única entrega: foto do próprio profissional no cadastro e no catálogo aprovado; galeria continua fora desta etapa.
- Migração gerada pelo CLI 3.5.0: supabase/migrations/20261204201829_fotos_profissionais_homologacao.sql. Bucket fotos-profissionais privado, até 256 KiB e MIME image/jpeg; sem sobrescrita/UPDATE. Envio somente por conta não anônima na pasta do seu perfil, nome UUID v4; leitura do titular, leitura pontual do revisor autorizado e consulta pública somente de imagem vinculada ao catálogo ativo. Operação pública limitada a get_authenticated/get_authenticated_info, sem listagem ou assinatura pública.
- foto_path entra na versão analisada e na sincronização do catálogo. Alteração/remoção retira publicação até nova análise. Trigger privado com execução revogada valida titular, caminho, objeto pertencente ao usuário, MIME e tamanho sob lock de chave; SECURITY DEFINER é necessário para validar/lockar o objeto sem conceder UPDATE ao cliente. Helper privado de leitura retorna somente autorização booleana, com search_path vazio e sem aceitar SQL dinâmico.
- Interface converte JPEG/PNG original de até 5 MB e 4096×4096 para JPEG de até 512 px/256 KiB via canvas, sem nome/EXIF/animação original. Valida assinatura e dimensões antes de decodificar. Servidor limita MIME/tamanho e vínculo do arquivo; Storage não é um analisador de pixels. A aplicação volta a decodificar/recodificar ao exibir e mantém iniciais se a imagem não for válida/carregada.
- Substituição cria caminho imutável novo, grava referência com comparação do caminho anterior e confirma resultado idempotente. Remoção desvincula antes da limpeza. DELETE de arquivo próprio só permitido sem referência atual no perfil/catálogo; falha de limpeza pode deixar arquivo privado órfão, nunca autoriza apagar arquivo de outra conta. Sem signed URLs ou token no endereço da imagem.
- Novos controles no cadastro para escolher, pré-visualizar, salvar e remover foto. Versão de sessão protege respostas antigas; URLs blob temporárias são revogadas ao retirar elementos/sair da sessão. A busca consulta somente referência do catálogo ativo e usa iniciais como alternativa. Revisor precisa conseguir abrir a foto antes da aprovação pela interface; imagem não comprova identidade.
- CSP permanece restrita, com img-src self blob e hash de estilo atualizado; fotos não usam URLs externas arbitrárias. Empacotamento inclui módulo local de preparo de imagem e script de integração.
- Três testes locais aprovados: assinatura/dimensões/limites e banco PGlite com isolamento, revisão obsoleta, operação pública, arquivo imutável e remoção sem referência. Teste Chromium preparado para conversão/upload/revisão/exibição/remoção e falha segura; aguardando CI completa antes de implantar. Pré-conferência remota: nenhum bucket/política Storage/campo foto existente; helper operation-aware disponível, RLS Storage ativa.
- Ainda sem migração remota, foto de usuário, publicação, novo operador ou pagamento. Produção e bloqueio de cobranças reais preservados. Próximo: concluir CI e só então implantar/verificar a migração na homologação; Sites segue bloqueado para publicação da interface.


- Validação final confirmada na fonte 507e9ae21474485d7a8ee16733dae52b917b063f: workflow 47420350769 success, job 145346927023, 387/387 testes e zero falhas; regressões de finanças, valores, sessão, contratação, rascunhos e interface aprovadas. Chromium cobre JPEG convertido, envio duplicado já concluído, prévia própria, bloqueio de aprovação sem abrir imagem, revisão, catálogo, alternativa por iniciais e remoção/limpeza.
- Ajustes finais: allowlist de scripts do pacote atualizada sem retirar validações; resposta Duplicate explícita do Storage reconhecida sem reenviar nova versão. Aprovação e leitura agora vinculam foto_path ao UUID real do objeto (foto_objeto_id), definido pelo trigger e não editável pelo cliente. Recriar um arquivo no mesmo caminho não herda uma análise antiga; teste isolado confirma também negação de leitura se o objeto do caminho mudar.
- Pacote 47420350738, financeiro 47420350749, PostgreSQL 47420350733, contratos 47420350715 e central 47420350776 também success. Artefato 15888295167, nome trampofacil-previa-homologacao, digest do GitHub sha256:4772621f38a4d3c504efcea48c6a55cf7ea3aeaebf1ac2daabea8b3046c427cb, não expirado na consulta.
- Migração final aplicada com sucesso SOMENTE em asdszqtpydiowgerxwee (TrampoFacil-Homologacao, ACTIVE_HEALTHY). Histórico remoto: 20261204203914, nome fotos_profissionais_homologacao; arquivo de origem gerado pelo CLI: 20261204201829_fotos_profissionais_homologacao.sql. Registrar o mapeamento; não reaplicar/reparar histórico automaticamente.
- Pós-verificação remota: bucket public=false, limite 262144, MIME somente image/jpeg; quatro políticas (INSERT, SELECT próprio, SELECT pontual aprovado/revisor, DELETE de órfão próprio), sem UPDATE. RLS ativa em profissionais, catálogo e Storage; UUID do objeto sem UPDATE para authenticated; trigger privado não executável diretamente pelo cliente e schema private sem USAGE para anon. Contagens preservadas: um perfil, um catálogo, zero objetos e zero fotos vinculadas. Nenhuma imagem de usuário foi enviada, alterada ou apagada; nenhum operador/revisor habilitado.
- Advisors mantiveram somente os mesmos avisos preexistentes (16 informações de RLS privado sem política, três wrappers SECURITY DEFINER da central e proteção de senha vazada desabilitada). Nenhum aviso novo da implementação de fotos.
- Conferência final do mesmo Sites continuou com papel/acesso null. Nenhuma publicação, mudança de audiência ou cópia de site. Funcionalidade pronta e testada no código, estrutura pronta na homologação, mas AINDA NÃO visível na prévia publicada. Produção, dados existentes e pagamentos reais preservados.
- Próxima etapa do visual aprovado: galeria de trabalhos, reutilizando limites/isolamento e revisão por versão sem fotos fictícias nem alegação de identidade verificada. Publicação das entregas prontas permanece pendente do acesso ao mesmo Sites.


## 04/12/2026 — galeria de trabalhos por profissional

- Retomada pelo commit b96d65b9dd6eab507d9d727985afbb236be56a96 e progresso. Única tarefa: galeria do visual aprovado, com até seis imagens e descrição de 2–120 caracteres por trabalho. Sem inserir imagens fictícias, mudar produção ou habilitar pagamentos.
- Migração gerada pelo CLI 3.5.0: supabase/migrations/20261204205048_galeria_profissionais_homologacao.sql. Campo JSONB limitado no perfil e catálogo, validação de proprietário/pasta/formato/tamanho e vínculo ao UUID real do objeto. O servidor deriva o identificador do arquivo; caminho recriado não herda análise antiga.
- Reutiliza bucket privado fotos-profissionais, JPEG até 256 KiB e arquivos sem sobrescrita. Galeria entra integralmente na versão revisada e no catálogo sincronizado. Adicionar, remover ou editar legenda retira publicação até nova análise. Helper de leitura e política de remoção agora consideram os trabalhos vinculados, mantendo proteção da foto de perfil.
- RPC atualizar_galeria_profissional é SECURITY INVOKER e exclusiva de authenticated não anônimo; atualiza somente a própria linha quando a galeria esperada ainda coincide. Conflito responde PT409; interface confirma gravação anterior após resposta perdida sem duplicar upload ou sobrescrever alterações concorrentes.
- Cadastro permite preparar imagem, adicionar, editar descrição e remover trabalho. Limites/recodificação/metadados seguem a foto. A consulta pública carrega imagens só ao abrir “Trabalhos realizados”; descrições são texto, sem HTML dinâmico. Revisão exige abrir todas as imagens para habilitar a decisão pela interface; isto não comprova autoria do trabalho.
- Download de imagens armazenadas agora exige dimensões de até 512 px antes de decodificar, além do limite de bytes/MIME, evitando tratar a dimensão declarada pelo envio como confiável. Originais para preparo local mantêm o limite de 4096 px. URLs temporárias e respostas antigas seguem a limpeza de sessão já implementada.
- Sem nova origem de rede, dependência ou ampliação de CSP; somente hash inline atualizado. Scripts clássicos incluídos no empacotamento e allowlist de ordem preservada com as duas novas entradas.
- Seis testes locais de modelo/imagem/banco aprovados; sintaxe JS, IDs e hash CSP conferidos. Teste Chromium preparado para envio com resposta perdida, repetição idempotente, análise de todas as imagens, legenda HTML tratada como texto, carregamento sob demanda, edição, remoção, capacidade de seis imagens e saída da sessão; CI completa ainda pendente.
- Pré-conferência de homologação: bucket continua privado com limite 262144/MIME JPEG, zero arquivos; um perfil e um catálogo; coluna galeria ainda ausente. Nenhuma migração remota ou dado de usuário alterado nesta preparação. Próximo: concluir CI e, se aprovada, implantar/verificar somente na homologação. Publicação continua dependente do acesso ao mesmo Sites.


- Validação final confirmada na fonte 63c3f58b157721384d3b6507aaceea9ef4bde0c1: workflow geral 47424495617 success, job 145361324867, 392/392 testes e zero falhas; regressões de finanças, valores, sessão, contratação, rascunhos e interface aprovadas. Teste Chromium da galeria aprovado, incluindo resposta perdida sem upload duplicado, revisão completa, legenda tratada como texto e carregamento sob demanda.
- Pacote 47424495587, financeiro 47424495336, PostgreSQL 47424495395, contratos 47424495376 e central 47424495626 também success. Artefato 15888972725, nome trampofacil-previa-homologacao, digest informado pelo GitHub sha256:16fa308fe9b002576345f4fafc63b640161a2b2d635f7d968ed9c7fa7cf4c563, não expirado na consulta.
- Migração aplicada uma única vez com sucesso SOMENTE na homologação asdszqtpydiowgerxwee, previamente confirmada ACTIVE_HEALTHY. Histórico remoto confirmado: versão 20261204210518, nome galeria_profissionais_homologacao; arquivo gerado pelo CLI 20261204205048_galeria_profissionais_homologacao.sql. Manter o mapeamento e não reaplicar/reparar automaticamente.
- A conexão Supabase apresentou erro interno -32603 nas primeiras conferências após a aplicação. Não houve reaplicação. Consulta REST anônima, com a chave publicável já usada pelo aplicativo, confirmou galeria no catálogo com HTTP 200; nenhuma chave foi exposta em saída/arquivo. A conexão administrativa recuperou e permitiu concluir as verificações de metadados, histórico e advisors.
- Pós-conferência administrativa concluída: mesmos totais de um perfil, um catálogo e zero objetos; zero galerias preenchidas. Bucket segue privado; RLS ativa em profissionais, catálogo e Storage. RPC SECURITY INVOKER, search_path vazio, EXECUTE somente authenticated, negado a anon/service_role; trigger privado não executável pelo cliente; catálogo sem UPDATE anônimo e UUID do objeto da foto segue não editável pelo cliente. Nenhuma imagem, cadastro ou permissão de operador/revisor foi modificada.
- Advisors mantiveram os mesmos avisos preexistentes (16 informações de RLS privado sem política, três wrappers SECURITY DEFINER da central e proteção de senha vazada desabilitada). Nenhum aviso novo da galeria.
- Etapa da galeria concluída no código e na estrutura de homologação, sem dados fictícios inseridos. Nova leitura do mesmo Sites continuou sem reconhecimento de papel/acesso, portanto nenhuma publicação ou mudança de audiência ocorreu. Galeria AINDA NÃO está na prévia publicada. Produção, dados e pagamentos reais preservados.
- Próxima etapa do visual aprovado: tela pública detalhada do profissional, reunindo apresentação, foto e galeria já disponíveis, com contratação explícita e sem informações privadas ou indicadores inventados. Publicação das entregas prontas continua pendente do acesso ao mesmo Sites.


## 04/12/2026 — perfil público detalhado do profissional

- Retomada pelo commit dfaa853f2b9d93037d2db8526a6c1cf19f331d6f e progresso. Única tarefa: reunir a apresentação, serviço/cidade, especialidades, foto e galeria aprovadas em tela própria antes da contratação. Sem indicadores inventados, contatos privados ou alegação de verificação de identidade.
- Busca mantém “Solicitar serviço” e agora oferece “Ver perfil”. Nova tela lê exclusivamente o catálogo público com projeção explícita de nove campos, sem Authorization de usuário; exige um único registro compatível com o ID e valida os dados/formatos. Campos extras inesperados são recusados. Não consulta profissionais, clientes, documentos, telefone, e-mail ou dados de pagamento.
- Nome, descrição e especialidades são texto, sem HTML dinâmico. Foto usa iniciais como alternativa e os downloads privados autorizados já implementados; trabalhos reutilizam galeria sob demanda. Declaração fiscal positiva aparece somente quando informada; não há indicação pública negativa de emissão.
- Voltar conserva filtros, resultados e foco no botão de origem. Respostas antigas são ignoradas após voltar/trocar sessão; retorno de página em cache reconsulta o perfil. Registro pausado/indisponível ou incompatível com a exigência de nota fiscal impede avançar.
- “Solicitar serviço” reconsulta disponibilidade e declaração fiscal e então reutiliza a mesma seleção/pedido existente. Abrir perfil não inicia login, pedido ou cobrança. Necessidade de nota fiscal segue para login e descrição do pedido; criação acontece apenas no envio explícito do formulário.
- HTML/CSS responsivo, IDs, sintaxe e hash CSP conferidos localmente. Novo teste Chromium cobre foto/galeria, três larguras, texto com marcação não executada, projeção pública sem contatos, retorno/foco, resposta atrasada, perfil pausado, declaração fiscal alterada e criação explícita do pedido. CI completa ainda a confirmar.
- Sem migração, alteração de banco/Storage/RLS, novos arquivos de usuário, operadores ou pagamentos. Produção preservada. Novo script incluído no pacote e na allowlist. Próximo: concluir CI e registrar resultado; publicação das entregas prontas continua dependente do acesso ao mesmo Sites privado.


- Validação concluída na fonte 9859682ca6dbf641f0d357239f4a5795610ed0fd: workflow geral 47428126123 success, job 145373905215, 393/393 testes e zero falhas; novo teste Chromium do perfil público aprovado e regressões de finanças, valores, sessão, contratação, rascunhos e interface preservadas.
- Pacote 47428126116, financeiro 47428126152, PostgreSQL 47428126351, contratos 47428126097 e central 47428126155 também success. Artefato 15891820901, nome trampofacil-previa-homologacao, digest do GitHub sha256:d03d92ef4c7f85328620ae8d0caa79ac380055635010fa0986a9ceaf1ab265de, não expirado na consulta.
- Mesma prévia Sites conferida nesta etapa continuou com current_user_role/access_mode null. Nenhuma fonte de hospedagem, audiência ou publicação alterada. Perfil detalhado está pronto no código e no pacote, mas AINDA NÃO aparece no site publicado. Não houve migração, alteração de dados/Storage, novo operador ou cobrança.
- Etapa do perfil público detalhado concluída. Próxima etapa do visual aprovado: revisar a navegação principal para acessar início, solicitações e cadastro no celular, mantendo autenticação nos destinos privados e conversas vinculadas a pedidos existentes. Publicação das entregas prontas continua dependente do acesso ao mesmo Sites.


## 04/12/2026 — navegação principal no celular

- Retomada pelo último commit 40c0b815d920871c6dccca6f8678f4ecd9d7a7cf e progresso. Única tarefa: barra principal do visual aprovado com Início, Pedidos, Mensagens e Perfil, usando os fluxos existentes.
- Pedidos e Perfil continuam passando por proteger e exigem login quando necessário. Mensagens abre a lista autorizada de solicitações com orientação para “Ver histórico e mensagens”; não cria conversa independente, não seleciona pedido automaticamente e não envia mensagem.
- Barra identifica a área atual, oferece nomes acessíveis com ícones locais decorativos e alvos de toque de pelo menos 64 px. Altura medida com ResizeObserver reserva espaço real para texto ampliado e área segura do celular; conteúdo/rodapé não fica sob a barra. Navegação não aparece na impressão, no login, na criação de pedido, em registro/confirmadores, em fluxos financeiros ou em áreas administrativas.
- Enquanto uma operação existente está em andamento, ações da barra ficam desativadas. Trocar Pedidos/Mensagens na mesma lista conserva filtros, cartões e edição de proposta, sem reconsulta. Sair da lista reutiliza a confirmação já existente de propostas não enviadas.
- Sair de cadastro com campos, foto preparada, imagem de galeria ou descrição ainda não salva pede confirmação; cancelar conserva o rascunho. Mensagens não enviadas usam o mesmo armazenamento apenas em memória, vinculado a usuário e pedido, já existente no botão de retorno da conversa; lógica extraída para função compartilhada e reutilizada pela barra.
- Mostrar/bloquear sincronizam somente estado visual da navegação. Não altera autenticação, RLS, APIs, banco, arquivos, assinaturas ou pagamentos. Dados privados continuam sujeitos aos controles já implementados.
- Sintaxe JS, IDs e hash CSP conferidos localmente. Novo teste Chromium cobre três larguras, toque/texto ampliado, rodapé e impressão, login, edição de cadastro/foto, proposta sem envio, alternância sem recarga, restauração de mensagem pelo próprio usuário e não exposição para outra conta participante do mesmo pedido. CI completa ainda pendente.
- Novo script incluído no pacote e allowlist sem retirar verificações. Próximo: concluir CI e registrar resultado; depois publicar as entregas integradas do visual aprovado somente no mesmo Sites privado, quando o acesso de edição voltar. Produção e bloqueio de pagamentos reais preservados.

### Validação concluída da navegação

- Código salvo no commit a3d36cf0cf314f86da206dccd32787628044acb4, na branch codex/v16-seguranca-integracoes.
- CI 47431323756, job 145385070634: 394 testes aprovados, zero falhas, incluindo o novo teste Chromium da barra, login, propostas e isolamento dos rascunhos por usuário/pedido.
- Preparação 47431323708, financeiro 47431323816, PostgreSQL 47431323946, central 47431323674, cadastro inclusivo 47431323726 e contratos 47431323808: todos success.
- Artefato 15892478358, trampofacil-previa-homologacao, não expirado na consulta; digest sha256:290771c24bbf42702f1ba6114f571556576ad98c4ec7e32cecbb5d460fb23d2e.
- Reconsulta ao mesmo Sites appgprj_6afeee187e488191b1c58ef23f6f0a98: ativo, mas current_user_role e access_mode continuam null. Nenhuma audiência, fonte de hospedagem ou publicação alterada. Navegação pronta no código e pacote; ainda não disponível no site publicado.
- Tarefa concluída. Próxima pendência é publicar as entregas integradas do visual aprovado no mesmo Sites privado após recuperação do acesso de edição. Não criar cópia nem ampliar audiência para contornar o bloqueio. Nenhuma alteração de produção, dados ou pagamentos reais nesta etapa.

## 04/12/2026 — revisão do limite da descrição na contratação com nota fiscal

- Retomada pelo commit bb4cfb4284489e5544995cf6a60094e9ea9e1b00. Após autorização para revisão da contratação enquanto a publicação está bloqueada, identificado problema concreto: a descrição permite 3.000 caracteres digitados, mas o prefixo da exigência de nota fiscal só era contado na validação do envio. O cliente podia atingir o limite indicado e ter o pedido recusado.
- Única correção: contador inclui o prefixo e informa sua inclusão; maxlength reserva esse espaço quando há exigência de nota e volta a 3.000 na próxima seleção sem o filtro. O mesmo prefixo é compartilhado com a montagem do envio; não se remove a exigência nem se trunca o texto digitado. Validação final de 3.000 continua mantida.
- Regressão Chromium do perfil público ampliada: preencher exatamente o espaço restante, conferir contador/maxlength e enviar uma descrição final de exatamente 3.000; nova seleção sem nota restaura o limite e não herda a exigência.
- Sintaxe dos dois arquivos conferida. CI pendente. Nenhuma migração, mudança de API, produção, dados, assinaturas ou pagamentos. Site não publicado; encaminhamento ao suporte especializado confirmado pelo usuário em captura, com retorno previsto na mesma conversa e por e-mail, sem garantia de prazo.

### Validação concluída do limite com nota fiscal

- Código d0d3408134c2c9cf64a17239b62332f589c8fe11. CI 47447544770 / job 145440733004: 394 testes aprovados, zero falhas, incluindo o envio no limite e restauração do contador sem nota no Chromium.
- Verificação isolada adicional da função do contador: reserva de prefixo, total final 3.000 e troca sem nota aprovados. Sintaxe dos dois arquivos aprovada.
- Financeiro 47447544777, contratos 47447544788, central 47447544811, PostgreSQL 47447544825 e preparação do pacote 47447544848 concluídos com success.
- Revisão desta etapa encerrada com uma correção comprovada; não representa auditoria integral nem validação de produção. Publicação continua pendente no mesmo Sites privado, aguardando recuperação do acesso pelo suporte. Produção, dados e bloqueio dos pagamentos reais preservados.
- Próxima tarefa independente de publicação: conferir textos e orientações do fluxo de contratação, começando pela apresentação do limite e exigência fiscal no formulário; não ativar cobrança nem ampliar o escopo para regras financeiras sem necessidade.

## 04/12/2026 — orientações da contratação e nota fiscal

- Último commit consultado a091159fab082d144b5f9df8528bea83218d5a96. Única tarefa: conferir textos e orientações da contratação, iniciando pelo limite da descrição e exigência fiscal.
- Ajuda “Como funciona” agora orienta marcar “Necessito de nota fiscal” antes de escolher, explica o filtro por declaração do profissional e que a exigência vai ao prestador antes do orçamento.
- Formulário esclarece o mínimo de 10 caracteres, o limite total de 3.000 incluindo o texto fiscal reservado e orienta confirmar as condições de emissão/entrega antes do aceite. A exigência registrada não é uma nota já emitida. Mantida a informação de que a plataforma não emite nem verifica o documento.
- Alteração apenas de conteúdo textual em index.html, sem novo fluxo, regra fiscal, promessa de conformidade, JavaScript, CSS, API, SQL, valores ou autenticação. Não foi necessário criar testes que espelhem os novos textos; executar verificações existentes e preparação da interface.
- CI pendente. Produção/dados e bloqueio de pagamentos reais preservados. Publicação permanece dependente de recuperar o acesso ao mesmo Sites privado.

### Validação concluída das orientações

- Código 95d8ea3f4560cfc811d9b4a6e0165b5d98c8d6a1. CI 47449929818 / job 145448813059: 394 testes aprovados, zero falhas. Regressões existentes preservadas.
- Preparação 47449929772, financeiro 47449929729, contratos 47449929694, PostgreSQL 47449929720 e central 47449929773: success.
- Tarefa de textos e orientações concluída. Nenhuma nova funcionalidade ou mudança de cobrança. Não foi publicada no Sites: o acesso de edição continua sendo a pendência já encaminhada ao suporte, sem evidência de recuperação nesta etapa.
- Próxima pendência permanece publicar as entregas integradas no mesmo Sites privado após recuperação de acesso. Nenhum outro desenvolvimento foi iniciado automaticamente. Produção, dados, segurança e bloqueio dos pagamentos reais preservados.

## 04/12/2026 — regras e prévia do plano opcional

- Retomada pelo commit c3d713117f499a6d440cc1aecec088aa1c210f8a e progresso. Proprietário autorizou avançar no detalhamento do plano e tela de escolha enquanto publicação permanece bloqueada.
- Confirmado nesta conversa: seis meses a partir do cadastro do profissional. Perguntas sobre início de troca e cancelamento ainda aguardam resposta; nenhuma alternativa presumida. Duração exata e origem confiável da data também precisam ser definidas.
- Criado docs/REGRAS-PLANO-OPCIONAL-PROFISSIONAL.md com matriz de decisões, pendências e critérios para futura implementação. Planejamento comercial e pendências financeiras sincronizados; corrigida quebra literal de linha na tabela dos dois modelos.
- comparar-planos.html agora tem prévia local com duas opções desmarcadas: continuar nos 10% ou mensalidade R$ 49,90 substituindo a comissão. Resultado é explicativo, sem adesão, elegibilidade, cobrança ou persistência. Limpar/sair/restaurar limpa a preferência; valores editáveis do comparador não mudam opções de referência.
- JavaScript sem rede/API/armazenamento; CSP connect-src/form-action none mantida. Nenhum banco, migração, cadastro/plano real, contrato, operador, dado ou produção alterado. Pagamentos reais bloqueados.
- Teste existente do comparador ampliado para alternância, exclusividade sem seleção inicial, limpeza, pagehide e três larguras, mantendo proibição de rede/armazenamento e botões de pagamento. Sintaxe JS/teste aprovada; CI pendente.

### Respostas comerciais confirmadas durante a etapa

- Seis meses a partir do cadastro do profissional.
- Troca imediata após confirmar a primeira mensalidade.
- Cancelamento conserva o uso até o fim do período já pago e depois retorna aos 10%.
- As três respostas foram incorporadas ao documento de regras, planejamento e prévia. Os registros de “aguardando” acima descrevem o momento inicial, não o estado final.
- A primeira versão 8b8ba1becc39b06a453998fcd3bd4b3ebab3573a passou 394/394 (CI 47452228796, job 145456662626); validar agora versão consolidada. Nenhuma resposta comercial autoriza cobranças reais.

### Validação final da prévia de escolha e regras

- Versão consolidada d58681186987676f15b2aaed6c2f8bf94b4f9272. CI 47452704575, job 145458285663: 394 testes aprovados, zero falhas, incluindo comparador/prévia, alternância de modelo, limpeza e ausência de rede/armazenamento.
- Pacote 47452704627, financeiro 47452705037, PostgreSQL 47452704600, contratos 47452704584 e central 47452704569: success.
- As três decisões do proprietário estão confirmadas e documentadas: seis meses do cadastro profissional; início imediato após confirmação da primeira mensalidade; cancelamento com uso até fim do período pago e posterior retorno aos 10%.
- Prévia concluída e salva no GitHub, sem publicar no Sites nem persistir escolha, alterar contas ou ativar cobrança. Suíte usa dados fictícios e não valida provedor/adesão real. Nenhuma migração ou mudança em produção.
- Próxima tarefa para tornar as regras implementáveis: definir seis meses de calendário versus dias e a origem confiável da data de cadastro profissional, antes de calcular elegibilidade. Também continuam pendentes ciclo/renovação, base da comissão, taxas, inadimplência e vínculo das regras aos serviços sem retroatividade. Não implementar essas decisões por suposição.

## 04/12/2026 — contagem dos seis meses e origem do cadastro profissional

- Último commit consultado bd410b2d295f4ecf9313608dbf4dd15c118da5a7. Única tarefa: tornar explícita a duração e investigar origem confiável da data, sem cobrança.
- Proprietário confirmou seis meses de calendário; se faltar o dia, usar último dia do mês de destino. Documentação comercial, pendências e prévia atualizadas. Fuso e instante exato continuam sem definição.
- Bootstrap versionado tem profissionais.criado_em timestamptz default now(), anulável. Migração 20261118232831 restringe escrita e não concede INSERT/UPDATE da data a authenticated; cadastro.js omite a coluna no upsert. Teste isolado da migração confirma data gerada no banco, rejeição de data forjada e preservação no upsert/edição.
- Novo janela-plano-profissional.js puro recebe datas civis explícitas e devolve janela simulada com cobrancaHabilitada=false; sem Date.now, timezone implícito, rede, banco ou vínculo ao usuário. Não importado pela UI, pacote ou provedor e não libera elegibilidade real.
- Três testes locais aprovados: bordas/calendário/bissextos, datas inválidas/referência anterior/limite de ano e proteção da data de cadastro com PGlite/migração existente. CI completa pendente.
- Regras documentam limites da evidência: não houve inspeção do banco hospedado, dados históricos ou privilégios atuais. Data nula, importada/alterada ou sem origem comprovada não pode liberar automaticamente o plano. Não inventar data histórica, executar migração ou ativar dinheiro para testar.
- Nenhuma produção, dado, usuário, plano real ou compartilhamento alterado. Pagamentos reais bloqueados; publicação ainda depende do mesmo Sites privado.

### Validação da contagem de calendário concluída

- Código a96cfad9ae9cd084b853718bbfa26bed8940c55f. CI 47453638193, job 145461472629: 397 testes aprovados, zero falhas. Inclui os três testes novos e regressões de interface/finanças/sessão existentes.
- Preparação 47453638197, financeiro 47453638030, contratos 47453638026, PostgreSQL 47453638384 e central 47453638227: success.
- Etapa concluída: regra de calendário confirmada, cálculo isolado e origem candidata documentada/testada sem alterar banco hospedado ou calcular elegibilidade de contas reais. Não houve publicação nem cobrança.
- Próxima decisão necessária para integrar elegibilidade: fuso e instante de liberação no dia de destino (mesmo horário do cadastro versus início/fim do dia). Em paralelo, conferir origem histórica e permissões atuais exclusivamente na homologação antes de usar criado_em. Não preencher nulos nem tocar produção. Ciclo de renovação/corte de cancelamento, base e taxas continuam pendentes.

## 04/12/2026 — horário de Brasília e conferência da data em homologação

- Retomada pelo último commit f11f3fdfa944e35780da6dbbebf87624e341f14d e progresso. Proprietário confirmou liberação da escolha às 00h do dia de destino, pelo horário de Brasília, após seis meses de calendário.
- Projeto asdszqtpydiowgerxwee confirmado TrampoFacil-Homologacao/ACTIVE_HEALTHY/PG17.12. Somente leituras em transações READ ONLY/ROLLBACK: criado_em timestamptz default now(), anulável; RLS ativa; anon/authenticated sem INSERT/UPDATE dessa coluna; consulta do titular sob RLS e restrição contra sessão anônima. Cinco funções de trigger inspecionadas, sem atribuição de criado_em.
- Consulta agregada: um perfil, zero datas nulas, infinitas ou futuras. Sem dados individuais, novos usuários, operações de escrita ou produção. Estado atual não prova origem histórica nem ausência de edição administrativa/importação; não conceder plano real com essa evidência isolada.
- Script reexecutável auditar-data-cadastro-profissional.sql validado em homologação e relatório CONFERENCIA-DATA-CADASTRO-PLANO-PROFISSIONAL.md registram escopo/limites.
- Nova exportação isolada simularJanelaInstantesPlanoProfissional converte timestamps estritos com fuso explícito em datas civis America/Sao_Paulo e aplica os seis meses. Sem UTC-3 fixo, relógio do navegador, banco, API ou cobrança. Não ligada à interface/conta; retorna cobrancaHabilitada=false. Prévia textual e regras sincronizadas.
- Seis testes locais aprovados, três novos: borda de meia-noite, equivalência UTC/offset, data de Brasília diferente de UTC, fim de mês/bissexto, rejeição de datas/horários inválidos e referência anterior. CI completa pendente.
- Produção, dados, segurança e bloqueio de pagamentos reais preservados. Nenhuma migração ou publicação no Sites.

### Validação final do horário e conferência de cadastro

- Código aa02c4de2187715e3cf9690ffd65f74f4a391965. CI 47454950363 / job 145465921370: 400 testes aprovados, zero falhas. Inclui seis testes locais do cálculo/data e três testes novos de instantes/virada em Brasília.
- Preparação 47454950392, financeiro 47454950371, contratos 47454950475, PostgreSQL 47454950342 e central 47454950483: success.
- Script de leitura agregado reexecutado com resultado consistente: um perfil, zero datas nulas/infinitas/futuras, RLS ativa, INSERT/UPDATE da data negados a anon/authenticated. Sem escrita ou migração remota. Não é comprovação histórica da data existente.
- Tarefa concluída: horário confirmado, simulação isolada testada e evidências da homologação registradas. Nada publicado, nenhuma adesão/conta real alterada e pagamentos reais seguem bloqueados.
- Próxima definição do plano: ciclo de renovação da mensalidade e corte do cancelamento, incluindo dia inexistente no mês e preservação de serviços anteriores. Depende de decisão comercial, sem presumir mensalidade a cada 30 dias ou no primeiro dia do mês. Históricos, base da comissão, taxas e inadimplência continuam pendentes.

## 04/12/2026 — ciclo de 30 dias e cancelamento sem antecedência mínima

- Retomada por 24302b7c0023cacec372daf7cd95285926147e68 e progresso. Proprietário respondeu nesta etapa: renovação a cada 30 dias completos desde a primeira mensalidade confirmada; cancelamento até o instante da renovação, sem antecedência mínima, conservando uso do período já pago.
- Documentação CICLO-RENOVACAO-PLANO-PROFISSIONAL.md diferencia seis meses de calendário de elegibilidade de 30 dias completos/720 horas da mensalidade e registra fronteiras/limites. Regras, planejamento, pendências e texto da prévia sincronizados.
- Módulo isolado acrescenta simularAgendaMensalidade30Dias (projeção com âncora inicial, sem confirmar pagamento/renovação) e simularCancelamentoMensalidade30Dias (período pago explicitamente informado, 30 dias exatos, conservação até fim e retorno aos 10% só na simulação). Recebimento exatamente no fim é incluído; após limite exige conferência, sem presumir período novo ou cobrança.
- Funções sem relógio do aparelho, conta, rede, banco/provedor e cobrancaHabilitada=false. Não importadas pela UI nem ligadas à API, sem configuração de recorrência. No futuro, evidência do período pago e recebimento do cancelamento devem vir do servidor; corrida com provedor exige transação/conciliação, não resolvida pelo módulo puro.
- Cinco testes novos; 11 testes locais aprovados incluindo cálculos/datas anteriores. Cobrem meses curtos/bissexto, fronteiras de milissegundos, offsets, vários intervalos, horário inválido, ciclo incompatível e cancelamento antes/exatamente/depois do limite. CI completa pendente.
- Nenhum serviço, contrato, comissão, repasse, usuário ou plano real alterado. Nenhuma migração, chamada ao provedor, cobrança, publicação ou alteração de produção. Dados e pagamentos reais preservados/bloqueados.

### Validação do ciclo e cancelamento concluída

- Código 951bbae79122cd780794fbcea970114c1b204ba8. CI 47455940484 / job 145469298521: 405 testes aprovados, zero falhas, incluindo os cinco novos testes do ciclo/cancelamento e regressões existentes.
- Preparação 47455940544, financeiro 47455940577, contratos 47455940531, PostgreSQL 47455940444 e central 47455940505: success.
- Decisões de 30 dias completos e cancelamento até o instante da renovação confirmadas/documentadas; funções permanecem simulações isoladas. Nenhuma assinatura, plano, cobrança ou período pago real foi criado/alterado. Sem migração remota, publicação ou alteração de produção.
- Próxima definição comercial pendente: base da comissão de 10% e tratamento de materiais/descontos/estornos, além de quando cada serviço recebe a regra do plano sem retroatividade. Não aplicar percentuais presumidos a transações reais. Inadimplência, conciliação/concorrência com provedor e origem histórica continuam pendentes para futura integração financeira.

## Base da comissão — resposta parcial registrada

- Retomada pelo último commit de4503c8c9c77c6c53edc4a680bfc2db5eb38f0f. Proprietário confirmou: somente mão de obra; materiais excluídos da base dos 10%.
- Regras e pendências sincronizadas. Permanecem aguardando decisão: efeito de descontos/devoluções e momento de fixação do modelo por serviço (aceite versus conclusão). Perguntas reenviadas com a base de mão de obra já confirmada.
- Alteração somente documental, conferida por leitura das substituições; sem código financeiro, nova simulação, banco, produção, dados ou cobrança. A última suíte de código continua 405/405, sem nova execução por esta mudança textual.
- Próxima ação depende das duas respostas pendentes para preparar cálculo isolado sem presumir remuneração ou retroatividade.

## 04/12/2026 — comissão da mão de obra original apesar de desconto

- Último commit 2819a04dd70a6a6d9094d5afc05cb90aabdada95 e progresso consultados. Proprietário respondeu “20” no exemplo R$ 200 de mão de obra com desconto R$ 20: manter 10% sobre mão de obra original. Materiais já estavam excluídos. Devolução e fixação de plano não foram inferidas de pedidos para continuar.
- Novo comissao-mao-obra-original.js puro: valores separados/inteiros explícitos, base original sem materiais/desconto, nenhum valor quando há estorno ou decisão de arredondamento necessária. Estorno positivo recusa cálculo; fração de centavo retorna comissaoCentavos=null e sinalização de pendência. Não calcula repasse ou tributo nem decide plano.
- Quatro testes locais aprovados: exemplo aprovado, independência de materiais/desconto, precisão/fração de centavo, bloqueio de estorno e entradas inválidas/estrutura fechada. Módulo não conectado à UI, ao pacote público, banco/API/provedor. Comparador agregado existente preservado.
- Documentação de regras, pendências e planejamento sincronizada; CI completa pendente. Sem migração, dado alterado, cobrança, publicação ou mudança de produção. Pagamentos reais continuam bloqueados.

### Validação da comissão original concluída

- Código d95b46b7349bbb3e48e62c779f619b2ba083bfb7. CI 47458185985 / job 145476842411: 409 testes aprovados, zero falhas, incluindo os quatro novos de comissão/base/limites e regressões existentes.
- Preparação 47458185992, financeiro 47458186065, PostgreSQL 47458186098, contratos 47458185994 e central 47458186042: success.
- Etapa encerrada com a parte confirmada implementada apenas como cálculo isolado: mão de obra original, sem materiais e sem redução por desconto. Nada conectado à cobrança ou aos pedidos reais; nenhuma migração, publicação ou alteração de dados/produção.
- Próximas decisões necessárias: devolução parcial/total deve reduzir comissão? Quando fixar modelo por serviço, no aceite ou conclusão? Também falta arredondamento por serviço. O módulo recusa devolução e não fornece valor monetário inteiro quando depender de arredondamento; não escolher respostas por “continua”.

## Cancelamento com devolução integral — decisão registrada

- Proprietário confirmou “Sim” após pergunta sobre cliente receber R$ 200 de volta e profissional receber de volta os R$ 20 de comissão. Registrado: cancelamento com devolução integral confirmada zera comissão e exige restituição ao profissional se já paga.
- Regras e documento da comissão atualizados; sem autorização de reembolso automático ou pagamento real. Devolução parcial, custos de processamento e momento de fixação do plano não foram definidos.
- Mudança documental apenas; nenhum código, conta, dado, banco ou produção alterado. Última suíte de código mantém 409/409, sem nova execução por registro textual.
- Próxima tarefa: preparar/testar no módulo isolado a exceção de devolução integral com confirmação explícita, sem inferir total do cliente apenas da parcela de mão de obra. Não executar estornos reais.

## 05/12/2026 — exceção isolada para devolução integral confirmada

- Último commit b4db6075bd93285ecdf3bc3749c49e442ac0fab0 e progresso consultados; única próxima tarefa registrada: preparar/testar comissão zerada em cancelamento com devolução integral, sem inferir total do cliente só da mão de obra.
- Nova exportação simularComissaoDevolucaoIntegral no módulo isolado. Exige valores explícitos/centavos inteiros e confirmações booleanas; cenário fechado com total pago positivo igual a mão de obra menos desconto mais materiais, e total devolvido igual ao pago. Não modela parcelas, taxas extras ou desconto em materiais.
- Resultado comissão zero, sem cobrança/estorno. Comissão já paga exige restituição e conferência do valor original; valor monetário de restituição não é inventado. Flag ou formato válido não comprova origem dos dados; futura integração precisa de autorização/evidência do servidor/provedor.
- Cinco testes novos; nove testes locais aprovados. Cobrem materiais, devolução parcial/excedente, descontos, fração, confirmações ausentes, centavos inválidos, limites e preservação da recusa no cálculo anterior. CI completa pendente.
- Documentação DEVOLUCAO-INTEGRAL-COMISSAO.md criada e regras sincronizadas. Não conectado à UI, conta, API ou provedor; nenhuma migração, produção, dado, contrato, plano ou compartilhamento alterado. Pagamentos reais seguem bloqueados. Não houve publicação.

### Validação da exceção integral concluída

- Código 001e1c8b960c93e948735d486c6e45e0de95cb1c. CI 47514661823 / job 145657429950: 414 testes aprovados, zero falhas, incluindo os cinco novos e regressões existentes.
- Preparação 47514661774, financeiro 47514661817, contratos 47514661778, PostgreSQL 47514661790 e central 47514661813: success.
- Próxima tarefa registrada foi executada somente como simulação isolada: cancelamento/devolução integral confirmados e coerentes zeram comissão e sinalizam restituição já paga, sem valor presumido ou estorno. Sem migração, mudança de produção, dados, usuário ou publicação. Pagamentos reais permanecem bloqueados.
- Próximas decisões ainda necessárias: devolução parcial, arredondamento por serviço e momento em que o serviço fixa o modelo (aceite ou conclusão). Não decidir por “continua”, não aplicar a pedidos existentes nem conectar à cobrança real enquanto pendentes.
