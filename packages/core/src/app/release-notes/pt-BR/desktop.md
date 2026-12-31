---
version: 0.31.0
---

O horário da última sincronização está correto quando você usa a caixa de correio.

- O horário da última sincronização agora considera a caixa de correio, e não apenas as sincronizações diretas entre dispositivos.
- Desativar e reativar a caixa de correio não perde mais as alterações feitas nesse meio tempo.
- Arraste os sites de um login para ordená-los como quiser.
- Escolha onde o Bramble oferece um login, para cada um dos seus sites: em qualquer lugar do site, em apenas um host ou nunca. Clique na engrenagem ao lado do website.
- No Mac e no Windows, permita capturas de tela por 10 minutos pelo ícone do Bramble na barra de menus ou na bandeja, para quando o compartilhamento de tela ocultar a janela.
- Um login salvo para accounts.example.com agora também aparece em shop.example.com e no restante de example.com.
- Um novo item agora abre depois de ser salvo, para que você possa copiar os dados dele na hora.
- Salve o website de um login sem digitar https://.
- O Bramble agora limpa um código de emergência copiado da área de transferência após o tempo definido em Configurações.
- Um endereço de website longo em um login agora sempre mostra o nome do site completo.
- A cópia temporária de um anexo que você abriu agora é excluída quando o cofre é bloqueado, mesmo com a janela do Bramble fechada.
- Fechar a janela Connect agora cancela uma vinculação de navegador ainda em andamento.
- No Linux, depois de mudar para outro cofre, o leitor de impressões digitais agora desbloqueia aquele cofre, e não o anterior.
- No Windows, os formulários do próprio Bramble não sugerem mais o que você digitou neles antes, e essas antigas sugestões já foram excluídas.
- Verificações de vazamento e, no Mac, as sugestões do AutoFill agora são definidas para cada cofre.
- As verificações semanais de vazamento agora são distribuídas ao longo do tempo.
- Interromper a sincronização em um dispositivo agora solicita sua Senha Mestra.
- O Bramble agora avisa você antes de salvar uma senha para um servidor de backup em um endereço http://, que não é criptografado.
- Se o salvamento de uma nova chave de acesso no seu cofre falhar, o Bramble agora tentará novamente mais tarde em vez de perdê-la.
- Uma chave de segurança que você adicionar em um dispositivo agora desbloqueia seu cofre em todos os seus dispositivos sincronizados.
- As chaves de segurança que desbloqueiam o Bramble estão mais protegidas. As mais antigas continuam funcionando. Para substituir uma, escolha “Adicionar novamente” em Configurações → Segurança.
- Um backup agendado que não pôde ser enviado não aparece mais como concluído. Agora o Bramble informa o motivo e tenta novamente.
- Alterar a chave de um cofre com “Rotacionar segredo” ou “Parear novamente” enquanto o Bramble está salvando ou sincronizando não oculta mais itens nem danifica anexos.
- Agora, um PDF danificado que você anexa é mantido como está. Antes, remover seus metadados podia deixar uma página ou uma imagem em branco.
- Corrigimos um caso em que a remoção de um dispositivo não chegava aos seus outros dispositivos.
- Depois que você desbloquear, o Bramble agora pede confirmação antes de um servidor ao qual você se conectou com ssh -A usar suas chaves SSH, a menos que a tela de desbloqueio já tenha mostrado o nome dele.
- Mover sua caixa de correio do seu próprio servidor para o do Bramble não trava mais.
- Com “Perguntar antes de cada uso” ativado, desbloquear o Bramble agora permite apenas a solicitação SSH que está na tela.
- Se uma alteração no seu código de emergência, no Touch ID, no Windows Hello ou em “Iniciar o Bramble no login” falhar, o Bramble agora informa o motivo.
- Ao anexar um PDF criado com LaTeX, o Bramble agora também remove os nomes de arquivo, os autores e as datas das suas figuras.
- Corrigimos um caso em que um dispositivo esperava até uma hora por alterações depois de você mover sua caixa de correio para outro servidor.
- Ao remover um dispositivo, você também pode parar de usar um servidor de caixa de correio ou de alias de e-mail mantido pelo dono dele.
- Depois que você remove um dispositivo, “Rotacionar segredo” agora também sugere escolher uma nova senha mestra.
- Várias correções e melhorias na interface.
