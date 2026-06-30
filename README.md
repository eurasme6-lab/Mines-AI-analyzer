# Mines AI Analyzer

Application web progressive (PWA) d'analyse statistique personnelle pour le jeu Mines. L'application n'effectue aucune action de jeu : elle analyse ton historique de parties saisies manuellement pour proposer des cases statistiquement plus sûres, calculées à partir de tes propres données.

**Version actuelle : 2.3.0**

## Fonctionnalités

- Grille 5×5 avec suggestion de cases sûres basée sur l'historique personnel
- Configuration du nombre de mines (1 à 8) et du nombre de cases suggérées
- Algorithme conservateur : priorité à la minimisation du risque plutôt qu'à la diversité
- Système anti-répétition : évite de reproposer des combinaisons trop proches des 20 dernières prédictions
- Historique détaillé de chaque partie : date, heure, mines, cases prédites, cases réelles, résultat, score de confiance
- Statistiques et graphiques de performance (taux de réussite, tendances, etc.)
- Export / import de l'historique au format JSON
- Fonctionne hors-ligne (PWA installable sur mobile et desktop)
- Aucune donnée envoyée à un serveur — tout reste en local (localStorage du navigateur)

## Structure du projet

```
mines-ai-analyzer/
├── index.html              Application complète (HTML + CSS + JS, fichier unique)
├── manifest.json            Manifeste PWA (nom, icônes, couleurs, mode d'affichage)
├── service-worker.js        Service Worker (cache hors-ligne, mise à jour automatique)
├── favicon.ico               Icône de favori (16/32/64 px)
├── icons/
│   ├── icon-192.png          Icône PWA 192×192 (PNG, maskable)
│   ├── icon-512.png          Icône PWA 512×512 (PNG, maskable)
│   ├── icon-192.svg          Icône PWA 192×192 (SVG, vectorielle)
│   └── icon-512.svg          Icône PWA 512×512 (SVG, vectorielle)
├── README.md                 Ce fichier
└── .gitignore                 Fichiers à exclure du dépôt Git
```

Aucun autre fichier n'est requis : il n'y a pas de dépendances externes, pas de build, pas de `package.json` — tout fonctionne en HTML/CSS/JS natif chargé directement par le navigateur (à l'exception des polices Google Fonts chargées via CDN).

## Installation locale

Aucune compilation n'est nécessaire. Pour tester en local, sers simplement le dossier avec un serveur HTTP statique (un Service Worker ne fonctionne pas en `file://`) :

```bash
# Avec Python
python3 -m http.server 8080

# Avec Node.js (npx)
npx serve .
```

Puis ouvre `http://localhost:8080` dans ton navigateur.

## Déploiement sur Netlify

1. Pousse ce dossier dans un dépôt GitHub.
2. Sur [netlify.com](https://netlify.com), clique sur **Add new site → Import an existing project**.
3. Connecte ton dépôt GitHub.
4. Build command : laisser vide. Publish directory : `.` (racine).
5. Déploie. Netlify détecte automatiquement le `netlify.toml` inclus, qui configure les bons en-têtes de cache pour `service-worker.js`.

## Déploiement sur Vercel

1. Pousse ce dossier dans un dépôt GitHub.
2. Sur [vercel.com](https://vercel.com), clique sur **Add New → Project**.
3. Importe ton dépôt GitHub.
4. Framework preset : **Other**. Build command : laisser vide. Output directory : `.` (racine).
5. Déploie. Le fichier `vercel.json` inclus configure les en-têtes de cache appropriés.

## Mise à jour de l'application

Le Service Worker utilise une stratégie *network-first* pour `index.html` : à chaque ouverture en ligne, la dernière version est automatiquement récupérée. Le numéro de version est visible dans l'onglet **Statistiques** de l'application, avec un bouton "Vérifier mise à jour".

Lors d'une mise à jour des fichiers du projet, pense à incrémenter la constante `VERSION` dans `service-worker.js` et `APP_VERSION` dans `index.html` afin que le cache soit correctement invalidé.

## Confidentialité

Toutes les données (historique de parties, statistiques) sont stockées exclusivement dans le `localStorage` du navigateur de l'utilisateur. Rien n'est transmis à un serveur externe.

## Licence

Projet personnel — usage libre.
