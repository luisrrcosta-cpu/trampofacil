# Roteiro de aceite do piloto regional — TrampoFácil

**Objetivo:** decidir se a equipe consegue receber, contratar e concluir um serviço fictício em São João da Boa Vista. Este roteiro não autoriza divulgação, cobrança, contato com clientes ou publicação. Complementa o [checklist técnico da central](PILOTO-CENTRAL-CHECKLIST.md), sem depender da atualização da central para validar a contratação local.

## 1. Ensaio que pode rodar agora, sem acessar a prévia hospedada

Use uma cópia do repositório com as dependências de desenvolvimento e Chromium. O banco do ensaio é descartável. Confirme que a URL do navegador é local, não o endereço de produção nem a prévia hospedada.

```sh
TRAMPOFACIL_CHROMIUM=/caminho/para/chromium node --test tests/contratacao-ponta-a-ponta.test.js
```

Use o resultado do ensaio para marcar os casos C1–C3. A rotina usa sessões fictícias e uma cidade de teste (São Paulo); não mede a oferta real em São João da Boa Vista. Não marca C4, não testa WhatsApp e não comprova login hospedado. Os casos abaixo são critérios de aceite, não resultados de uma nova execução.

| Caso | Pedido fictício | Resultado que vale como aprovado | Onde conferir |
| --- | --- | --- | --- |
| C1 · Contratar | Cliente busca um profissional da cidade, cria pedido, conversa e aceita o orçamento | Orçamento aceito aparece para os dois participantes; o histórico mantém a ordem das etapas | Ensaio local |
| C2 · Concluir | Profissional registra início e entrega; cliente confirma a conclusão | Pedido concluído e histórico visível às duas partes; nenhum valor cobrado | Ensaio local |
| C3 · Separar contas | Terceira conta abre a lista de pedidos em sessão separada | A lista fica vazia; não oferece caminho para abrir mensagens ou histórico daquele pedido | Ensaio local |
| C4 · Entrar na prévia | Participantes autorizados entram com suas próprias contas de teste | Cada pessoa entra pelo login normal e vê apenas sua sessão; não guardar códigos ou tokens na evidência | Prévia privada, com autorização |
| C5 · Operar a central | Operador cadastra um chamado urgente fictício, acompanha, encerra e busca pelo mesmo protocolo | Um só registro, estados coerentes, consulta pelo protocolo após encerrar e controles indisponíveis para conta sem papel de operador | Prévia privada após a atualização, com autorização |
| C6 · Operar sem oferta | Ensaio de mesa: central recebe um pedido urgente, mas não encontra profissional disponível | Atendimento não promete chegada nem urgência atendida; resultado anotado como “sem oferta” na ficha fictícia | Ensaio de mesa, sem WhatsApp |
| C7 · Triar uma empresa | Ensaio de mesa: imobiliária fictícia pede manutenção recorrente | Separar pedido avulso de interesse recorrente; anotar escopo e próxima etapa sem prometer prazo, preço ou contrato | Ensaio de mesa, sem contato externo |

## 2. Ficha de evidência

Preencha uma linha por caso. Em homologação, use identificação de teste, nunca nome, telefone ou endereço reais. Ao salvar captura, oculte e-mails, identificadores de sessão e dados que não sejam necessários. Marque “Bloqueado” se não houver ambiente ou acesso; não conte como aprovação.

| Data/hora (Brasília) | Caso | Ambiente e versão/commit | Status (aprovado, falhou, bloqueado) | Evidência sem dados pessoais | Ação seguinte |
| --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — |

**Parar o ensaio e corrigir antes de continuar** se outra conta visualizar um pedido alheio, se o estado do pedido divergir entre as partes ou se qualquer tentativa acionar cobrança, repasse ou mensagem real. Não apagar dados nem alterar produção para limpar um teste. A decisão de iniciar um piloto com pessoas reais fica separada deste roteiro.

**Situação de partida (05/12/2026):** o ensaio local da contratação já foi registrado no commit `80d9fee`. A prévia privada permanecia na versão 62 na última conferência. As funções da central já estavam instaladas no banco de testes (migração `20261205105636`): não reaplicar. A atualização do painel e o teste hospedado com operador seguem pendentes. Pagamentos reais permanecem bloqueados.
