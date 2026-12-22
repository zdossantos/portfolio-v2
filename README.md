# Portfolio v2

Astro génère l’accueil, la prestation Laravel et une page statique par projet. Les interactions utilisent TypeScript et les API du navigateur. Les styles sont en CSS et les logos des technologies viennent de Simple Icons.

## Développement

Utiliser Node.js 22 et pnpm 9.15.9.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Le site fonctionne avec les valeurs par défaut. Les variables publiques facultatives sont `PUBLIC_SITE_URL`, `PUBLIC_GA_ID` et `PUBLIC_GOOGLE_SITE_VERIFICATION`. Pour changer le domaine des pages et du sitemap, exporter `PUBLIC_SITE_URL` avant la compilation.

## Vérification

```sh
pnpm check
pnpm exec playwright install chromium webkit
pnpm test:e2e
```

Les tests compilent le site puis lancent Playwright sur Chromium aux formats ordinateur et mobile, ainsi que sur WebKit avec un profil iPhone 13. Pour examiner le résultat manuellement, lancer `pnpm build` puis `pnpm preview`.

## Référencement et audience

La page `/developpeur-laravel-freelance/` doit figurer dans le sitemap et dans `llms.txt`. Après une mise en ligne, contrôler la canonique retenue par Google sur les deux hôtes dans Search Console avant toute modification des redirections.

Avec `PUBLIC_GA_ID`, seuls les visiteurs de `https://www.zdossantos.fr` et `https://zdossantos.fr` peuvent activer la mesure en pied de page. Décocher la case désactive la mesure. Le choix reste propre à chaque origine. Les événements `click_email`, `click_malt` et `click_linkedin` distinguent les clics du pied de page et de la barre de liens via `placement`. Un clic indique une intention de contact. Pour compter les demandes reçues, les suivre séparément.

Pour vérifier la mesure localement, lancer `PUBLIC_GA_ID=G-TESTONLY pnpm test:e2e`. Playwright simule le domaine public et intercepte les requêtes Analytics.

## Images

Après modification des captures, lancer `node scripts/images.mjs` pour régénérer les variantes avec Sharp. Pour les images de partage, lancer `node scripts/share.mjs` pendant que la prévisualisation tourne sur le port 4321. Relancer ensuite `pnpm build` pour intégrer les fichiers générés.

## Contact

Pour toute question ou collaboration, vous pouvez me contacter à [zacharie21000@gmail.com](mailto:zacharie21000@gmail.com).

## Versions et déploiement

Les PR vers `main` passent les contrôles Astro et Playwright. Utiliser les Conventional Commits pour les changements destinés à une version, par exemple `feat: ajouter un projet` ou `fix: corriger la galerie`.

Sur `main`, Release Please ouvre ou actualise la PR de version. Sa fusion crée le tag et la release GitHub. Le workflow compile la révision de la release, teste le même dossier `dist` sur les trois profils Playwright, puis publie les fichiers modifiés à la racine de `production-static`. Cette branche publique doit contenir uniquement les fichiers du site. Si le contenu est identique, la version en ligne reste en place.

Coolify suit `production-static` en mode statique, avec Nginx et la racine `/`. Contrôler la fin du déploiement dans Coolify et le domaine public. En cas de problème, intervenir uniquement sur l’application Portfolio.

La variable GitHub Actions `PUBLIC_GA_ID` fournit l’identifiant public de mesure en production. Release Please utilise le jeton du dépôt par défaut, ou `RELEASE_PLEASE_TOKEN` si configuré.
