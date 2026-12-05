# Central do TrampoFácil: checklist do piloto privado

## Validado sem acessar o ambiente hospedado

O ensaio abre o painel real no Chromium e usa um PostgreSQL descartável, com
sessão e operador fictícios. Ele registra um chamado urgente, perde a primeira
resposta, repete o envio na mesma tela, recupera um único protocolo, registra
quatro mudanças de situação e consulta aquele mesmo protocolo após a conclusão.
Também verifica que uma conta sem autorização não recebe os controles e que o
pacote versionado não liga as funções experimentais.

Para repetir, com dependências instaladas:

```sh
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/painel-central-cadastro.test.js
```

## Ordem para uma futura homologação privada

1. Confirmar a revisão dos três candidatos e o projeto de testes
   `asdszqtpydiowgerxwee`. Conferir a base privada e a RPC autenticada já
   implantadas. Não reaplicar a migração anterior nem sincronizar histórico
   automaticamente.
2. Após autorização para o ambiente hospedado, preparar os candidatos de
   [registro sem duplicação](CADASTRO-MANUAL-CENTRAL-HOMOLOGACAO.md) e de
   [acompanhamento e protocolo](ACOMPANHAMENTO-CENTRAL-HOMOLOGACAO.md) como
   migrações revisadas de homologação. Validar primeiro as autorizações
   restritas das RPCs e a ausência de acesso direto às tabelas privadas.
3. Confirmar explicitamente a identidade da conta de operador de homologação.
   Não usar endereço conhecido de outra integração, sessão administrativa
   improvisada ou permissões compartilhadas.
4. Conferir o pacote da prévia privada e o acesso do proprietário antes de
   ativar as opções somente naquela prévia. O código versionado continua com
   as opções desligadas. Não tornar a prévia pública.
5. No navegador, entrar pelo login normal com conta de testes, operar um
   chamado fictício e conferir o protocolo nos encerrados. Verificar que uma
   conta sem função não tem acesso e que nenhum WhatsApp, pagamento ou repasse
   foi gerado. Usar a evidência local de resposta perdida; não provocar
   duplicação hospedada para repetir essa parte.
6. Se houver falha, manter ou voltar as opções da prévia para desligado,
   preservar chamados e histórico e anotar a causa; não reverter apagando dados.

Este checklist não autoriza publicar, conceder acesso ou mudar o banco.
Este ensaio não comprova login real, envio de WhatsApp nem operação em produção.
