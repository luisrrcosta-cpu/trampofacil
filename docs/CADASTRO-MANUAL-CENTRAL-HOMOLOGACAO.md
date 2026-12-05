# Cadastro manual da central: candidato de homologação

O painel tem um formulário para registrar categoria, prioridade e bairro. O
formulário só aparece com configuração experimental explícita, na origem
privada de homologação e após consulta autorizada da fila. A configuração
versionada não habilita o formulário. A autorização de gravação é sempre do banco.

- Dois cliques durante o envio resultam em uma chamada.
- Se o banco salvar mas a resposta não chegar, repetir na mesma tela reaproveita
  a chave e recupera o mesmo protocolo. Não há repetição automática.
- A chave é exclusiva por operador. Trocar dados com a mesma chave não modifica
  o primeiro chamado. A gravação e o vínculo da chave são atômicos.
- Não há persistência no navegador. Ao fechar a tela ou trocar de sessão com
  resultado incerto, confira a fila antes de registrar de novo. A proteção
  deduplica a mesma tentativa, não chamados parecidos com chaves diferentes.
- O painel pode atualizar a visualização da fila. Alterar o estado do chamado
  pela interface e recuperar tentativas após recarregar continuam fora da entrega.

O candidato SQL em `supabase/homologacao/central-cadastro-idempotente-candidato.sql`
é adicional e não reaplica a migração anterior. Antes de habilitar: conferir
privilégios e retenção da tabela privada no destino, revisar o pacote e
confirmar explicitamente a conta de homologação do operador. A impressão
SHA-256 não contém o texto do bairro na tabela de vínculos, mas não constitui
anonimização. Não aplicar o candidato em produção.

Validação com sessão fictícia e PGlite descartável:

```sh
node --test tests/central-cadastro-idempotente.test.js
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/painel-central-cadastro.test.js
```

O teste de navegador simula a perda da resposta após gravar, reenvia pelo
painel e verifica que o banco continua com um único chamado.

A concorrência foi validada em PostgreSQL 17.12 descartável, com duas conexões
autenticadas independentes. A mesma chave e os mesmos dados retornaram um único
chamado; dados diferentes sob a mesma chave foram recusados. O cenário é
reproduzível com `scripts/testar-concorrencia-central-pg.mjs`, que exige um
banco vazio de nome `trampofacil_central_test` em loopback.
