# Sources des images de la galerie

Les captures de Guide WAKFU et LectureRapide proviennent de compilations locales. Le PDF Voyage contient un texte de démonstration. Dofus Wanted et Life Game ont été capturés sur leurs sites publics. Portfolio v2 utilise une capture locale.

La vitrine de Mahasiah provient de `public/images/webpages/bgtest.jpg` dans le projet.

## Photographies d’ambiance

Les photos suivantes sont hébergées localement au format WebP. [Licence Unsplash](https://unsplash.com/license).

- [Fond de LectureRapide](https://images.unsplash.com/photo-1507842217343-583bb7270b66)
- [Fond de Dofus Wanted](https://images.unsplash.com/photo-1542751371-adc38448a05e)
- [Fond de Life Game](https://images.unsplash.com/photo-1518770660439-4636190af475)
- [Fond du portfolio v2](https://images.unsplash.com/photo-1517336714731-489689fd1ca8)

## Régénérer les visuels

Après modification des sources, lancer `node scripts/images.mjs` pour produire les variantes WebP et les fonds floutés de la galerie. Les originaux restent disponibles dans la visionneuse.

Pour actualiser les cartes de partage de 1200 × 630 pixels, lancer `pnpm build` puis `pnpm preview --port 4321`. Dans un deuxième terminal, exécuter `node scripts/share.mjs` avec Chromium installé pour Playwright. Vérifier les fichiers de `public/images/social` puis relancer `pnpm build`.
