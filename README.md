# Scheddy — landing page

Pagina pubblica di Scheddy. È un sito statico: HTML, CSS e JavaScript, senza build e senza database.

- **Apri Scheddy** porta all'app: https://lexy0825.github.io/workout-manager/
- **Novità** legge le release del repo `Lexy0825/workout-manager` con l'API di GitHub.
- **Contatore**: conta i tocchi su "Apri Scheddy" con [Abacus](https://abacus.jasoncameron.dev) (gratis, senza account).

## Pubblicazione

La landing vive nel branch `landing` del repo `Lexy0825/workout-manager`, con i file nella radice del branch.

Il workflow `.github/workflows/pages.yml` (presente sul branch `main`) pubblica tutto con GitHub Pages:

- `main` → https://lexy0825.github.io/workout-manager/
- `landing` → https://lexy0825.github.io/workout-manager/homepage/

Su GitHub, in Settings → Pages, la sorgente deve essere **GitHub Actions**. Ogni push su `main` o `landing` ripubblica il sito.

La landing non fa parte della PWA: il service worker dell'app ignora le richieste sotto `/homepage/` e non le salva in cache.

## Numeri

- Il contatore conta i tocchi su "Apri Scheddy". Non è il numero di installazioni: il browser non le comunica.
- Per partire da un numero diverso, in `app.js` cambia `COUNTER_KEY` (es. `installs-2`).

## Personalizzare

- `APP_URL` in `app.js` è l'indirizzo dell'app.
- `REPO` in `app.js` è il repo da cui leggere le release.
