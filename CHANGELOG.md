# portfolio-v2

## [2.3.0](https://github.com/zdossantos/portfolio-v2/compare/v2.2.0...v2.3.0) (2026-12-22)


### Features

* présenter les prestations Laravel et mesurer les contacts du portfolio ([#77](https://github.com/zdossantos/portfolio-v2/issues/77)) ([706008d](https://github.com/zdossantos/portfolio-v2/commit/706008d2275d8d022b02360e04a07c684fbdc924))

## [2.2.0](https://github.com/zdossantos/portfolio-v2/compare/v2.1.1...v2.2.0) (2026-12-15)


### Features

* suivre le thème système et proposer les modes clair et sombre ([#75](https://github.com/zdossantos/portfolio-v2/issues/75)) ([f53a63b](https://github.com/zdossantos/portfolio-v2/commit/f53a63b66abea4af875bf68162c056287d84d3bd))

## [2.1.1](https://github.com/zdossantos/portfolio-v2/compare/v2.1.0...v2.1.1) (2026-12-15)


### Bug Fixes

* stabiliser les maquettes mobile et PC et restaurer le Memoji ([#73](https://github.com/zdossantos/portfolio-v2/issues/73)) ([94b2c6a](https://github.com/zdossantos/portfolio-v2/commit/94b2c6acf1c14ef8b0e3340216701e55a9571632))

## [2.1.0](https://github.com/zdossantos/portfolio-v2/compare/v2.0.0...v2.1.0) (2026-12-15)


### Features

* add analytics seo and github favicon ([51eae14](https://github.com/zdossantos/portfolio-v2/commit/51eae1450189be4db8623b338ed0c64f414a92c9))
* add Playwright E2E tests and GitHub Actions workflow ([c50ee22](https://github.com/zdossantos/portfolio-v2/commit/c50ee226e7401a90fec4c72a65f54657b11e4c47))
* publier le portfolio statique avec Release Please ([#71](https://github.com/zdossantos/portfolio-v2/issues/71)) ([692cded](https://github.com/zdossantos/portfolio-v2/commit/692cded86c31a83129ee1d82e164e03c3367deb8))


### Bug Fixes

* add packageManager field to package.json to fix pnpm version detection in CI ([3987137](https://github.com/zdossantos/portfolio-v2/commit/398713779d102a699a2aa0f9b2fce6c98d3d52f6))
* add packages field to pnpm-workspace.yaml to fix pnpm store path error in CI ([7e7fa36](https://github.com/zdossantos/portfolio-v2/commit/7e7fa36f41de9c77ab2c8ee1e3939b2598128133))
* address review feedback on playwright config, CI workflow, and navigation tests ([f752fce](https://github.com/zdossantos/portfolio-v2/commit/f752fce8d488fee2bd6f1ab191e9e5dbe2fbbcf3))
* **ci:** remove pnpm version conflict and sync lockfile ([1839425](https://github.com/zdossantos/portfolio-v2/commit/18394259f1838fb3b3b53066155df044b204bbe4))
* harden changesets workflow automation ([ae879d1](https://github.com/zdossantos/portfolio-v2/commit/ae879d1fec00d365351fe2b7c5380455ae66272f))
* pin @tailwindcss/vite and tailwindcss to 4.2.4 to fix deployment crash ([2966262](https://github.com/zdossantos/portfolio-v2/commit/296626252b239c48917e2d311df1c753d19f671e))
* pin vite to ~7.3.6 via overrides to fix @tailwindcss/vite crash on deployment ([3dba5a0](https://github.com/zdossantos/portfolio-v2/commit/3dba5a082ada1f76f1e9c5b98b1ba6a9c558565d))
* remove invalid pnpm workspace config ([04a5968](https://github.com/zdossantos/portfolio-v2/commit/04a5968a38069d4335c17fbefec17b171358915c))
* resolve merge conflicts with main branch ([59ab1f3](https://github.com/zdossantos/portfolio-v2/commit/59ab1f342495424cc16c17b9862719e306baca40))
* resolve merge conflicts with main branch ([38970c5](https://github.com/zdossantos/portfolio-v2/commit/38970c5575b0dca1384fb49291a8b6e82bf23184))
* update release workflow token handling ([8f525c4](https://github.com/zdossantos/portfolio-v2/commit/8f525c420d153d8e2ad6f2e2ec04b3880c010f3f))

## 0.0.3

### Patch Changes

- e785dc6: Create github-release.yml (#54)

## 0.0.2

### Patch Changes

- 463fb46: Align canonical SEO metadata with the `www` production domain and generate canonical URLs from the current page path.
- 33efcd6: Fix release workflow PR creation from develop to main (#48)
- 419f404: Update release.yml (#49)
- ec89dcc: Update release.yml (#50)
- 23fa3c1: Update release.yml (#52)
