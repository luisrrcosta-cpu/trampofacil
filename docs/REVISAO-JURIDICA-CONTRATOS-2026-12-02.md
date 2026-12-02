# Revisão de fontes legais e lacunas contratuais — 02/12/2026

**Status: pesquisa de produto para revisão por advogado brasileiro. Não é parecer jurídico nem minuta aprovada. Não cadastrar no catálogo nem usar para contratar.**

## O que a pesquisa permite concluir

Não há cláusula que, sozinha, impeça processo ou elimine a responsabilidade legal da TrampoFácil. O contrato pode identificar quem executa o serviço, registrar o escopo, orçamento, materiais, prazos, alterações e obrigações de cada parte. Ele também pode preservar eventual direito de regresso entre profissional e operadora, quando cabível. Não pode retirar direitos indisponíveis do consumidor nem antecipar como um juiz classificará a atuação da plataforma.

O Código de Defesa do Consumidor prevê responsabilidade por defeito do serviço e remédios para vício de qualidade, além de vedar cláusula que exclua ou reduza obrigações de indenizar protegidas pelo próprio Código (arts. 14, 20, 24 e 25). Informação ou promessa suficientemente precisa pode integrar a oferta e vincular quem a veicula (arts. 30 e 31). Portanto, não usar frases como “a plataforma nunca responde”, “todo dano é exclusivamente do profissional” ou “a aprovação encerra qualquer garantia”.

## Jurisprudência do STJ considerada

- **REsp 1.978.268/SP, Terceira Turma, julgamento em 11/05/2026.** Em controvérsia sobre compra intermediada no Mercado Livre, o STJ afastou a extinção do processo por ilegitimidade da plataforma, considerando sua intermediação e uma promessa comercial de proteção/restituição. O acórdão devolveu o caso para exame do mérito; não decidiu definitivamente que o consumidor tinha direito ao ressarcimento naquele processo. Isso demonstra que a forma de operação, a intermediação e as promessas públicas importam.
- **REsp 2.260.367/SP, Terceira Turma, julgamento em 01/09/2026, DJEN 14/09/2026.** Em caso de incêndio em hotel reservado por plataforma, o STJ afastou responsabilidade automática pela mera participação na cadeia, quando não havia defeito imputado à plataforma e o risco era atribuível à operação independente do hotel. É um caso de hospedagem e não decide, por si, como serão julgados serviços de obra ou reparo na TrampoFácil.

Lidos em conjunto, os julgados não oferecem imunidade genérica nem responsabilidade automática em todo problema do profissional. Apontam para análise concreta do defeito, nexo com a atividade da plataforma, separação real das funções, publicidade, controles e tratamento de riscos. Como a TrampoFácil intermedeia solicitações e propostas, registra a contratação, cobra comissão, oferece reclamações e prevê pagamentos pela plataforma, não convém descrevê-la como mero mural de anúncios. O produto deve cumprir as próprias obrigações e não prometer garantias ou reembolsos que ainda não consegue executar.

## Requisitos contratuais e de operação

1. **Identificação e papéis:** informar a operadora responsável pelo aplicativo e identificar cliente e profissional no instrumento conservado pelas partes. A forma de mostrar CPF/CNPJ, nome empresarial, endereço e dados do profissional exige definição jurídica e de privacidade.
2. **Orçamento aceito:** guardar descrição e resultado esperado, mão de obra, materiais/equipamentos, quem fornece cada item, forma e condições de pagamento, datas previstas, exclusões, riscos informados e restrições. Mudança material exige novo orçamento/aditivo e novos aceites, sem impor cobranças não autorizadas.
3. **Execução e entrega:** registrar instruções, acesso/local, dependências do cliente, etapas, evidência de entrega e ressalvas. O cliente deve poder contestar defeitos e pedir os remédios legais aplicáveis. Não converter “conclusão” ou “aceite” em quitação irrestrita.
4. **Cancelamento e atendimento:** preservar o direito de arrependimento quando aplicável e disponibilizar canal eletrônico para informação, reclamação, suspensão/cancelamento e resposta. O Decreto 7.962/2013 exige sumário prévio, correção de erros, confirmação da aceitação, cópia conservável do contrato e mecanismos adequados de atendimento e segurança.
5. **Pagamentos e garantias:** descrever somente métodos e prazos já efetivamente suportados. Não afirmar custódia, seguro, proteção ao comprador, reembolso automático, retenção ou prazo de repasse antes de implementação, capacidade operacional e aprovação. Publicidade desse tipo pode vincular a plataforma.
6. **Aceite eletrônico:** manter prova de qual versão e conteúdo foram exibidos, conta autenticada, manifestação afirmativa, data do servidor e acesso posterior à cópia. A MP 2.200-2, art. 10, §2º, admite meios eletrônicos diversos de ICP-Brasil quando aceitos pelas partes ou por quem recebe a prova; isso não torna o fluxo atual uma assinatura avançada nem garante resultado judicial.

## Lacunas observadas no modelo implementado

- O snapshot e a cópia de impressão apresentam UUIDs das partes, mas não guardam nome legível nem a identificação da operadora responsável. Como prova técnica isso permite vincular contas; como instrumento contratual autônomo pode ser insuficiente para identificar os contratantes. O schema não deve receber CPF/endereço antes de definir necessidade, base legal, acesso e retenção.
- Condições de pagamento podem ser escritas em texto livre, mas ainda não são estruturadas nem verificadas contra as capacidades reais do produto. Não apresentar um método como disponível apenas porque foi escrito na minuta.
- A cópia PDF preserva conteúdo e hashes consultados, mas é uma cópia de consulta editável, sem certificado de assinatura nem prova de integridade do arquivo exportado.
- A criação de rascunho e aceites bilaterais já estão cobertos pela API/interface. A elegibilidade para iniciar serviço permanece candidata, não ativada. Não ativar enquanto não houver minuta revisada e suporte para identificar partes, lidar com arrependimento, reclamação, reexecução/abatimento/reembolso e mudanças do escopo.

## Próxima sequência segura

1. Obter revisão de advogado brasileiro sobre (a) relação entre cliente, profissional e operadora, (b) texto do contrato de serviço e termos separados da plataforma, (c) direitos do consumidor e política de cancelamento/garantia e (d) dados de identificação mínimos.
2. Confirmar nome/CNPJ/endereço/canal da operadora e quais dados de identificação do profissional estão verificados e podem ser copiados ao snapshot.
3. Só então transformar o texto revisado em uma nova versão privada de minuta, registrar seu hash, validar as partes do fluxo em ambiente descartável/homologação e executar testes de leitura/aceite.
4. Ativar bloqueio de início para novos contratos apenas após validar a transição com minuta ativa e aceitar explicitamente a regra para pedidos históricos. Não cadastrar texto provisório para contornar o bloqueio.

## Fontes primárias

- [CDC — Lei 8.078/1990, compilada](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm), arts. 14, 20, 24–26, 30–31, 40, 49 e 51.
- [Decreto 7.962/2013 — contratação no comércio eletrônico](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm), arts. 2º, 4º–6º.
- [Código Civil — Lei 10.406/2002, compilada](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm), arts. 593–599 e 610–619, conforme tipo de serviço/empreitada.
- [MP 2.200-2/2001](https://www.planalto.gov.br/ccivil_03/mpv/antigas_2001/2200-2.htm), art. 10, §§1º–2º, sobre documentos eletrônicos e meios de comprovar autoria/integridade.
- [LGPD — Lei 13.709/2018, compilada](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm), especialmente arts. 6º, 7º, 9º e 46, para delimitar e proteger dados identificadores.
- [STJ, REsp 1.978.268/SP](https://scon.stj.jus.br/SCON/GetInteiroTeorDoAcordao?dt_publicacao=15%2F05%2F2026&num_registro=202101830387), julgamento em 11/05/2026.
- [STJ, REsp 2.260.367/SP](https://scon.stj.jus.br/SCON/pesquisar.jsp?O=JT&b=ACOR&processo=2260367), julgamento em 01/09/2026.
