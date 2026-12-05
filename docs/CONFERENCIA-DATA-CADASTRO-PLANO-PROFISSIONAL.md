# Conferência da data profissional e horário do plano

Data: 04/12/2026, horário de Brasília. Ambiente consultado: TrampoFacil-Homologacao, asdszqtpydiowgerxwee, ACTIVE_HEALTHY, PostgreSQL 17.12. Produção não consultada nem alterada.

## Decisão comercial confirmada

Após seis meses de calendário do cadastro profissional, com ajuste de último dia quando necessário, a escolha do plano fica disponível às 00h do dia de destino, pelo horário de Brasília (America/Sao_Paulo). Não esperar o horário original do cadastro. Disponibilidade para escolher não é adesão automática, assinatura paga ou autorização de cobrança.

## Conferência remota somente de leitura

| Verificação | Resultado observado |
| --- | --- |
| profissionais.criado_em | timestamp with time zone, default now(), anulável |
| RLS na tabela | Ativa |
| anon pode inserir/alterar criado_em | Não / não |
| authenticated pode inserir/alterar criado_em | Não / não |
| SELECT de authenticated | Permitido sob RLS de titularidade |
| Políticas | SELECT/INSERT/UPDATE do titular + restritiva contra sessão anônima |
| Dados agregados | 1 perfil; 0 sem data; 0 datas infinitas; 0 datas futuras |
| Triggers atuais | Cinco funções consultadas; nenhuma atribui criado_em |

As consultas foram feitas em transações READ ONLY encerradas com ROLLBACK, sem escrita, novos usuários, privilégios, DDL, testes invasivos ou dados pessoais individuais. Script reproduzível: supabase/homologacao/auditar-data-cadastro-profissional.sql. Os corpos dos triggers foram inspecionados por consulta de catálogo, sem ler arquivos do servidor.

Esses resultados comprovam estado atual e restrições aos papéis comuns naquele instante. Não comprovam que a data do perfil existente nunca foi importada/alterada por operação privilegiada. A coluna continua anulável e pode haver acessos administrativos fora dessa conferência. Não declarar origem histórica autenticada nem conceder plano real com base só nessa leitura. Não houve retropreenchimento de data.

## Cálculo preparado e limites

A nova exportação simularJanelaInstantesPlanoProfissional, no módulo isolado janela-plano-profissional.js, exige instantes ISO com segundos e fuso explícito. Valida calendário/horário antes de Date.parse, converte cadastro e referência em datas civis de America/Sao_Paulo com Intl e reutiliza o cálculo dos seis meses. A data de cadastro é a de Brasília, que pode ser diferente da data UTC. A comparação é pelo dia civil; no dia de destino indica prazo atingido a partir da meia-noite. Não fixa o deslocamento UTC em -03:00: usa a base de fuso do runtime.

Testes cobrem um milissegundo antes e o instante da meia-noite, equivalência entre UTC e offset, cadastro próximo à virada do dia UTC, fim de mês/bissexto, horário sem fuso, datas impossíveis e referência anterior. Sem relógio do aparelho, conta, rede, armazenamento ou banco no módulo. Retorna cobrancaHabilitada=false e campo explicitamente de simulação. O formato válido não autentica a origem do instante.

A função não está ligada à interface, API ou provedor e não é uma guarda de autorização. Uma futura integração deverá usar data comprovada, relógio do servidor, runtime com timezone atualizado, falhar de forma fechada para datas sem evidência e preservar contratos anteriores. Verificar a política de históricos/exclusão/retorno antes dessa integração. Sem cobrança ou liberação real nesta etapa.
