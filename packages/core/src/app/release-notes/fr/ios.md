---
version: 1.39.0
---

L'heure de la dernière synchronisation est exacte lorsque vous utilisez la boîte aux lettres.

- L'heure de la dernière synchronisation prend désormais en compte la boîte aux lettres, et non seulement les synchronisations directes entre appareils.
- Désactiver puis réactiver la boîte aux lettres ne perd plus les modifications effectuées entre-temps.
- Faites glisser les sites web d'une connexion dans l'ordre de votre choix.
- Choisissez où Bramble propose un identifiant, pour chacun de ses sites web : partout sur le site, sur un seul hôte, ou jamais. Touchez l'engrenage à côté du site web.
- Un identifiant enregistré pour accounts.example.com s'affiche désormais aussi sur shop.example.com et sur le reste d'example.com.
- Un nouvel élément s'ouvre désormais après son enregistrement, pour que vous puissiez en copier les informations aussitôt.
- Après avoir verrouillé Bramble, le remplissage automatique vous demande toujours de le déverrouiller à nouveau.
- Enregistrez le site web d'un identifiant sans saisir https://.
- Bramble efface désormais un code d'urgence copié du presse-papiers après le délai défini dans les paramètres.
- Une adresse de site web longue dans un identifiant affiche désormais toujours le nom du site en entier.
- L'importation depuis une autre application pendant qu'« Importer » est ouvert demande désormais quel coffre-fort utiliser.
- Les suggestions de clavier et les vérifications de fuites sont désormais définies pour chaque coffre-fort.
- Les vérifications de fuites hebdomadaires sont désormais réparties dans le temps.
- L'arrêt de la synchronisation sur un appareil demande désormais votre mot de passe maître.
- Bramble vous avertit désormais avant d'enregistrer un mot de passe pour un serveur de sauvegarde à une adresse http://, qui n'est pas chiffrée.
- Si l'enregistrement d'une nouvelle clé de passe dans votre coffre-fort échoue, Bramble réessaie plus tard au lieu de la perdre.
- Une clé de sécurité que vous ajoutez sur un appareil déverrouille désormais votre coffre-fort sur tous vos appareils synchronisés.
- Les clés de sécurité qui déverrouillent Bramble sont mieux protégées. Les plus anciennes fonctionnent toujours. Pour en remplacer une, choisissez « Ajouter à nouveau » dans Paramètres → Sécurité.
- Ajouter un appareil est plus simple : choisissez Téléphone ou Ordinateur, puis suivez trois étapes.
- « Ajouter un coffre » demande désormais d'abord s'il faut créer un coffre, rejoindre un appareil, ou restaurer ou importer.
- Le changement de la clé d'un coffre-fort avec « Renouveler le secret » ou « Associer à nouveau » pendant que Bramble enregistre ou synchronise ne masque plus d'éléments et n'endommage plus de pièces jointes.
- Un PDF endommagé que vous joignez est désormais conservé tel quel. Auparavant, le nettoyage de ses métadonnées pouvait laisser une page ou une image vide.
- Correction d'un cas où la suppression d'un appareil n'était pas transmise à vos autres appareils.
- Le transfert de votre boîte aux lettres depuis votre propre serveur vers Bramble ne se bloque plus.
- Lorsque vous joignez un PDF créé avec LaTeX, Bramble supprime désormais aussi les noms de fichiers, les auteurs et les dates de ses figures.
- Correction d'un cas où un appareil attendait jusqu'à une heure les modifications après le déplacement de votre boîte aux lettres vers un autre serveur.
- Avec «Jusqu'à la fermeture de l'application», le remplissage automatique se verrouille désormais avec l'application. Le redémarrage de votre téléphone le verrouille aussi, quel que soit le délai d'expiration.
- Lorsque vous supprimez un appareil, vous pouvez aussi arrêter d'utiliser un serveur de boîte aux lettres ou d'alias e-mail géré par son propriétaire.
- Quand vous retirez l'appareil d'une autre personne, Bramble aide désormais à changer la clé du coffre-fort et le mot de passe principal.
- Les sauvegardes ne s'interrompent plus quand vous changez la clé d'un coffre-fort avec « Renouveler le secret » ou « Associer à nouveau ». Si les vôtres se sont interrompues, « Paramètres » → « Sauvegardes » redemande désormais les identifiants de la sauvegarde.
- Donner à un élément l'icône qu'un autre élément de votre coffre-fort utilise déjà.
- Les nouvelles sauvegardes Fastmail n'échouent plus avec une erreur 409. Si c'est le cas pour la vôtre, modifiez son URL du serveur en https://myfiles.fastmail.com.
- Diverses corrections et améliorations de l'interface.
