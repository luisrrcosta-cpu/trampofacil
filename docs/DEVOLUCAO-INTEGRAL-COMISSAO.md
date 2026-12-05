# Devolução integral e comissão zerada — simulação isolada

Atualização: 05/12/2026. Implementa somente a próxima tarefa registrada após b4db6075bd93285ecdf3bc3749c49e442ac0fab0. Sem cobrança ou estorno real.

## Regra confirmada

No cancelamento com devolução integral confirmada ao cliente, a comissão da plataforma é zerada. Se já tiver sido paga, deverá ser restituída ao profissional. Isso não decide devoluções parciais, aceitação automática de reclamações, taxas, prazos legais ou origem dos recursos.

## Função isolada

Nova exportação simularComissaoDevolucaoIntegral em comissao-mao-obra-original.js. Exige valores inteiros não negativos, em centavos, e estrutura fechada com todos os campos explícitos:

| Campo | Significado |
| --- | --- |
| maoObraCentavos | Mão de obra original do cenário. |
| materiaisCentavos | Materiais separados. |
| descontoMaoObraCentavos | Desconto atribuído à mão de obra. |
| totalPagoClienteCentavos | Total efetivamente pago no cenário. |
| totalDevolvidoClienteCentavos | Total efetivamente devolvido no cenário. |
| cancelamentoConfirmado | Booleano true obrigatório. |
| devolucaoIntegralConfirmada | Booleano true obrigatório. |
| comissaoJaPaga | Booleano explícito; indica necessidade de restituição. |

O cenário suportado exige total pago positivo igual à mão de obra menos desconto, somado aos materiais; total devolvido deve ser igual ao total pago. Isso é uma restrição de escopo desta simulação: parcelas, taxas extras, descontos em materiais e outros componentes não são modelados e são recusados, sem criar regra comercial para eles.

Exemplo: mão de obra R$ 200 + materiais R$ 100 exige devolução dos R$ 300 pagos. Devolver apenas R$ 200 não zera automaticamente a comissão. Com desconto de R$ 20 na mão de obra, o cenário integral suportado é R$ 280 pagos/devolvidos. Não confundir dinheiro do cliente com restituição separada da comissão ao profissional.

## Resultado e limites

Retorna comissaoCentavos=0, cobrancaHabilitada=false, estornoExecutado=false e simulacao=true. Se comissaoJaPaga=true, sinaliza necessidade de restituição e conferência; o valor monetário da restituição fica null, pois deve corresponder à comissão efetivamente paga/registrada, não a uma nova cobrança de 10% ou arredondamento presumido. Se não foi paga, não indica restituição necessária.

Flags/valores válidos não autenticam a origem nem comprovam pagamento. A futura integração deverá buscar evidências confiáveis no servidor/provedor, autorização, idempotência, histórico e conciliação; não aceitar declarações do navegador como prova. Nenhum campo gera crédito ao cliente ou estorno ao profissional.

O módulo não recebe sessão, conta, rede, relógio ou banco, não é importado pela interface e não muda pedidos ou contratos. A exportação anterior simularComissaoMaoObraOriginal continua recusando estorno por parcela sem confirmação integral. Fração de centavo anterior não impede o resultado zero no cenário integral, mas a comissão já paga precisa de conferência independente.

## Validação

Cinco testes novos cobrem comissão paga/não paga, preservação de materiais, devolução parcial/excedente, descontos, fração de centavo, confirmações booleanas, estrutura fechada, valores inválidos, soma acima de safe integer, cenário zero e preservação da recusa no cálculo anterior. Nove testes locais do módulo passaram. A suíte completa será registrada no progresso após a CI.

Continuam pendentes devolução parcial, arredondamento por serviço e momento de fixação do plano (aceite/conclusão). Nenhum desses temas foi decidido nesta tarefa. Produção, dados e bloqueio dos pagamentos reais preservados; sem migração ou publicação.
