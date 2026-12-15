<p align="center">
  <img src="./icons/icon-192.png" width="96" height="96" alt="Icona Scheddy">
</p>
<h1 align="center">
  <img src="./assets/readme-title.svg" height="56" alt="Scheddy">
</h1>

<p align="center">
  <a href="https://lexy0825.github.io/workout-manager/"><strong>Apri Scheddy →</strong></a><br>
  <a href="https://lexy0825.github.io/workout-manager/">https://lexy0825.github.io/workout-manager/</a>
</p>

<p align="center"><em>Le tue schede palestra, sempre con te.</em></p>

Scheddy è una PWA leggera per consultare le schede della palestra. Non ha account, database o sincronizzazione: i dati restano sul dispositivo.

## Funzioni

- Schede con esercizi di pesi (serie, ripetizioni, recupero) e di corsa (distanza, tempo massimo facoltativo).
- Tasto **Fatto n/N** sotto ogni esercizio per segnare le serie fatte.
- Timer di recupero con anello di avanzamento; per la corsa conta il tempo massimo.
- Tocca il peso in alto nella home per cambiare il colore principale dell'app.
- Installabile su iPhone e Android; funziona offline dopo il primo caricamento.
- Dati salvati in `localStorage`; ogni modifica lascia una copia automatica in una parte dedicata dello storage.
- Tasto di condivisione in fondo alla home: crea un link con dentro le schede, senza server.

## Installazione

### iPhone

1. Apri il sito in **Safari**.
2. Tocca **Condividi**.
3. Scegli **Aggiungi alla schermata Home**.
4. Conferma con **Aggiungi**.

### Android

Apri in Chrome: in cima alla home compare il tasto **Installa Scheddy**. Toccalo e conferma nel riquadro. In alternativa, menu ⋮ → **Installa app**.

Il tasto compare solo quando il browser permette l'installazione. Dentro l'app installata non compare più, perché il browser non manda più l'evento di installazione e in più il codice controlla che l'app non sia già in modalità app (finestra senza barra del browser).

## Aggiornamenti

L'app prende sempre la versione più recente quando è online: il service worker usa prima la rete e tiene la copia in cache solo per l'uso offline. Le schede restano salvate nel browser e non si perdono con un aggiornamento.

Non devi reinstallare nulla: chiudi e riapri l'app per avere le modifiche. Se l'app era già aperta, si ricarica da sola quando trova la versione nuova.

L'icona sulla schermata Home è uno scatto fatto al momento dell'installazione e non si aggiorna da sola. Per cambiarla, togli l'icona e aggiungila di nuovo.

## Dati e privacy

Le schede sono salvate solo nel browser e sul dispositivo. Non vengono inviate a un server. Ogni modifica aggiorna una copia automatica nella stessa memoria del telefono. Se cancelli i dati del sito o l'app, i dati si perdono comunque: in quel caso non c'è più nulla da recuperare.

## Portare le schede su un altro telefono

1. Nella home tocca il tasto di condivisione (accanto a quello di ricarica).
2. Scegli dove mandare il link (messaggi, note, email). Se l'app non può condividerlo, compare il link da copiare.
3. Apri il link sull'altro telefono. Scheddy chiede se aggiungere le schede: rispondi di sì.

Il link contiene le schede compresse e non ha bisogno di nessun server. Resta corto per poche schede: con 3 schede da 5 esercizi sono circa 240 caratteri.

## Avvio locale

Non serve una build. Servi la cartella con un server statico:

```bash
python -m http.server 5173 --bind 127.0.0.1
```

Apri `http://127.0.0.1:5173`.

## Pubblicazione

Il sito è pubblicato con GitHub Pages tramite il workflow `.github/workflows/pages.yml`:

- il branch `main` (questa app) va alla radice: https://lexy0825.github.io/workout-manager/
- il branch `landing` (landing page) va in `/homepage/`: https://lexy0825.github.io/workout-manager/homepage/

Su GitHub, in Settings → Pages, la sorgente deve essere **GitHub Actions**. Ogni push su `main` o `landing` ripubblica il sito.

La landing non entra nella PWA: il service worker ignora le richieste sotto `/homepage/` e non le salva in cache.
