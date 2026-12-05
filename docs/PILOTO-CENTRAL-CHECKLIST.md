# Central do TrampoFácil: checklist do piloto privado

## Onde paramos em 05/12/2026

- Banco de testes `asdszqtpydiowgerxwee`: migração `central_piloto_homologacao`, versão `20261205105636`, já aplicada. As funções de cadastro sem duplicação, acompanhamento e consulta por protocolo foram verificadas. A conta de operador indicada pelo proprietário está ativa. **Não reaplique a migração** e não sincronize o histórico automaticamente.
- A prévia existente permanece na versão **62** na última conferência. O endereço é o mesmo. O acesso de edição está bloqueado; a nova interface ainda não foi publicada. Abrir o link da prévia não equivale a abrir o editor.
- A fonte do piloto está na branch separada `dot/previa-local-sem-banco`. O commit `116895b9` contém o piloto original autorizado para a prévia privada. O commit `616e7bc2` reúne ajustes posteriores de triagem e protocolo, testados localmente. Não inclua esses ajustes na publicação em andamento sem confirmar o escopo do pacote.
- Não houve mudança na produção, nos pagamentos reais ou no compartilhamento do Site.

## Testes que podem rodar antes de obter acesso ao editor

Veja também o [registro da auditoria de contratação, pagamentos e pacote](AUDITORIA-PILOTO-2026-12-05.md). A publicação continua pendente.

```sh
npm run test:central:local
```

Esse comando roda os testes da triagem, encaminhamento, cópia e abertura de protocolo e atualização de situação, mais as verificações do relatório offline. Não exige Chromium nem banco remoto. Na última execução, passaram 25 testes da central e 12 verificações do relatório. O arquivo de configuração versionado mantém as duas funções da central desligadas por padrão.

O ensaio histórico do piloto original, no commit `116895b9`, usou o Chromium e um PostgreSQL descartável: registrou um chamado fictício, simulou a perda da primeira resposta, repetiu sem duplicar, percorreu os estados e reencontrou o protocolo depois de encerrar. Para executar o ensaio no código escolhido, em ambiente com as dependências instaladas:

```sh
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/painel-central-cadastro.test.js
```

Para gerar um pacote local, passe uma pasta nova ou vazia a `node scripts/preparar-interface.mjs <pasta>`. Não reutilize uma saída anterior: o empacotador recusa sobras sem apagá-las. A lista de arquivos é verificada por `node --test tests/pacote-interface.test.js`. O simulador offline de pagamento misto, os testes e as migrações não entram no pacote. O simulador público de estimativas de cartão já existente é parte da interface e foi preservado.

A execução mais recente dos testes locais não substitui o ensaio de navegador no pacote final nem o login real na prévia.

## Assim que o editor liberar

Após a publicação, use o [roteiro de aceite do operador no celular](ENSAIO-OPERADOR-PREVIA-PRIVADA.md) para registrar o que passou e o que ficou pendente.

1. Confirme que o editor abriu o projeto **existente**, com o mesmo endereço e público privado. Anote a versão que está no ar e use o código-fonte atual do Site como base. Se o editor ou a privacidade não puderem ser confirmados, não publique.
2. A partir da fonte atual do Site, integre só os arquivos da central e os trechos de interface incluídos no pacote autorizado. Não substitua todo o Site por uma cópia da branch. Confira diferenças, rode os testes locais e o ensaio de navegador, e preserve alterações independentes já presentes.
3. No pacote da prévia privada, confirme que a origem e o banco continuam sendo os de homologação, que o login normal permanece habilitado e que nenhum pagamento real foi habilitado. Ative `centralCadastroIdempotente` e `centralAcompanhamento` **somente** na configuração dessa prévia; não ligue as opções na configuração versionada.
4. Depois de publicar, confirme o estado da publicação, a nova versão, o mesmo endereço e o acesso privado. Com a conta de teste autorizada, entre pelo login normal e confirme que os controles da central aparecem. Cadastre um chamado fictício, confira o protocolo, percorra as situações previstas e encontre o mesmo chamado nos encerrados. Se houver uma conta de teste sem a função disponível, verifique também que ela não recebe os controles. Registre separadamente o que não pôde ser testado. Não envie WhatsApp nem inicie cobrança ou repasse.
5. Se o painel falhar, desligue as opções apenas na prévia ou restaure a versão privada anterior se isso não sobrescrever mudanças posteriores. Preserve chamados e histórico. Não apague dados nem reverta a migração para corrigir a interface.

Este checklist registra o trabalho e os limites do piloto; não autoriza nova publicação, mudança de público ou acesso a dados de terceiros.
