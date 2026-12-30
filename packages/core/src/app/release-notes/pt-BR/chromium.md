---
version: 1.53.0
---

Mover entradas entre cofres é mais confiável.

- Mover ou copiar entradas para outro cofre agora é feito em uma janela própria, por isso não se perde quando o pop-up fecha.
- O horário da última sincronização agora considera a caixa de correio, e não apenas as sincronizações diretas entre dispositivos.
- Desativar e reativar a caixa de correio não perde mais as alterações feitas nesse meio tempo.
- Pressionar Ctrl+Shift+L (Cmd+Shift+L em um Mac) novamente preenche o próximo login salvo para o site.
- Arraste os sites de um login para ordená-los como quiser.
- Escolha onde o Bramble oferece um login, para cada um dos seus sites: em qualquer lugar do site, em apenas um host, em um endereço exato ou nunca. Clique na engrenagem ao lado do website.
- Um novo item agora abre depois de ser salvo, para que você possa copiar os dados dele na hora.
- A lista de logins, o ícone nos campos e o cartão de salvamento agora aparecem sobre as caixas de login em pop-up que antes as escondiam, como no amctheatres.com.
- Salve o website de um login sem digitar https://.
- O Bramble agora limpa uma senha ou um código de emergência copiado da área de transferência após o tempo definido em Configurações.
- Se um servidor de backup não responder, os backups posteriores continuam sendo executados.
- Quando você abre um website a partir do Bramble, seu login agora é preenchido apenas naquele site, não nos outros subdomínios dele.
- Um endereço de website longo em um login agora sempre mostra o nome do site completo.
- Para desativar a Senha Mestra, agora você precisa digitá-la primeiro.
- Nada em uma página pode mais cobrir a lista de logins, e o Bramble preenche um login somente quando a lista está visível.
- O Bramble não preenche mais identidades e campos personalizados em campos ocultos ou fora da página.
- Em um campo de Código 2FA, a lista agora mostra todos os logins do site e indica quais não têm Código 2FA.
- Vincular o aplicativo de desktop não substitui mais um cofre do navegador que tem backups na nuvem ou uma caixa de correio configurada.
- Com o bloqueio automático definido como “Imediato”, o Bramble agora sempre bloqueia quando você o fecha.
- Uma solicitação de passkey deixada aberta por um tempo não falha mais.
- As verificações de vazamento e “Confirmar passkeys uma vez por desbloqueio” agora são configuradas para cada cofre.
- As verificações semanais de vazamento agora são distribuídas ao longo do tempo.
- Interromper a sincronização em um dispositivo agora solicita sua Senha Mestra.
- O Bramble agora avisa você antes de salvar uma senha para um servidor de backup em um endereço http://, que não é criptografado.
- Ao desbloquear o Bramble, ele agora mostra a lista dos seus itens, e não a última tela ou busca de antes do bloqueio.
- Se outra janela do Bramble ainda estiver salvando, uma tentativa de salvar agora avisa isso e mantém o que você digitou.
- Uma chave de segurança que você adicionar em um dispositivo agora desbloqueia seu cofre em todos os seus dispositivos sincronizados. Para chaves que você adicionou antes, escolha Adicionar novamente em Configurações → Segurança.
- As chaves que desbloqueiam o Bramble (Touch ID, Windows Hello ou uma chave de segurança) têm melhor proteção. As mais antigas continuam funcionando. Para substituir uma, escolha Adicionar novamente em Configurações → Segurança.
- O ícone do Bramble em um campo agora abre a lista de logins em caixas pop-up de login que antes bloqueavam o clique.
- Alterar a chave de um cofre com “Rotacionar segredo” ou “Parear novamente” enquanto o Bramble está salvando ou sincronizando não oculta mais itens nem danifica anexos.
- Agora, um PDF danificado que você anexa é mantido como está. Antes, remover seus metadados podia deixar uma página ou uma imagem em branco.
- A remoção de um dispositivo agora sempre chega aos seus outros dispositivos.
- Mover sua caixa de correio do seu próprio servidor para o do Bramble não trava mais.
- Várias correções e melhorias na interface.
