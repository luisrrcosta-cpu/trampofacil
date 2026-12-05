# Acompanhamento de chamados: candidato de homologação

A fila de entrada continua como antes: novos e aguardando profissional, urgentes primeiro.
O painel experimental acrescenta uma área separada, com grupos **Em aberto** e **Encerrados**.
Um chamado continua visível depois que o profissional é localizado, até o encerramento.

- As ações usam as transições já permitidas pelo servidor, com o estado anterior esperado.
- Uma mudança não confirmada provoca apenas nova leitura, nunca reenvio automático.
  Confira Encerrados se o chamado já não estiver em aberto.
- O painel não designa um profissional específico, não confirma contratação, não envia
  mensagens nem movimenta valores.
- O banco confere a sessão vigente e o operador ativo tanto na leitura quanto na mudança.
  A lista retorna somente os dados operacionais já usados na fila. Não há armazenamento
  de chamados no navegador; troca de sessão limpa a tela.
- A função de leitura candidata está em
  `supabase/homologacao/central-acompanhamento-candidato.sql`.
  O painel só a usa na origem privada de homologação com `centralAcompanhamento: true`
  e após consulta autorizada da fila. A configuração versionada não liga essa opção.

Teste reproduzível em navegador com banco descartável:

```sh
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/painel-central-acompanhamento.test.js
```

O teste cobre uma alteração desatualizada, a conclusão com perda de resposta após gravação
e recuperação da situação pela consulta, sem repetir a escrita. Antes de ativar na prévia,
revisar a implantação da leitura candidata e confirmar a conta de operador de homologação.
Nada foi aplicado a um banco remoto nem publicado.

## Consulta por protocolo

O operador pode colar o protocolo completo para consultar exatamente um chamado,
independentemente de ele estar aberto ou encerrado. O resultado é apenas
informativo e não muda a situação nem a seleção da fila. A busca aceita o
identificador exato, distingue resultado vazio de indisponibilidade e limpa o
campo e os dados exibidos ao retirar a autorização ou trocar de conta. Nada é
gravado no navegador.

A função somente de leitura em
`supabase/homologacao/central-protocolo-candidato.sql` usa a mesma autorização
da fila e retorna os mesmos campos operacionais; é candidata independente e
não foi aplicada. A busca permanece condicionada à configuração experimental
de acompanhamento da central.
