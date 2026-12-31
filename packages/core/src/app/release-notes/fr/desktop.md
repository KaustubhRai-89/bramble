---
version: 0.31.0
---

L'heure de la dernière synchronisation est exacte lorsque vous utilisez la boîte aux lettres.

- L'heure de la dernière synchronisation prend désormais en compte la boîte aux lettres, et non seulement les synchronisations directes entre appareils.
- Désactiver puis réactiver la boîte aux lettres ne perd plus les modifications effectuées entre-temps.
- Faites glisser les sites web d'une connexion dans l'ordre de votre choix.
- Choisissez où Bramble propose un identifiant, pour chacun de ses sites web : partout sur le site, sur un seul hôte, ou jamais. Cliquez sur l'engrenage à côté du site web.
- Sur Mac et Windows, autorisez les captures d’écran pendant 10 minutes depuis l’icône de Bramble dans la barre de menus ou la zone de notification, lorsque le partage d’écran masque la fenêtre.
- Un identifiant enregistré pour accounts.example.com s'affiche désormais aussi sur shop.example.com et sur le reste d'example.com.
- Un nouvel élément s'ouvre désormais après son enregistrement, pour que vous puissiez en copier les informations aussitôt.
- Enregistrez le site web d'un identifiant sans saisir https://.
- Bramble efface désormais un code d'urgence copié du presse-papiers après le délai défini dans les paramètres.
- Une adresse de site web longue dans un identifiant affiche désormais toujours le nom du site en entier.
- La copie temporaire d'une pièce jointe que vous avez ouverte est désormais supprimée lorsque son coffre-fort se verrouille, même si la fenêtre de Bramble est fermée.
- Fermer la fenêtre Connect annule désormais une liaison avec le navigateur encore en cours.
- Sur Linux, après avoir changé de coffre-fort, le lecteur d'empreintes déverrouille désormais ce coffre-fort, et non celui d'avant.
- Sur Windows, les formulaires de Bramble ne proposent plus ce que vous y avez saisi auparavant, et ces anciennes suggestions sont désormais supprimées.
- Les vérifications de fuites, et les Suggestions AutoFill sur un Mac, sont désormais définies pour chaque coffre-fort.
- Les vérifications de fuites hebdomadaires sont désormais réparties dans le temps.
- L'arrêt de la synchronisation sur un appareil demande désormais votre mot de passe maître.
- Bramble vous avertit désormais avant d'enregistrer un mot de passe pour un serveur de sauvegarde à une adresse http://, qui n'est pas chiffrée.
- Si l'enregistrement d'une nouvelle clé de passe dans votre coffre-fort échoue, Bramble réessaie plus tard au lieu de la perdre.
- Une clé de sécurité que vous ajoutez sur un appareil déverrouille désormais votre coffre-fort sur tous vos appareils synchronisés.
- Les clés de sécurité qui déverrouillent Bramble sont mieux protégées. Les plus anciennes fonctionnent toujours. Pour en remplacer une, choisissez « Ajouter à nouveau » dans Paramètres → Sécurité.
- Une sauvegarde planifiée qui n'a pas pu être envoyée n'est plus marquée comme effectuée. Bramble indique maintenant pourquoi et réessaie.
- Le changement de la clé d'un coffre-fort avec « Renouveler le secret » ou « Associer à nouveau » pendant que Bramble enregistre ou synchronise ne masque plus d'éléments et n'endommage plus de pièces jointes.
- Un PDF endommagé que vous joignez est désormais conservé tel quel. Auparavant, le nettoyage de ses métadonnées pouvait laisser une page ou une image vide.
- Correction d'un cas où la suppression d'un appareil n'était pas transmise à vos autres appareils.
- Après le déverrouillage, Bramble demande désormais confirmation avant qu'un serveur auquel vous vous êtes connecté avec ssh -A n'utilise vos clés SSH, à moins que l'écran de déverrouillage n'ait déjà affiché son nom.
- Le transfert de votre boîte aux lettres depuis votre propre serveur vers Bramble ne se bloque plus.
- Lorsque « Demander avant chaque utilisation » est activé, le déverrouillage de Bramble n'autorise plus que la requête SSH affichée à l'écran.
- Si la modification de votre code d'urgence, de Touch ID, de Windows Hello ou de « Démarrer Bramble à l'ouverture de session » échoue, Bramble indique désormais pourquoi.
- Lorsque vous joignez un PDF créé avec LaTeX, Bramble supprime désormais aussi les noms de fichiers, les auteurs et les dates de ses figures.
- Correction d'un cas où un appareil attendait jusqu'à une heure les modifications après le déplacement de votre boîte aux lettres vers un autre serveur.
- Lorsque vous supprimez un appareil, vous pouvez aussi arrêter d'utiliser un serveur de boîte aux lettres ou d'alias e-mail géré par son propriétaire.
- Après la suppression d'un appareil, « Renouveler le secret » suggère désormais aussi de choisir un nouveau mot de passe maître.
- Diverses corrections et améliorations de l'interface.
