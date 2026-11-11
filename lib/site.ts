// Testi fissi del sito. Prima/dopo, recensioni, pacchetti e attestati invece
// stanno nel database e si gestiscono dal pannello /admin (vedi lib/content.ts).

export const site = {
  name: "Rosario Vicario",
  role: "Personal Trainer",
  gym: "Golden Village",
  city: "Sant'Antimo",
  area: "Sant'Antimo (NA)",
  phoneDisplay: "+39 334 822 2793",
  whatsappNumber: "393348222793",
  email: "rosariovicario04@gmail.com",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Golden+Village+Sant%27Antimo",
  // Da compilare quando arrivano gli URL: finché sono null i link non vengono mostrati.
  instagram: null as string | null,
  tiktok: null as string | null,
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const defaultMessage =
  "Ciao Rosario! Ho visto il tuo sito e vorrei qualche informazione sui tuoi percorsi.";

export const navLinks = [
  { href: "#chi-sono", label: "Chi sono" },
  { href: "#percorso", label: "Percorso" },
  { href: "#risultati", label: "Risultati" },
  { href: "#recensioni", label: "Recensioni" },
  { href: "#pacchetti", label: "Pacchetti" },
  { href: "#faq", label: "FAQ" },
];

export const steps = [
  {
    title: "Anamnesi e misurazioni",
    text: "Raccolgo i tuoi dati e prendo le misure antropometriche. Partiamo da numeri veri, non da impressioni.",
  },
  {
    title: "Programma su misura",
    text: "Costruisco l'allenamento sui tuoi obiettivi, sul tuo livello e sul tempo che hai a disposizione.",
  },
  {
    title: "3 sessioni one-to-one a settimana",
    text: "60–75 minuti con me accanto: tecnica corretta, carichi giusti, progressione costante.",
  },
  {
    title: "Un 4° allenamento, se serve",
    text: "Quando ha senso aggiungiamo una sessione. Gli orari li organizzo io, con la massima flessibilità.",
  },
  {
    title: "Nutrizione, se vuoi",
    text: "Puoi integrare il percorso con un piano alimentare redatto da un nutrizionista. È un servizio esterno, con costo aggiuntivo.",
  },
];

export const pricingTabs = {
  singolo: { label: "Singolo", intro: "Il percorso completo, solo tu e io." },
  coppia: { label: "Coppia", intro: "Lo stesso percorso, in due. Il prezzo a persona scende." },
  coaching: { label: "Coaching", intro: "Ti alleni in autonomia, anche a distanza, con la mia scheda e i miei check." },
};

export const faqs = [
  {
    q: "Devo essere già allenato per iniziare?",
    a: "No. Il programma parte dal tuo livello di oggi: per questo il primo passo è sempre l'anamnesi con le misurazioni.",
  },
  {
    q: "Dove ci alleniamo?",
    a: "Alla Golden Village di Sant'Antimo. Se sei lontano c'è il Coaching: scheda personalizzata e check periodici, online o dal vivo.",
  },
  {
    q: "Quanto dura una sessione?",
    a: "Tra 60 e 75 minuti, sempre con me accanto a seguire tecnica e carichi.",
  },
  {
    q: "Posso pagare a rate?",
    a: "Sì. I pacchetti da 3 mesi si possono dividere in 2 rate mensili.",
  },
  {
    q: "Il piano alimentare è incluso?",
    a: "No, ma puoi aggiungerlo: lo redige un nutrizionista, come servizio esterno con un costo a parte.",
  },
  {
    q: "Possiamo allenarci in due?",
    a: "Sì, c'è il percorso di coppia: vi allenate insieme, vi motivate a vicenda e il prezzo a persona scende.",
  },
  {
    q: "Che differenza c'è tra Coaching Basic e Completo?",
    a: "Entrambi includono la scheda personalizzata spiegata nel dettaglio e i check periodici per 6–8 settimane. Il Completo aggiunge un allenamento one-to-one con me.",
  },
  {
    q: "Come si comincia?",
    a: "Scrivimi su WhatsApp. Ti rispondo io, capiamo insieme il tuo obiettivo e scegliamo il percorso giusto.",
  },
];
