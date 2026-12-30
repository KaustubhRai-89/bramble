---
version: 1.53.0
---

Le déplacement des entrées entre les coffres-forts est plus fiable.

- Le déplacement ou la copie d’entrées vers un autre coffre-fort s’exécute désormais dans sa propre fenêtre, il n’est donc plus perdu à la fermeture de la fenêtre contextuelle.
- L'heure de la dernière synchronisation prend désormais en compte la boîte aux lettres, et non seulement les synchronisations directes entre appareils.
- Désactiver puis réactiver la boîte aux lettres ne perd plus les modifications effectuées entre-temps.
- Appuyer de nouveau sur Ctrl+Shift+L (Cmd+Shift+L sur un Mac) remplit l'identifiant suivant enregistré pour le site.
- Faites glisser les sites web d'une connexion dans l'ordre de votre choix.
- Choisissez où Bramble propose un identifiant, pour chacun de ses sites web : partout sur le site, sur un seul hôte, sur une adresse exacte, ou jamais. Cliquez sur l'engrenage à côté du site web.
- Un nouvel élément s'ouvre désormais après son enregistrement, pour que vous puissiez en copier les informations aussitôt.
- La liste des identifiants, l'icône dans les champs et la carte d'enregistrement s'affichent désormais au-dessus des boîtes de connexion contextuelles qui les masquaient, comme sur amctheatres.com.
- Enregistrez le site web d'un identifiant sans saisir https://.
- Bramble efface désormais un mot de passe ou un code d'urgence copié du presse-papiers après le délai défini dans les paramètres.
- Si un serveur de sauvegarde ne répond pas, les sauvegardes suivantes s'exécutent quand même.
- Lorsque vous ouvrez un site web depuis Bramble, votre identifiant n'est désormais rempli que sur ce site, et non sur ses autres sous-domaines.
- Une adresse de site web longue dans un identifiant affiche désormais toujours le nom du site en entier.
- Pour désactiver votre mot de passe principal, vous devez désormais le saisir d'abord.
- Aucun élément d'une page ne peut plus couvrir la liste des identifiants, et Bramble ne remplit un identifiant que lorsque la liste est visible.
- Bramble ne remplit plus d'identités ni de champs personnalisés dans des champs masqués ou hors de la page.
- Dans un champ de code 2FA, la liste affiche désormais tous les identifiants du site et indique lesquels n'ont pas de code 2FA.
- La liaison de l'application de bureau ne remplace plus un coffre-fort de navigateur qui comporte des sauvegardes dans le cloud ou une boîte aux lettres configurée.
- Avec le verrouillage automatique réglé sur « Immédiat », Bramble se verrouille désormais toujours lorsque vous le fermez.
- Une invite de clé de passe laissée ouverte pendant un moment n'échoue plus.
- Les vérifications de fuites et « Confirmer les passkeys une fois par déverrouillage » sont désormais définies pour chaque coffre-fort.
- Les vérifications de fuites hebdomadaires sont désormais réparties dans le temps.
- L'arrêt de la synchronisation sur un appareil demande désormais votre mot de passe maître.
- Bramble vous avertit désormais avant d'enregistrer un mot de passe pour un serveur de sauvegarde à une adresse http://, qui n'est pas chiffrée.
- Lorsque vous déverrouillez Bramble, il affiche désormais la liste de vos éléments, et non le dernier écran ou la dernière recherche d'avant son verrouillage.
- Si une autre fenêtre Bramble est toujours en cours d'enregistrement, l'enregistrement signale désormais cette situation et conserve ce que vous avez saisi.
- Une clé de sécurité que vous ajoutez sur un appareil déverrouille désormais votre coffre-fort sur tous vos appareils synchronisés. Pour les clés que vous avez ajoutées auparavant, choisissez « Ajouter à nouveau » dans Paramètres → Sécurité.
- Les clés qui déverrouillent Bramble (Touch ID, Windows Hello ou une clé de sécurité) sont mieux protégées. Les plus anciennes fonctionnent toujours. Pour en remplacer une, choisissez « Ajouter à nouveau » dans Paramètres → Sécurité.
- L'icône Bramble dans un champ ouvre désormais la liste des identifiants dans les fenêtres contextuelles de connexion qui bloquaient le clic.
- Le changement de la clé d'un coffre-fort avec « Renouveler le secret » ou « Associer à nouveau » pendant que Bramble enregistre ou synchronise ne masque plus d'éléments et n'endommage plus de pièces jointes.
- Un PDF endommagé que vous joignez est désormais conservé tel quel. Auparavant, le nettoyage de ses métadonnées pouvait laisser une page ou une image vide.
- La suppression d'un appareil est désormais toujours répercutée sur vos autres appareils.
- Le transfert de votre boîte aux lettres depuis votre propre serveur vers Bramble ne se bloque plus.
- Diverses corrections et améliorations de l'interface.
