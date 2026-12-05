# Cadastro e Contratação Assistida — prioridade pré-lançamento

Decisão de 05/12/2026: concluir e validar em homologação antes do lançamento comercial, em paralelo aos testes atuais do piloto. Não alterar a produção, excluir dados, ativar pagamento real nem contratar serviços. Esta entrega não aplica SQL remoto nem muda a prévia.

## O que reaproveitar

| Já existe no código | O que falta no assistido |
| --- | --- |
| [Cadastro de cliente/profissional e confirmação por e-mail](../cadastro.js), especialidades e [fotos de perfil profissional](../fotos-profissionais.js) | Iniciar pré-cadastro de terceiro autorizado, vínculo seguro com titular e convite individual; separar foto pública de documento privado. Não reaproveitar a página de cadastro comum como se a identidade do admin fosse a do titular. |
| [Fila de revisão, aprovação, ajuste e recusa](REVISAO-PAINEL-ADMINISTRATIVO-2026-11-26.md), [disponibilidade declarada](DISPONIBILIDADE-PROFISSIONAL-HOMOLOGACAO-2026-11-23.md) | Reusar aprovação existente. Pausa declarada e recusa de publicação não são suspensão administrativa; criar decisão distinta com motivo, histórico, revisão e preservação de contratos em curso. |
| [Cadastro manual do chamado](CADASTRO-MANUAL-CENTRAL-HOMOLOGACAO.md), [acompanhamento](ACOMPANHAMENTO-CENTRAL-HOMOLOGACAO.md) e [triagem para WhatsApp](../encaminhamento-central.js) | Reusar fila, cadastro sem repetição e protocolo. O link atual encaminha a pessoa à central, não distribui chamados a profissionais. Falta seleção compatível, atribuição, aceite/recusa do profissional e vínculo com a contratação autenticada. |
| [Fluxo autenticado de serviços](../servicos.js) e [contratos](../contratos.js) | Não criar um segundo sistema de pedidos. Vincular o chamado ao fluxo existente; operador acompanha, mas não aceita orçamento, contrato, conclusão contratual ou pagamento no lugar do titular. |

## Entregas e critérios de aceite

1. **Pré-cadastro privado.** Operador identificado e com permissão específica registra o papel, o e-mail, o canal e a referência interna da autorização. Guardar apenas os dados necessários. Normalizar e-mail sem remover sinais ou aliases; rejeitar reserva duplicada e recuperar a mesma tentativa sem criar outro registro. O candidato local grava ação, ator, horário e ID na mesma transação, sem copiar contato ou evidência para o histórico. O registro da referência é uma declaração do operador, não valida sozinho a autorização nem a base legal.
2. **Convite e confirmação pelo titular.** Tela restrita para revisar o pré-cadastro, canal de envio já disponível e verificado, convite individual de uso único, expirável e revogável. O destinatário confirma o endereço e cria a própria senha ou usa o método normal de acesso; o admin não define nem vê senha. Revalidar conta existente, vínculo e autorização de forma atômica na ativação; o candidato atual não resolve uma criação de conta simultânea no autenticador. Para e-mail já existente, oferecer vínculo só depois de autenticar o titular; não criar outra conta nem anexar um perfil silenciosamente. Testar convite vencido, reenviado, recusado, consumido duas vezes e conta existente, sem enviar convite real nesta etapa.
3. **Contatos, especialidades, fotos e documentos.** Adicionar só para finalidade definida. Reaproveitar edição de especialidades e fluxo de foto aprovado; foto pública exige revisão separada e não pode revelar documentos. Receber documento necessário por canal privado, com acesso exclusivo da função revisora, upload seguro, URLs com validade e auditoria de leitura. Não guardar documento no navegador, no GitHub, em link público nem no histórico. Definir aviso, base aplicável, comprovação da autorização, retenção e atendimento a direitos antes da primeira coleta real.
4. **Aprovação e suspensão.** Conservar a decisão de aprovação existente. Suspensão administrativa precisa de permissão distinta, motivo, confirmação, evento de auditoria e caminho de revisão. Bloquear novas atribuições ao suspenso sem apagar registros nem invalidar arbitrariamente atendimentos já contratados.
5. **Contratação assistida.** Registrar manualmente o pedido do WhatsApp na central sem importar todo o chat ou exigir conta para a triagem. Listar somente profissionais compatíveis, aprovados, não suspensos e disponíveis; atribuição transacional e uma oferta ativa por chamado, com aceite/recusa e reencaminhamento controlado. Mostrar só os dados necessários a cada fase. Acompanhar pelo mesmo protocolo até a conclusão e vincular ao fluxo autenticado; o próprio titular confirma seus aceites.
6. **Aceite pré-lançamento.** Testar em viewport de celular e homologação privada com contas fictícias: papéis isolados, duplicata/concorrência, autorização, expiração, preferências de privacidade, convite, anexos, suspensão e reencaminhamento até conclusão. Confirmar que os fluxos de contratação, central e pagamentos simulados já existentes permanecem iguais. Só depois revisão da operação real e da privacidade.

Referência: [LGPD, Lei 13.709/2018, texto consolidado](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), em particular necessidade e transparência (art. 6º), hipótese aplicável e consentimento quando adotado (arts. 7º e 8º), registro (art. 37) e segurança (art. 46). Estes controles não são certificação de conformidade.

## Primeira entrega técnica

O [candidato SQL](../supabase/homologacao/cadastro-assistido-candidato.sql) fica fora das migrações automáticas. Nenhum operador é concedido por padrão. Validado com 6 testes em PGlite descartável; não é uma tela nem envia convite. Pré-cadastro não cria conta, não altera papel e não autoriza contratação automática. Sem fotos, documentos ou conteúdo de conversa nesta etapa. O modelo não é operacional até existir tratamento de expiração, cancelamento e retenção dos pendentes, integração de confirmação, além da validação real das permissões.

```sh
node --test tests/cadastro-assistido.test.js
```
