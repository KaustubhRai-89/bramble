---
version: 0.31.0
---

L'ora dell'ultima sincronizzazione è corretta quando si utilizza la casella.

- L'ora dell'ultima sincronizzazione tiene ora conto anche della casella, non solo delle sincronizzazioni dirette tra dispositivi.
- Disattivare e riattivare la casella non fa più perdere le modifiche effettuate nel frattempo.
- Trascini i siti web di un accesso nell'ordine che desidera.
- Scelga dove Bramble propone un accesso, per ciascuno dei suoi siti web: ovunque sul sito, su un solo host o mai. Faccia clic sull'ingranaggio accanto al sito web.
- Su Mac e Windows, consenta gli screenshot per 10 minuti dall'icona di Bramble nella barra dei menu o nell'area di notifica, quando la condivisione dello schermo nasconde la finestra.
- Un accesso salvato per accounts.example.com ora compare anche su shop.example.com e sul resto di example.com.
- Un nuovo elemento ora si apre dopo il salvataggio, così può copiarne subito i dati.
- Salvi il sito web di un accesso senza digitare https://.
- Bramble ora cancella dagli appunti un codice di emergenza copiato, dopo il tempo impostato in Impostazioni.
- In un accesso, un indirizzo di sito web molto lungo mostra ora sempre il nome completo del sito.
- La copia temporanea di un allegato che ha aperto viene ora eliminata quando la sua cassaforte si blocca, anche con la finestra di Bramble chiusa.
- Chiudere la finestra di Connect ora annulla un collegamento al browser ancora in corso.
- Su Linux, dopo il passaggio a un'altra cassaforte, il lettore di impronte digitali ora sblocca quella cassaforte e non quella precedente.
- Su Windows, i moduli di Bramble non suggeriscono più ciò che vi aveva digitato in precedenza e ora quelle vecchie proposte sono state eliminate.
- I controlli delle violazioni e, su un Mac, i suggerimenti AutoFill sono ora impostati per ciascuna cassaforte.
- I controlli settimanali delle violazioni sono ora distribuiti nel tempo.
- Interrompere la sincronizzazione su un dispositivo ora richiede la password principale.
- Bramble ora avverte prima di salvare una password per un server di backup a un indirizzo http://, che non è cifrato.
- Se il salvataggio di una nuova chiave di accesso nella cassaforte non riesce, ora Bramble riprova più tardi invece di perderla.
- Una chiave di sicurezza che aggiunge su un dispositivo ora sblocca la sua cassaforte su tutti i dispositivi sincronizzati.
- Le chiavi di sicurezza che sbloccano Bramble sono più protette. Quelle più vecchie funzionano ancora. Per sostituirne una, scelga «Aggiungere di nuovo» in Impostazioni → Sicurezza.
- Un backup pianificato che non è stato possibile inviare non viene più mostrato come eseguito. Bramble ora indica il motivo e riprova.
- La modifica della chiave di una cassaforte con “Ruotare segreto” o “Abbinare di nuovo” mentre Bramble sta salvando o sincronizzando non nasconde più gli elementi né danneggia gli allegati.
- Ora un PDF danneggiato che allega viene conservato così com'è. In precedenza, la rimozione dei suoi metadati poteva lasciare una pagina o un'immagine vuota.
- Risolto un caso in cui la rimozione di un dispositivo non raggiungeva gli altri dispositivi.
- Dopo lo sblocco, Bramble ora chiede conferma prima che un server raggiunto con ssh -A usi le sue chiavi SSH, a meno che la schermata di sblocco non ne abbia già mostrato il nome.
- Il trasferimento della casella dal suo server a quello di Bramble non si blocca più.
- Con «Chiedere prima di ogni utilizzo» attivo, lo sblocco di Bramble ora consente solo la richiesta SSH visualizzata sullo schermo.
- Se la modifica del codice di emergenza, di Touch ID, di Windows Hello o di «Avviare Bramble all'accesso» non riesce, Bramble ora indica il motivo.
- Quando allega un PDF creato con LaTeX, Bramble ora rimuove anche i nomi dei file, gli autori e le date delle figure che contiene.
- Risolto un caso in cui un dispositivo attendeva fino a un'ora le modifiche dopo lo spostamento della sua casella su un altro server.
- Quando rimuove un dispositivo, può anche smettere di usare un server della casella o degli alias email gestito dal suo proprietario.
- Dopo la rimozione di un dispositivo, “Ruotare segreto” ora suggerisce anche di scegliere una nuova password principale.
- Diverse correzioni e miglioramenti dell'interfaccia.
