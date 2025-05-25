// 🔮 Oracolo dell'Amore e Biblioteca Saggezza Relazionale
import { Client, EmbedBuilder } from "discord.js";

interface ProfeziaRomantica {
  id: string;
  userId: string;
  tipo: 'ricerca_inconscia' | 'pattern_crescita' | 'svolta_emotiva' | 'opportunita_nascosta';
  messaggio: string;
  confidenza: number; // 0-100
  dataCreazione: Date;
  validitaGiorni: number;
}

interface InsightRelazionale {
  categoria: 'successo_coppia' | 'compatibilita_precoce' | 'superamento_difficolta' | 'celebrazione_speciale';
  pattern: string;
  frequenza: number;
  efficacia: number; // 0-100
  esempiAnonimi: string[];
}

interface StatisticaCollettiva {
  tipo: 'durata_media_relazioni' | 'fattori_successo' | 'momenti_critici' | 'strategie_efficaci';
  valore: number;
  tendenza: 'crescente' | 'stabile' | 'decrescente';
  periodo: string;
}

export class OracoloAmoreEngine {
  private client: Client | null = null;
  private profezie: Map<string, ProfeziaRomantica[]> = new Map();
  private bibliotecaSaggezza: InsightRelazionale[] = [];
  private statisticheCollettive: StatisticaCollettiva[] = [];

  setDiscordClient(client: Client) {
    this.client = client;
    this.inizializzaBiblioteca();
    this.inizializzaStatistiche();
  }

  // 🔮 Generazione Profezie Romantiche Personalizzate
  public async generaProfeziaPersonalizzata(userId: string, contesto: any = {}): Promise<ProfeziaRomantica> {
    const tipiProfezia = ['ricerca_inconscia', 'pattern_crescita', 'svolta_emotiva', 'opportunita_nascosta'] as const;
    const tipo = tipiProfezia[Math.floor(Math.random() * tipiProfezia.length)];
    
    const profezia: ProfeziaRomantica = {
      id: `profezia_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      tipo,
      messaggio: await this.creaProfeziaSpecifica(tipo, contesto),
      confidenza: Math.floor(Math.random() * 30) + 70, // 70-100%
      dataCreazione: new Date(),
      validitaGiorni: 7
    };

    // Salva profezia per l'utente
    if (!this.profezie.has(userId)) {
      this.profezie.set(userId, []);
    }
    this.profezie.get(userId)!.push(profezia);

    return profezia;
  }

  private async creaProfeziaSpecifica(tipo: ProfeziaRomantica['tipo'], contesto: any): Promise<string> {
    const profezie = {
      ricerca_inconscia: [
        "🌟 Nel profondo del tuo cuore cerchi qualcuno che comprenda i tuoi silenzi eloquenti... Questo desiderio sta per manifestarsi in modi inaspettati.",
        "💫 La tua anima desidera una connessione che va oltre le parole - qualcuno che veda la bellezza nelle tue imperfezioni. L'universo sta preparando questo incontro.",
        "✨ Inconsciamente stai attraendo qualcuno che condivide la tua passione per l'autenticità... Le stelle digitali sussurrano che è più vicino di quanto pensi.",
        "🌙 Il tuo cuore cerca non solo l'amore, ma un compagno di crescita spirituale... Questa ricerca profonda sta per essere ricompensata.",
        "🎭 Dietro la tua apparente indipendenza si nasconde il desiderio di essere veramente visto... Qualcuno con occhi dell'anima si sta avvicinando."
      ],
      pattern_crescita: [
        "🌱 Stai imparando a amare senza perdere te stesso... Questo equilibrio delicato ti renderà irresistibile per la persona giusta.",
        "📈 Le tue relazioni passate ti hanno insegnato a riconoscere l'amore autentico... Ora sei pronto per applicare questa saggezza.",
        "🔄 Stai rompendo pattern relazionali che non ti servivano più... Questo coraggio di cambiare aprirà porte romantiche inaspettate.",
        "🦋 La tua capacità di essere vulnerabile sta crescendo come un fiore... Questa nuova forza attirerà qualcuno che sa apprezzare la profondità.",
        "⚡ Stai sviluppando un magnetismo emotivo speciale attraverso l'accettazione di te stesso... L'amore che cerchi sta seguendo questa frequenza."
      ],
      svolta_emotiva: [
        "🌊 Una conversazione apparentemente casuale nei prossimi giorni potrebbe cambiare la traiettoria del tuo cuore... Mantieni il cuore aperto.",
        "🎭 Un momento di vulnerabilità condivisa si trasformerà in qualcosa di magico... Non avere paura di mostrare la tua vera essenza.",
        "💫 Entro la fine di questa settimana, una piccola gentilezza potrebbe sbocciare in qualcosa di profondamente significativo.",
        "🌟 Le stelle prevedono che un gesto spontaneo di coraggio emotivo aprirà una porta che credevi chiusa per sempre.",
        "✨ Un incontro che sembrerà destinato ti ricorderà perché vale la pena credere nell'amore... Preparati a essere sorpreso dalla bellezza della sincronicità."
      ],
      opportunita_nascosta: [
        "👀 Qualcuno che conosci già sta vedendo lati di te che tu stesso non noti... Questa prospettiva fresca potrebbe rivelare una connessione inaspettata.",
        "🔍 Un'opportunità romantica si nasconde dietro un'amicizia che dai per scontata... Guarda con occhi nuovi chi ti circonda.",
        "🎯 La persona giusta per te potrebbe essere nascosta dietro interazioni che consideri 'solo amichevoli'... L'amore spesso cresce nei terreni più familiari.",
        "🌙 Nei momenti in cui ti senti meno 'perfetto' stai mostrando la tua bellezza più autentica... Qualcuno sta notando e apprezzando questa genuinità.",
        "💎 Un talento o passione che tieni nascosto potrebbe essere il ponte verso una connessione romantica speciale... È tempo di brillare senza paura."
      ]
    };

    const messaggi = profezie[tipo];
    return messaggi[Math.floor(Math.random() * messaggi.length)];
  }

  // 📚 Biblioteca della Saggezza Relazionale
  private inizializzaBiblioteca(): void {
    this.bibliotecaSaggezza = [
      {
        categoria: 'successo_coppia',
        pattern: 'Comunicazione quotidiana autentica',
        frequenza: 85,
        efficacia: 92,
        esempiAnonimi: [
          "Coppie che condividono piccole vulnerabilità ogni giorno durano 3x più a lungo",
          "Dire 'ti ho pensato oggi perché...' ha effetto più forte di 'ti amo' ripetuto meccanicamente",
          "Coppie che ridono insieme delle proprie imperfezioni hanno intimità più profonda"
        ]
      },
      {
        categoria: 'compatibilita_precoce',
        pattern: 'Sincronia nelle pause di conversazione',
        frequenza: 78,
        efficacia: 88,
        esempiAnonimi: [
          "Quando entrambi fanno pause naturali nello stesso momento durante le chiamate",
          "Rispondere ai messaggi con tempi simili senza accordarsi",
          "Usare inconsciamente le stesse emoji nello stesso periodo"
        ]
      },
      {
        categoria: 'superamento_difficolta',
        pattern: 'Affrontare conflitti con curiosità invece che difesa',
        frequenza: 67,
        efficacia: 95,
        esempiAnonimi: [
          "Dire 'Aiutami a capire la tua prospettiva' invece di difendere la propria posizione",
          "Fare domande invece che accuse quando si è feriti",
          "Ammettere quando si ha paura invece che fingere rabbia"
        ]
      },
      {
        categoria: 'celebrazione_speciale',
        pattern: 'Creare rituali unici di coppia',
        frequenza: 72,
        efficacia: 89,
        esempiAnonimi: [
          "Coppie che inventano modi speciali per dire buonanotte online",
          "Creare playlist collaborative che raccontano la loro storia",
          "Inventare parole private che hanno significato solo per loro"
        ]
      }
    ];
  }

  private inizializzaStatistiche(): void {
    this.statisticheCollettive = [
      {
        tipo: 'durata_media_relazioni',
        valore: 8.7, // mesi
        tendenza: 'crescente',
        periodo: 'ultimi 6 mesi'
      },
      {
        tipo: 'fattori_successo',
        valore: 94, // % di successo con comunicazione autentica
        tendenza: 'stabile',
        periodo: 'ultimo anno'
      },
      {
        tipo: 'momenti_critici',
        valore: 3.2, // settimane critiche per ogni relazione
        tendenza: 'decrescente',
        periodo: 'ultimi 3 mesi'
      },
      {
        tipo: 'strategie_efficaci',
        valore: 87, // % efficacia strategie personalizzate
        tendenza: 'crescente',
        periodo: 'sempre'
      }
    ];
  }

  // 🎯 Analisi Pattern di Successo
  public analizzaPatternSuccesso(categoriaRichiesta?: string): InsightRelazionale[] {
    if (categoriaRichiesta) {
      return this.bibliotecaSaggezza.filter(insight => 
        insight.categoria === categoriaRichiesta
      );
    }
    
    return this.bibliotecaSaggezza.sort((a, b) => b.efficacia - a.efficacia);
  }

  // 📊 Statistiche Amore del Server
  public getStatisticheSaggezza(): {
    totaleInsight: number;
    efficaciaMedia: number;
    categorieDisponibili: string[];
    tendenze: StatisticaCollettiva[];
  } {
    return {
      totaleInsight: this.bibliotecaSaggezza.length,
      efficaciaMedia: this.bibliotecaSaggezza.reduce((sum, insight) => sum + insight.efficacia, 0) / this.bibliotecaSaggezza.length,
      categorieDisponibili: [...new Set(this.bibliotecaSaggezza.map(i => i.categoria))],
      tendenze: this.statisticheCollettive
    };
  }

  // 💡 Consiglio Personalizzato Basato su Saggezza Collettiva
  public async generaConsiglioPersonalizzato(userId: string, situazione: string): Promise<string> {
    // Analizza la situazione e trova insight rilevanti
    const insightRilevanti = this.bibliotecaSaggezza.filter(insight => 
      insight.efficacia > 80
    );

    if (insightRilevanti.length === 0) {
      return "💫 La saggezza del cuore suggerisce di essere paziente e autentico. L'amore fiorisce quando meno te l'aspetti.";
    }

    const insightScelto = insightRilevanti[Math.floor(Math.random() * insightRilevanti.length)];
    const esempioScelto = insightScelto.esempiAnonimi[Math.floor(Math.random() * insightScelto.esempiAnonimi.length)];

    return `💎 La saggezza collettiva delle coppie felici suggerisce: ${insightScelto.pattern}\n\n✨ Esempio pratico: ${esempioScelto}\n\n🌟 Efficacia dimostrata: ${insightScelto.efficacia}% delle coppie che applicano questo principio riportano maggiore soddisfazione relazionale.`;
  }

  // 🎪 Aggiornamento Dinamico della Biblioteca
  public async aggiungiNuovoInsight(pattern: string, categoria: string, efficacia: number): Promise<void> {
    const nuovoInsight: InsightRelazionale = {
      categoria: categoria as any,
      pattern,
      frequenza: 1,
      efficacia,
      esempiAnonimi: [`Nuovo pattern osservato: ${pattern}`]
    };

    this.bibliotecaSaggezza.push(nuovoInsight);
    console.log(`📚 Nuovo insight aggiunto alla Biblioteca della Saggezza: ${pattern}`);
  }

  // 🌟 Profezie Attive per Utente
  public getProfezieAttive(userId: string): ProfeziaRomantica[] {
    const profezie = this.profezie.get(userId) || [];
    const ora = new Date();
    
    // Filtra profezie ancora valide
    return profezie.filter(profezia => {
      const scadenza = new Date(profezia.dataCreazione);
      scadenza.setDate(scadenza.getDate() + profezia.validitaGiorni);
      return ora <= scadenza;
    });
  }

  // 🎭 Metodi per Dashboard
  public getTutteLeBibliotecheStats(): any {
    return {
      bibliotecaSaggezza: this.bibliotecaSaggezza,
      statisticheCollettive: this.statisticheCollettive,
      totaleProfezieAttive: Array.from(this.profezie.values()).flat().length,
      categorieInsight: [...new Set(this.bibliotecaSaggezza.map(i => i.categoria))]
    };
  }
}

export const oracoloAmoreEngine = new OracoloAmoreEngine();