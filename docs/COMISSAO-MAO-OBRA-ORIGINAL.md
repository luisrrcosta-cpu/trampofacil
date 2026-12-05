# Comissão sobre mão de obra original — preparação isolada

Atualização: 04/12/2026, horário de Brasília. Sem cobrança ativa, mudança de plano ou recálculo de serviços existentes.

## Decisões expressas

- Somente mão de obra compõe a base dos 10%; materiais ficam fora.
- Perguntado sobre mão de obra de R$ 200 e desconto de R$ 20, o proprietário respondeu “20”: comissão permanece R$ 20, sobre a mão de obra original antes do desconto.
- A resposta não foi interpretada como aprovação de manter comissão em devoluções. Tratamento de devolução e momento de fixar o plano por serviço (aceite/conclusão) continuam pendentes.

## Módulo isolado

comissao-mao-obra-original.js exporta simularComissaoMaoObraOriginal com quatro valores inteiros em centavos explícitos: maoObraCentavos, materiaisCentavos, descontoMaoObraCentavos e estornoMaoObraCentavos. Não aceita campos extras, valores fracionários/negativos ou desconto maior que a mão de obra.

A base é sempre maoObraCentavos. Materiais e desconto são informativos nesta simulação e não somados/subtraídos da base. A função não apura taxa de pagamento, imposto, repasse líquido ou saldo. Só pode representar um cenário que já tenha valores separados e coerentes; não deduz mão de obra do total de pedido antigo.

Estorno diferente de zero é recusado enquanto a regra de devolução estiver pendente. Nenhuma comissão é calculada silenciosamente nesses casos. Não equivale a negar direitos, impedir reembolso ou determinar cobrança em devolução real.

10% em centavos é base/10. Se o resultado não tem centavos inteiros, comissaoCentavos é null e arredondamentoPendente=true, com fração de centavo explícita. Não inventar arredondamento por serviço. Quando exato, retorna comissão inteira. Usa BigInt para preservar a precisão; os valores de entrada são safe integers.

O retorno é congelado, com simulacao=true e cobrancaHabilitada=false. Não há relógio, rede, sessão, armazenamento, banco ou provedor. Não está importado na interface nem no pacote público, não escolhe comissão versus assinatura e não fixa regra em contratos.

## Exemplos sem cobrança

| Mão de obra original | Materiais | Desconto na mão de obra | Comissão simulada |
| --- | --- | --- | --- |
| R$ 200 | R$ 100 | R$ 20 | R$ 20 |
| R$ 200 | R$ 0 | R$ 0 | R$ 20 |
| R$ 1,01 | R$ 0 | R$ 0 | Pendente de regra de arredondamento; não apresenta comissão como centavos inteiros. |
| Qualquer valor com devolução | Separados | Qualquer | Recusado até decisão sobre devoluções. |

O comparador mensal existente continua sendo comparação genérica de valores informados, com seu arredondamento agregado explícito. Não foi substituído por este módulo e não prova cobrança real por serviço.

## Próximas definições

Devoluções parciais/totais, arredondamento por serviço, momento de vincular o plano e eventuais mudanças de orçamento. Preservar histórico e regras aceitas; não aplicar retroativamente a transações reais. Nenhuma dessas decisões pode ser inferida de “continua”.
