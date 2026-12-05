# Ciclo de 30 dias e cancelamento do plano profissional

Estado: especificação e simulação isolada; nenhuma recorrência, assinatura ou cobrança ativa. Atualização: 04/12/2026, horário de Brasília.

## Decisões confirmadas nesta etapa

- Renovação a cada 30 dias completos desde a confirmação da primeira mensalidade: 720 horas por intervalo, sem regra de mês de calendário nem ajuste para dia 28/29/30/31.
- Cancelamento sem antecedência mínima: recebido até o instante da renovação, inclusive, impede a próxima renovação; uso continua até o fim do período já pago, depois retorna aos 10%.
- As decisões anteriores permanecem: escolha depois de seis meses de calendário do cadastro profissional, disponível às 00h de Brasília; adesão opcional e início imediato após confirmação da primeira mensalidade.

São dois relógios distintos: seis meses de calendário para poder escolher, 30 dias completos para a mensalidade depois da adesão. A recorrência não se ativa pelo transcurso de uma data ou por clicar na prévia.

## Projeção de agenda

simularAgendaMensalidade30Dias recebe primeiraMensalidadeConfirmadaEm e referenciaServidorEm como instantes estritos com fuso. Usa a confirmação inicial como âncora para projetar os marcos de 30 dias. Não usa Date.now ou relógio do aparelho. No instante exato de um marco, esse marco passa a ser o anterior e o próximo fica 30 dias adiante.

Exemplo: confirmação em 31/01/2026 às 10h de Brasília → próximo marco em 02/03/2026 às 10h. Se um fuso mudar, a duração continua 720 horas; o horário civil de exibição pode mudar. O resultado está em ISO UTC e não cria um vencimento de provedor. Pagamento de renovação atrasado, suspensão e retomada continuam precisando de regra; a projeção não decide prorrogar benefício.

O retorno tem cobrancaHabilitada=false e confirmaRenovacao=false. Marcos previstos NÃO demonstram períodos pagos: não são saldo, dívida, pagamento, plano vigente ou licença para cobrar novamente.

## Cancelamento simulado

simularCancelamentoMensalidade30Dias exige início/fim explícitos de um período pago com duração exata de 30 dias, mais cancelamentoRecebidoEm. O período deve ser confirmado por fonte confiável na futura integração, nunca fabricado da agenda. A validação de formato não prova pagamento.

| Recebimento pelo servidor | Resultado isolado |
| --- | --- |
| Durante o período, antes do fim | Impedir a próxima renovação; conservar mensalidade até o fim informado e retorno aos 10% nesse fim. |
| Exatamente no instante final | Mesmo resultado, conforme decisão do proprietário; sem antecedência mínima. |
| Depois do fim informado | Exige conferência. Não presume novo período pago, nova cobrança, devolução ou prazo de benefício. |
| Antes do início ou período incompatível | Recusar entrada inconsistente. |

Data de clique do aparelho não determina prazo. Na futura implementação, cancelamento deve ser registrado no servidor, de forma idempotente e auditável. Renovação e cancelamento concorrentes precisam de ordenação/controle transacional e conciliação com o provedor; este cálculo puro não resolve corrida, chamada externa já enviada ou devolução. Não alegar que o teste isolado garante um bloqueio de cobrança real.

## Serviços existentes e pendências

Não recalcular serviços, comissões, repasses ou contratos anteriores com base em cancelamento/renovação nesta simulação. A futura integração precisa definir o marco que vincula a regra a cada contratação, preservando o registro aceito. A simulação não altera nem recebe pedidos reais.

Ainda pendem inadimplência, renovação recusada, atraso, retorno/reativação, taxas, base dos 10%, regras de devolução e capacidade do provedor. Nenhuma autorização para dinheiro real foi dada. Todos os cálculos seguem desconectados de conta, API, banco e provedor. Não houve migração, usuário novo, mudança de produção ou publicação.
