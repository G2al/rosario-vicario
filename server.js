// File di avvio per Plesk (Node.js / Passenger): avvia il sito già compilato con `npm run build`.
// Delega al server ufficiale di Next (`next start`), che gestisce correttamente pagine,
// server actions del pannello e file statici. Passenger intercetta listen() e assegna lui
// la porta; PORT serve solo per provarlo in locale.
process.env.NODE_ENV = "production";

const nextBin = require.resolve("next/dist/bin/next");
process.argv = [process.argv[0], nextBin, "start", "--port", process.env.PORT || "3000"];

require(nextBin);
