# Pendências financeiras para lançamento

Atualização: 04/12/2026. Registro solicitado pelo proprietário; nenhuma regra abaixo está ativada como cobrança, custódia ou repasse real.

| Tema | Decisão e implementação pendentes |
| --- | --- |
| Pagamento antecipado pelo cliente | Definir quando cobrar, o que confirma a contratação e como tratar recusa, cancelamento e falha. Confirmar suporte do PagBank antes de implementar cobrança real. |
| Repasse após conclusão | Confirmar se o produto contratado admite o fluxo desejado; definir comprovação da entrega, confirmação do cliente e disputa. Não presumir retenção, conta de garantia ou liberação automática disponíveis. |
| Comissão da plataforma | Proposta de 04/12: 10% durante seis meses por profissional. Marco de início confirmado: cadastro do profissional; duração exata, base, taxas, cancelamentos, estornos e materiais continuam pendentes. Não aplicada a cobranças/contratos. |
| Assinatura profissional após seis meses | Proposta de R$ 49,90 mensais substituindo comissão. Adesão opcional confirmada pelo proprietário em 04/12: profissional escolhe continuar nos 10% ou aderir à mensalidade. Definir consentimento, datas, renovação, cancelamento, inadimplência e preservação dos contratos anteriores; nenhuma assinatura ou migração automática ativa. |
| Dinheiro e pagamento misto | Decidir disponibilidade no lançamento, registro de parcelas efetivamente recebidas, confirmação bilateral, comissão e conciliação. Dinheiro direto ao profissional não é saldo sob controle da plataforma; não prometer estorno automático desse valor. Evitar cobrar novamente uma parcela já quitada. |
| Pagamento por etapas | Definir marcos, valores, aceites e cancelamentos de cada etapa. Revisão de escopo/orçamento deve invalidar suficiência dos aceites antigos sem apagar histórico. Não confundir etapa contratual com pagamento confirmado. |
| Reclamações, garantias e reembolsos | Definir prazos e procedimento aplicáveis a cada situação, coleta de evidências, análise, contestação e fonte dos recursos após repasse. Validar textos e regras antes do lançamento; não fixar garantia universal nem prometer ressarcimento automático. |

Bloqueio externo: chamado técnico PagBank 1484168775 recebido; aguardar resposta técnica. A tentativa sandbox incerta continua preservada. Não reenviar checkout, ativar pagamentos reais ou movimentar recursos para testar estas regras.

Meta comercial aprovada em 02/12/2026: R$ 10.000 mensais de receita própria da plataforma. O objetivo não é GMV, faturamento total dos serviços nem lucro. Os valores dos profissionais a receber/repassar ficam em controle separado; comissão e assinatura têm proposta comercial de 10% e R$ 49,90 discutida em 04/12, sem regra de cobrança aprovada/ativada; mensalidade B2B segue sem valor definido. O modelo, investimento inicial, custos operacionais e fórmula do ponto de equilíbrio estão em `docs/PLANEJAMENTO-COMERCIAL-FINANCEIRO-TRAMPOFACIL.md`; campos monetários aguardam cotações, orientação contábil e validação do piloto.

Contratos/aceites de ensaio não confirmam pagamento e não autorizam repasse. O desenvolvimento contratual pode avançar de forma isolada enquanto estas decisões e capacidades externas são verificadas.

## Detalhamento do plano opcional — 04/12/2026

Marco inicial dos seis meses confirmado pelo proprietário: cadastro do profissional. Data confiável e duração em meses/dias ainda pendentes. Início de troca e cancelamento foram perguntados, sem resposta confirmada até este registro. Regras e limites em `docs/REGRAS-PLANO-OPCIONAL-PROFISSIONAL.md`. Prévia local da escolha preparada sem adesão, persistência, cálculo de elegibilidade ou cobrança. Demais pendências financeiras e bloqueios permanecem.

Atualização posterior: início da troca confirmado como imediato após confirmação da primeira mensalidade. Cancelamento ainda sem resposta confirmada. Nenhuma cobrança ou troca real foi realizada.

Cancelamento confirmado posteriormente: uso até o fim do período já pago e retorno aos 10% depois. Marco inicial (cadastro) e início imediato após confirmação da primeira mensalidade também confirmados. Pendem duração exata, datas confiáveis, ciclos, base, taxas, contratos anteriores e inadimplência; não há cobrança autorizada.

Contagem definida: seis meses de calendário, com último dia do mês quando faltar o dia original. Data candidata: profissionais.criado_em gerada no banco, protegida pela migração versionada e testada isoladamente. Ainda conferir origem histórica, permissões reais, nulos, fuso e instante de liberação antes de usar financeiramente. Nenhuma elegibilidade real ou cobrança foi liberada.

Horário definido: escolha disponível às 00h de Brasília no dia em que completar seis meses de calendário. Proteções atuais de criado_em conferidas em homologação, sem alteração de dados; origem histórica ainda não comprovada. Renovação/ciclo, inadimplência, base, taxas e contratos anteriores continuam pendentes. Não habilitar cobranças reais.

Ciclo/corte confirmados: 30 dias completos desde confirmação inicial; cancelamento até o instante da renovação, sem antecedência mínima, conserva período pago e impede próxima renovação. Ainda definir inadimplência, atraso, reativação, base/taxas, conciliação e tratamento de concorrência com provedor. Nenhuma cobrança autorizada ou implementada.

Base da comissão confirmada pelo proprietário: somente mão de obra, excluindo materiais. Descontos/devoluções e momento de fixação do modelo por serviço continuam pendentes; não ativar ou recalcular cobranças reais.

Desconto definido: comissão sobre mão de obra original antes do desconto. Exemplo aprovado R$ 200 menos R$ 20 de desconto mantém R$ 20 de comissão. Devolução não foi decidida e não pode herdar essa regra automaticamente. Fração de centavo e momento de fixar plano também pendentes. Simulação isolada recusa estorno e não cobra.
