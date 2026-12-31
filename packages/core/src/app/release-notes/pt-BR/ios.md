---
version: 1.39.0
---

O horário da última sincronização está correto quando você usa a caixa de correio.

- O horário da última sincronização agora considera a caixa de correio, e não apenas as sincronizações diretas entre dispositivos.
- Desativar e reativar a caixa de correio não perde mais as alterações feitas nesse meio tempo.
- Arraste os sites de um login para ordená-los como quiser.
- Escolha onde o Bramble oferece um login, para cada um dos seus sites: em qualquer lugar do site, em apenas um host ou nunca. Toque na engrenagem ao lado do website.
- Um login salvo para accounts.example.com agora também aparece em shop.example.com e no restante de example.com.
- Um novo item agora abre depois de ser salvo, para que você possa copiar os dados dele na hora.
- Depois que você bloquear o Bramble, o preenchimento automático sempre pedirá para você desbloqueá-lo novamente.
- Salve o website de um login sem digitar https://.
- O Bramble agora limpa um código de emergência copiado da área de transferência após o tempo definido em Configurações.
- Um endereço de website longo em um login agora sempre mostra o nome do site completo.
- Importar de outro aplicativo com “Importar” aberto agora pergunta qual cofre usar.
- Sugestões de teclado e verificações de vazamento agora são definidas para cada cofre.
- As verificações semanais de vazamento agora são distribuídas ao longo do tempo.
- Interromper a sincronização em um dispositivo agora solicita sua Senha Mestra.
- O Bramble agora avisa você antes de salvar uma senha para um servidor de backup em um endereço http://, que não é criptografado.
- Se o salvamento de uma nova chave de acesso no seu cofre falhar, o Bramble agora tentará novamente mais tarde em vez de perdê-la.
- Uma chave de segurança que você adicionar em um dispositivo agora desbloqueia seu cofre em todos os seus dispositivos sincronizados.
- As chaves de segurança que desbloqueiam o Bramble estão mais protegidas. As mais antigas continuam funcionando. Para substituir uma, escolha “Adicionar novamente” em Configurações → Segurança.
- Adicionar um dispositivo é mais simples: escolha Telefone ou Computador e siga três etapas.
- Adicionar um cofre agora pergunta primeiro se você quer criar um cofre, vincular um dispositivo ou restaurar ou importar.
- Alterar a chave de um cofre com “Rotacionar segredo” ou “Parear novamente” enquanto o Bramble está salvando ou sincronizando não oculta mais itens nem danifica anexos.
- Agora, um PDF danificado que você anexa é mantido como está. Antes, remover seus metadados podia deixar uma página ou uma imagem em branco.
- Corrigimos um caso em que a remoção de um dispositivo não chegava aos seus outros dispositivos.
- Mover sua caixa de correio do seu próprio servidor para o do Bramble não trava mais.
- Ao anexar um PDF criado com LaTeX, o Bramble agora também remove os nomes de arquivo, os autores e as datas das suas figuras.
- Corrigimos um caso em que um dispositivo esperava até uma hora por alterações depois de você mover sua caixa de correio para outro servidor.
- Com “Até o aplicativo fechar”, o preenchimento automático agora é bloqueado junto com o aplicativo. Reiniciar o telefone também o bloqueia, seja qual for o tempo limite.
- Ao remover um dispositivo, você também pode parar de usar um servidor de caixa de correio ou de alias de e-mail mantido pelo dono dele.
- Quando você remover um dispositivo que outra pessoa usou, o Bramble agora ajuda você a alterar a chave do cofre e a senha mestra.
- Os backups não param mais depois que você altera a chave de um cofre com Rotacionar segredo ou Parear novamente. Se os seus pararam, Configurações → Backups agora solicita novamente as credenciais do backup.
- Dê a um item um ícone que outro item do seu cofre já tem.
- Os novos backups do Fastmail não falham mais com um erro 409. Se o seu falhar, altere a URL do servidor para https://myfiles.fastmail.com.
- Várias correções e melhorias na interface.
