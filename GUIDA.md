# Guida: sito + pannello admin

Sito Next.js con pannello `/admin` per gestire prima/dopo, recensioni, pacchetti e attestati.
Database MySQL/MariaDB, foto caricate salvate su disco (cartella `uploads`, fuori da Git).

---

## 1. In locale (XAMPP)

1. Avvia **MySQL** dal pannello di XAMPP.
2. Database: in phpMyAdmin crea il database `rosario` (codifica `utf8mb4_unicode_ci`),
   aprilo → **Importa** → scegli `database/rosario.sql` → Esegui.
   *(Se il database esiste già con i dati, non serve rifarlo: reimportare cancella e ricrea le tabelle.)*
3. File `.env.local` nella cartella del progetto (non va su Git). Se manca, copia `.env.example` e compila:
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=rosario
   SESSION_SECRET=<stringa casuale di 64 caratteri>
   ADMIN_CODE=RV2026
   ```
   Per generare `SESSION_SECRET`:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Avvio:
   ```
   npm install
   npm run dev
   ```
   - Sito: http://localhost:3000
   - Pannello: http://localhost:3000/admin, codice `RV2026`

> Next permette **un solo** `npm run dev` per cartella. Per provare la versione di produzione in locale
> (`npm run build` + `npm start`) chiudi prima il dev server.

---

## 2. Su Plesk (dal pannello web)

### 2.1 Database
1. **Database → Aggiungi database**: scegli nome (es. `rosario_db`), utente e password. Annotali.
2. Clic su **phpMyAdmin** accanto al database → **Importa** → `database/rosario.sql` → Esegui.

### 2.2 Codice da GitHub
1. Nel dominio: **Git → Aggiungi repository**
   - Repository remoto: `https://github.com/G2al/rosario-vicario.git`
   - Ramo: `main`
   - Cartella di destinazione: `httpdocs`
   - Modalità di deploy: **Automatica**
2. Clic su **Pull/Deploy** la prima volta.

### 2.3 Cartella delle foto
Con **Gestione file** crea, *fuori* da `httpdocs`, la cartella `rosario-uploads`
(percorso tipo `/var/www/vhosts/TUODOMINIO/rosario-uploads`).
Così gli aggiornamenti da Git non toccano mai le foto caricate da Rosario.

### 2.4 File `.env`
Con **Gestione file**, dentro `httpdocs` crea il file `.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=<utente creato al punto 2.1>
DB_PASSWORD=<password creata al punto 2.1>
DB_NAME=<nome database creato al punto 2.1>
SESSION_SECRET=<stringa casuale di 64 caratteri, DIVERSA da quella locale>
ADMIN_CODE=<codice per il primo accesso di Rosario, minimo 6 caratteri>
UPLOAD_DIR=/var/www/vhosts/TUODOMINIO/rosario-uploads
```
> Il sito deve avere **HTTPS attivo** (SSL/TLS → Let's Encrypt). Se per qualche motivo gira senza HTTPS,
> aggiungi `COOKIE_SECURE=false`, altrimenti il login non resta attivo.

### 2.5 Node.js
Nel dominio: **Node.js**
| Campo | Valore |
|---|---|
| Versione Node.js | 22 o superiore (minimo 20.9) |
| Radice dell'applicazione | `/httpdocs` |
| Radice dei documenti | `/httpdocs/public` |
| Modalità dell'applicazione | `production` |
| File di avvio dell'applicazione | `server.js` |

> ⚠️ La radice dei documenti **deve** essere `/httpdocs/public`: se restasse `/httpdocs`,
> il file `.env` con le password sarebbe scaricabile da chiunque.

Poi, nell'ordine:
1. **Abilita Node.js** (se non è già attivo)
2. **NPM install**
3. **Esegui script** → `build` (1–2 minuti)
4. **Riavvia app**

### 2.6 Primo accesso
- Apri `https://TUODOMINIO/admin` ed entra con il codice messo in `ADMIN_CODE`.
- Vai su **Impostazioni** e cambia il codice. Da quel momento `ADMIN_CODE` non viene più usato
  (puoi anche toglierlo dal `.env`).

---

## 3. Su Plesk (via SSH) — alternativa completa

Sostituisci `TUODOMINIO`, utente/password/nome del database.
Il percorso di Node su Plesk è di solito `/opt/plesk/node/<versione>/bin`.

```bash
cd /var/www/vhosts/TUODOMINIO
export PATH=/opt/plesk/node/22/bin:$PATH

# codice (solo la prima volta; se httpdocs non è vuota, svuotala prima o clona altrove)
git clone https://github.com/G2al/rosario-vicario.git httpdocs
cd httpdocs

# cartella foto, fuori dal codice
mkdir -p ../rosario-uploads

# configurazione
cp .env.example .env
nano .env            # compila come al punto 2.4

# database (il database e l'utente vanno prima creati da Plesk → Database)
mysql -u UTENTE_DB -p NOME_DB < database/rosario.sql

# dipendenze + build
npm install
npm run build
```
Poi nel pannello **Node.js** imposta i campi del punto 2.5 e clic su **Riavvia app**.
Via SSH il riavvio si fa anche con: `mkdir -p tmp && touch tmp/restart.txt`

---

## 4. Aggiornare il sito dopo una modifica al codice

Dal PC:
```
git add -A
git commit -m "descrizione"
git push
```
Su Plesk: **Git → Pull** (o automatico) → **Node.js → NPM install → Esegui script `build` → Riavvia app**.

Via SSH:
```bash
cd /var/www/vhosts/TUODOMINIO/httpdocs
export PATH=/opt/plesk/node/22/bin:$PATH
git pull && npm install && npm run build && mkdir -p tmp && touch tmp/restart.txt
```
I contenuti gestiti dal pannello (database e foto in `rosario-uploads`) non vengono toccati.

---

## 5. Backup
- **Database**: Plesk → Database → Esporta dump (oppure `mysqldump -u UTENTE -p NOME_DB > backup.sql`).
- **Foto caricate**: la cartella `rosario-uploads`.

## 6. Problemi comuni
| Sintomo | Causa / soluzione |
|---|---|
| Il sito dà errore 500 | Dati del database errati nel `.env`, oppure build non eseguita |
| Il login torna sempre alla pagina del codice | Manca HTTPS → attivalo o metti `COOKIE_SECURE=false` |
| "Codice errato" al primo accesso | `ADMIN_CODE` mancante o più corto di 6 caratteri nel `.env` (poi Riavvia app) |
| Errore caricando foto grandi (413) | Plesk → Impostazioni Apache e nginx → aggiungi `client_max_body_size 50m;` nelle direttive nginx |
| Le modifiche al codice non si vedono | Dopo il pull serve sempre `build` + Riavvia app |
