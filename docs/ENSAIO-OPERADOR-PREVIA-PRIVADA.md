# Ensaio de aceite da central no celular

**Status: pendente na prévia hospedada.** Este ensaio não exige ação do operador enquanto o editor estiver bloqueado. O teste automatizado local não valida o login nem a versão hospedada.

## Antes do primeiro chamado

- Confira o mesmo endereço da prévia e anote a versão publicada. Confirme que o compartilhamento continua privado, que o destino é a homologação e que não há pagamentos reais. Se alguma dessas condições não puder ser confirmada, pare sem registrar chamado.
- Valide a privacidade do Site numa janela sem sessão: a prévia não deve abrir sem acesso autorizado. Isso não substitui a checagem da função de operador dentro do aplicativo.
- Se houver uma conta de teste com acesso à prévia, mas sem função de operador, confirme pelo login normal que ela não vê os controles de cadastro/acompanhamento nem dados da central. Não altere permissões para fabricar esse teste. Se não houver essa conta, marque o caso como não verificado e não declare o aceite completo.
- Abra o mesmo endereço no celular, sem reaproveitar uma sessão de outra conta, e entre com o operador autorizado. Na Central de Atendimento, confirme que há cadastro, acompanhamento e busca por protocolo além de **Atualizar fila**. Se aparecer apenas **Atualizar fila**, registre a versão vista e pare. Não aplique migrações nem tente cadastrar por outra tela.

## Um chamado fictício, de ponta a ponta

1. Escolha **Encanador**, **Urgente** e bairro **Centro**. Não insira nome, telefone, endereço completo, foto ou outro dado real. Não acione WhatsApp nem um profissional.
2. Envie uma vez e guarde o protocolo só no registro interno de teste. Se a tela exibir **Não foi possível confirmar**, use **Conferir ou reenviar o mesmo chamado** na mesma tela, sem abrir outro cadastro; se não recuperar, pare e registre a falha. A perda de resposta é simulada no teste local, não forçada na prévia.
3. Use **Consultar acompanhamento**. No chamado que acabou de criar, confirme **Novo** e avance: **Iniciar busca de profissional** → Aguardando profissional; **Marcar profissional localizado** → Profissional localizado; **Iniciar atendimento** → Em atendimento; **Concluir chamado** → Concluído. Confira a situação a cada passo. Não toque em outros registros.
4. Atualize a página e entre novamente se necessário. Use **Buscar por protocolo**: deve voltar o mesmo chamado, **Concluído**, sem criar outro. Encerre a sessão do aplicativo e confirme que os controles e os dados não ficam visíveis. Não exclua o registro fictício.

## Registro do aceite

| Checagem | Resultado antes do ensaio |
| --- | --- |
| Versão publicada e endereço conferidos | Pendente |
| Acesso privado, homologação e pagamentos reais desligados | Pendente |
| Sem sessão: acesso não autorizado à prévia negado | Pendente |
| Conta comum autorizada a abrir o Site: sem dados/controles de operador | Pendente |
| Operador no celular: cadastro e acompanhamento disponíveis | Pendente |
| Mesmo protocolo antes e depois de concluir e recarregar | Pendente |
| Encerrar sessão oculta dados e controles da central | Pendente |

Anote data/hora, versão, aparelho/navegador, o último passo concluído e a mensagem visível. Não coloque protocolo integral, e-mail, token, senha ou imagem de chamados no GitHub. Se uma checagem crítica falhar, não amplie o uso do piloto. Se necessário, siga o [checklist de publicação e recuperação](PILOTO-CENTRAL-CHECKLIST.md) para corrigir somente o Site privado, sem mexer no banco nem restaurar uma versão que apagaria ajustes posteriores.
