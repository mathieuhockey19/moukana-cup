# Inscriptions Moukana Cup 2027

1. Dans Moukana2027, ouvrir **Extensions → Apps Script**, copier le contenu de `inscriptions.gs` dans un fichier de script et ajouter le service avancé **Google Sheets API** dans **Services**.
2. Dans les paramètres du projet Apps Script, ajouter la propriété de script `INSCRIPTIONS_SECRET` avec une valeur aléatoire longue. Déployer l’application Web avec exécution en tant que propriétaire et accès **Tout le monde**. L’adresse de déploiement se termine par `/exec`.
3. Dans les paramètres du projet Cloudflare Pages, ajouter `INSCRIPTIONS_GOOGLE_URL` avec cette adresse et `INSCRIPTIONS_SECRET` comme secret avec la même valeur. Les fonctions Pages se trouvent dans `functions/` à la racine du dépôt. Le dossier de sortie du site est `public`.
4. Configurer ces variables sur un déploiement de prévisualisation et y définir `INSCRIPTIONS_OUVERTES=true`. Tester une demande reconnaissable avec un joueur, puis vérifier les deux lignes liées par leur ID dans Moukana2027. Retirer les lignes de test. Vérifier également l’envoi d’une équipe sans liste de joueurs.
5. Pour ouvrir les inscriptions, définir `INSCRIPTIONS_OUVERTES=true` dans l’environnement de production et redéployer. La feuille doit rester privée, avec accès réservé aux organisateurs.
