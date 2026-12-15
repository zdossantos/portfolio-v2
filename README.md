# Portfolio v2

Astro génère l’accueil et une page statique par projet. Les interactions utilisent TypeScript et les API du navigateur. Les styles sont en CSS et les logos des technologies viennent de Simple Icons.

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

## Images

Après modification des captures, lancer `node scripts/images.mjs` pour régénérer les variantes avec Sharp. Pour les images de partage, lancer `node scripts/share.mjs` pendant que la prévisualisation tourne sur le port 4321. Relancer ensuite `pnpm build` pour intégrer les fichiers générés.

## Contact

Pour toute question ou collaboration, vous pouvez me contacter à [zacharie21000@gmail.com](mailto:zacharie21000@gmail.com).
