<p align="center">
  <img src="./icons/icon-192.png" width="96" height="96" alt="Icona Scheddy">
</p>
<h1 align="center">
  <img src="./assets/readme-title.svg" height="56" alt="Scheddy">
</h1>
<p align="center"><em>Le tue schede palestra, sempre con te.</em></p>

Scheddy è una PWA leggera per consultare le schede della palestra. Non ha account, database o sincronizzazione: i dati restano sul dispositivo.

## Funzioni

- Schede colorate ed esercizi con serie, ripetizioni e recupero.
- Timer di recupero con anello di avanzamento.
- Installabile su iPhone e Android; funziona offline dopo il primo caricamento.
- Dati salvati in `localStorage`.

## Installazione

### iPhone

1. Apri il sito in **Safari**.
2. Tocca **Condividi**.
3. Scegli **Aggiungi alla schermata Home**.
4. Conferma con **Aggiungi**.

### Android

Apri in Chrome, tocca il menu ⋮ e scegli **Installa app**.

## Dati e privacy

Le schede sono salvate solo nel browser e sul dispositivo. Non vengono inviate a un server. Cancellando i dati del sito o l'app, i dati si perdono. La prima apertura richiede una connessione; dopo, l'app funziona offline.

## Avvio locale

Non serve una build. Servi la cartella con un server statico:

```bash
python -m http.server 5173 --bind 127.0.0.1
```

Apri `http://127.0.0.1:5173`.
