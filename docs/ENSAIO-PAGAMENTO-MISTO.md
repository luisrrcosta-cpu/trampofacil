# Ensaio local: dinheiro + pagamento online

Este teste cobre apenas a soma de duas partes fictícias do preço do serviço. Não é checkout, confirmação de pagamento ou integração com provedor. O módulo fica fora da interface e não altera o simulador de cartão.

Exemplo: num serviço de R$ 200,00, R$ 50,00 em dinheiro e R$ 150,00 online conferem com o orçamento. R$ 149,99 online deixa R$ 0,01 faltando; R$ 150,01 excede o preço em R$ 0,01. Os exemplos são cenários sintéticos, não preços nem regras comerciais aprovadas.

```sh
node --test tests/conciliacao-mista.test.js tests/simulacao.test.js
```

**Não confundir:** pagamento misto é o cliente usar dois meios; parcelamento é dividir o valor do cartão em parcelas; divisão de repasse (split) é distribuir o dinheiro entre os destinatários. Somar o valor misto não valida o split do provedor.

Ainda fora do ensaio: confirmação do dinheiro recebido, taxas, comissão sobre a parte em dinheiro, divisão de repasse pelo provedor, pagamentos por etapas e reembolso por meio de origem. A política prevista de devolução integral não autoriza estorno automático nem determina como devolver a parte em dinheiro. Não habilitar nenhum meio real com base neste teste.
