# API de contratos eletrônicos — homologação

Especificação OpenAPI 3.1: `docs/API-CONTRATOS-ELETRONICOS.openapi.json`. As chaves UUID idempotentes são identificadores de repetição, não assinaturas ou credenciais; o servidor sempre valida token e participação.

Esta API está instalada no projeto Supabase `TrampoFacil-Homologacao` e é formada por RPCs do Supabase/PostgREST. Ela usa o token de acesso Supabase do participante no cabeçalho `Authorization: Bearer <access_token>` e a chave publicável já usada pelo aplicativo em `apikey`. Não aceita chamadas anônimas nem `service_role`. A migração `20261202000911` criou as estruturas e funções sem sementes: a minuta e os dados de ensaio continuam vazios. Para criar uma versão é necessário registrar primeiro uma minuta confiável no catálogo privado.

Os RPCs expostos são wrappers `SECURITY INVOKER`; as rotinas privilegiadas ficam no schema privado, verificam os claims e a participação no pedido, e só podem ser executadas por `authenticated`. O schema privado não deve ser adicionado à lista de schemas expostos pelo Data API.

Todas as chamadas abaixo usam `POST /rest/v1/rpc/<nome>` com `Content-Type: application/json`. Para criar rascunho, o cliente deriva UUIDv8 determinístico via SHA-256 da conta autenticada e do snapshot canônico; repetir o mesmo rascunho, inclusive após recarga, reutiliza a chave sem gravar contrato ou chave no navegador. Outra conta ou qualquer conteúdo distinto produz chave diferente. Para aceitar, o cliente deriva UUIDv8 determinístico via SHA-256 da conta autenticada, da versão, do hash confirmado e da declaração expressa. Repetir o mesmo aceite, inclusive após recarga, reutiliza a chave sem persistir dados do contrato no navegador; outra conta, versão ou hash produz chave diferente.

## Consultar minutas habilitadas

`POST /rest/v1/rpc/listar_minutas_contrato_rascunho`

```json
{"p_solicitacao_id":"<uuid do pedido>"}
```

Só as partes autenticadas podem consultar o catálogo, e apenas enquanto o pedido estiver em proposta ou aceito com orçamento válido. A resposta contém versão, texto integral imutável e hash SHA-256 de cada minuta confiável. Catálogo vazio resulta em `{"minutas":[]}`; não há texto padrão ou minuta inserida automaticamente.

## Criar uma versão

`POST /rest/v1/rpc/criar_contrato_rascunho`

```json
{
  "p_operacao_id": "<uuid único da operação; manter igual nos retries>",
  "p_snapshot": {
    "formato": "trampofacil.contrato-rascunho.v1",
    "solicitacao_id": "<uuid>",
    "cliente_usuario_id": "<uuid>",
    "profissional_usuario_id": "<uuid>",
    "versao_minuta": "ensaio-v1",
    "escopo": "Descrição do serviço com pelo menos 10 caracteres.",
    "materiais_descricao": "Descrição dos materiais.",
    "mao_obra_centavos": 10000,
    "materiais_centavos": 0,
    "total_centavos": 10000,
    "inicio_previsto": "2026-12-01",
    "fim_previsto": "2026-12-03",
    "condicoes": "Condições da proposta com pelo menos 10 caracteres."
  }
}
```

O autor e horário, a revisão anterior, o hash e o vínculo/hash da minuta são derivados pelo banco. A minuta precisa existir no catálogo privado. Repetir a mesma chave e conteúdo devolve a versão original (`repetido: true`); reutilizar a chave com outro conteúdo retorna erro. O pedido precisa pertencer ao usuário e manter orçamento compatível.

## Consultar versões e aceites

`POST /rest/v1/rpc/consultar_contratos_rascunho`

```json
{
  "p_solicitacao_id": "<uuid do pedido>",
  "p_versao_id": null,
  "p_limite": 50,
  "p_antes_revisao": null
}
```

`p_versao_id: null` retorna até 50 revisões, da mais recente para a mais antiga. Para continuar, envie a menor revisão recebida em `p_antes_revisao`; a resposta informa `tem_mais`. `p_limite` aceita de 1 a 50. Informar um UUID em `p_versao_id` retorna só aquela versão. A resposta inclui snapshot, hash da versão, texto e hash da minuta imutável vinculada, ID do autor autenticado, data/hora de registro pelo servidor e aceites daquela versão. A interface valida ordem estritamente decrescente, números de revisão únicos, predecessores e páginas posteriores abaixo do cursor; a última página precisa terminar na revisão inicial. Respostas fora de ordem ou com encadeamento inválido são descartadas sem concatenar versões. Também valida que o autor seja uma das partes do pedido e valida os timestamps em formato estrito de data/hora com fuso, rejeitando datas civis impossíveis e aceites anteriores à criação da versão. Compara os instantes em UTC, aceitando offsets equivalentes. Mostra o papel e o ID, sem tratá-los como nome ou identidade civil. Só cliente ou profissional do pedido podem consultar.

## Aceitar uma versão

`POST /rest/v1/rpc/aceitar_contrato_rascunho`

```json
{
  "p_operacao_id": "<uuid único da operação; manter igual nos retries>",
  "p_versao_id": "<uuid retornado na consulta>",
  "p_hash_exibido": "<hash_sha256 recebido na consulta>",
  "p_declaracao_confirmada": true
}
```

O banco deriva usuário, papel, sessão e data, exige sessão Supabase válida, participação no pedido e o hash exato da versão ainda vigente. Uma revisão nova não transfere aceites anteriores. Retry idêntico retorna o mesmo aceite; alteração do conteúdo com a mesma chave é rejeitada.

## Limites desta etapa

O aceite registra uma confirmação autenticada e imutável do hash exibido. A interface permite preparar uma versão somente depois de carregar e verificar uma minuta do catálogo; a ausência de minuta impede o envio. A revisão e o aceite são ações separadas. A cópia de impressão/PDF serve para consulta e não valida assinatura avançada, vigência ou validade jurídica. Não foi aprovada nem carregada minuta jurídica nesta etapa. Nenhuma cobrança, repasse, pagamento real, alteração de pedido ou instalação em produção é feita por essas RPCs.
