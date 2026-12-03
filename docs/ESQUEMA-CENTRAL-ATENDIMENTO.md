# Central de atendimento — esquema candidato

Não aplicado. Homologação exclusivamente. Nenhuma mudança na produção.

## Chamados
Identificador UUID, categoria, urgência, cidade, bairro, estado, criado_em, atualizado_em, responsável administrativo e primeira_resposta_em. Horários gerados pelo servidor. Sem telefone, endereço completo ou conteúdo livre nesta primeira etapa.

## Segurança
- Tabela em esquema privado, RLS habilitada, sem grants para anon ou authenticated por padrão.
- Operações futuras por interface autenticada com autorização administrativa verificada no servidor; não confiar em metadados editáveis pelo usuário.
- Nenhuma inserção anônima, nenhuma exclusão pelo painel.
- Histórico separado e imutável para operadores; transições atômicas e controle de concorrência.
- Não vincular conclusão do chamado a pagamento, repasse ou aceite contratual.
- Confirmar identidade administrativa existente antes de conceder acesso.

## Critérios de aceite
Testar negação de acesso anônimo e de cliente/profissional comum, transições inválidas, concorrência, ausência de exclusão e isolamento de tabelas existentes. Aplicar somente após aprovação dos testes isolados.
