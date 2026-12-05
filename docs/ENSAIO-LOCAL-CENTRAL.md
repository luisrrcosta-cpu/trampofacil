# Ensaio local da central para o piloto

Este ensaio cobre a triagem sem cadastro e a operação da fila em um banco descartável.
Não envia WhatsApp, não gera cobrança e não usa dados de clientes ou contas reais.

## Como repetir

1. Com as dependências instaladas, execute `node scripts/previa-local.mjs`.
2. Abra [a triagem local](http://127.0.0.1:8000/triagem-central.html).
   Selecione Encanador, marque Urgente e use Centro como bairro fictício.
3. Clique em **Conferir triagem**. Deve mostrar o resumo e manter o WhatsApp indisponível.
   A triagem sozinha não grava um chamado nem confirma atendimento.
4. Para executar a jornada automatizada, rode
   `TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/central-piloto-local.test.js`.

## O que o teste verifica

- Triagem no Chromium em largura de celular, sem login, tráfego externo ou escrita HTTP.
- O operador fictício registra o chamado na função do banco local usando os dados conferidos.
- A fila mostra o urgente antes de um chamado programado, e uma conta sem permissão não consegue consultar.
- O mesmo chamado sai de novo para aguardando profissional, profissional localizado,
  em atendimento e concluído, com histórico das quatro transições.
- A fila de entrada deixa de listar o chamado após a fase de busca. O histórico continua no banco;
  isso não comprova que o painel atual mostre todos os estados.

## O que falta para o piloto real

O painel da prévia privada consulta a fila; ainda não representa criação manual nem atualização
de chamados pela interface. O teste registra e atualiza via funções locais, sem simular que
o encaminhamento automático, a seleção de um profissional específico ou as notificações existam.
Antes de liberar a escrita, definir como confirmar uma gravação incerta sem duplicar chamados.
A operação hospedada também depende de uma conta de homologação de operador explicitamente confirmada.
Este ensaio não provisiona contas, não altera permissões e não publica nada.
