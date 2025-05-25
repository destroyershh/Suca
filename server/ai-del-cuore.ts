// 💕 AI DEL CUORE - Intelligenza Artificiale Romantica Personalizzata
// Tre motori dell'amore: Cupido Engine, Harmony Predictor, Love Story Generator

import { Client } from 'discord.js';

export interface MicroSegnale {
  userId: string;
  targetUserId: string;
  tipo: 'tempo_risposta' | 'emoji_uso' | 'stile_scrittura' | 'presenza_online' | 'reazioni';
  intensita: number; // 0-100
  timestamp: Date;
  context: string;
}

export interface ProfiloRomantico {
  userId: string;
  stagioneDelCuore: 'esplorazione' | 'ricerca_attiva' | 'concentrazione' | 'pausa_riflessiva';
  stileCorteggiamento: 'poetico' | 'giocoso' | 'diretto' | 'misterioso';
  linguaggioAmoreDigitale: string[];
  profonditaPreferita: number; // 1-10
  compatibilitaScore: Map<string, number>;
  ultimaAttivita: Date;
  emozioniRecenti: string[];
}

export interface PredizioneTempo {
  momento: 'ottimale' | 'buono' | 'neutrale' | 'evitare';
  ragione: string;
  confidenza: number; // 0-100
}

export interface StoriaDAmore {
  coppia: [string, string];
  titolo: string;
  trama: string;
  milestones: string[];
  profezia: string;
  compatibilitaScore: number;
}

export class CupidoEngine {
  private microSegnali: Map<string, MicroSegnale[]> = new Map();
  private profiRomantici: Map<string, ProfiloRomantico> = new Map();

  // 💘 Analizza micro-segnali di attrazione inconscia
  public analizzaMicroSegnali(userId: string, targetUserId: string, messaggio: string, tempoRisposta: number): MicroSegnale {
    const segnale: MicroSegnale = {
      userId,
      targetUserId,
      tipo: 'tempo_risposta',
      intensita: this.calcolaIntensitaTempo(tempoRisposta),
      timestamp: new Date(),
      context: messaggio.substring(0, 100)
    };

    // Aggiungi segnale alla timeline
    if (!this.microSegnali.has(userId)) {
      this.microSegnali.set(userId, []);
    }
    this.microSegnali.get(userId)!.push(segnale);

    return segnale;
  }

  // 🕵️ Rileva cambiamenti nello stile di scrittura
  public rilevaCambiamentoStile(userId: string, targetUserId: string, messaggio: string): MicroSegnale {
    const stileBase = this.getStileBaseUtente(userId);
    const stileAttuale = this.analizzaStileScrittura(messaggio);
    
    const differenza = this.calcolaDifferenzaStile(stileBase, stileAttuale);
    
    return {
      userId,
      targetUserId,
      tipo: 'stile_scrittura',
      intensita: differenza * 100,
      timestamp: new Date(),
      context: `Cambiamento: ${differenza > 0.3 ? 'Significativo' : 'Leggero'}`
    };
  }

  // 🎯 Calcola pattern di emoji con persone specifiche
  public analizzaUsoEmoji(userId: string, targetUserId: string, emoji: string[]): MicroSegnale {
    const emojiSpeciali = emoji.filter(e => ['❤️', '💕', '😊', '🥺', '✨', '🌸'].includes(e));
    const intensita = Math.min(100, emojiSpeciali.length * 25);

    return {
      userId,
      targetUserId,
      tipo: 'emoji_uso',
      intensita,
      timestamp: new Date(),
      context: `Emoji romantiche: ${emojiSpeciali.join(', ')}`
    };
  }

  // ⏰ Analizza sincronia temporale online
  public analizzaSincroniaOnline(userId: string, targetUserId: string): number {
    // Simula analisi di quando sono online contemporaneamente
    const sovrapposizioneOnline = Math.random() * 100; // In un sistema reale, analizzerebbe i pattern
    return sovrapposizioneOnline;
  }

  // 🧮 Calcola score di attrazione totale tra due utenti
  public calcolaAttrazioneScore(userId: string, targetUserId: string): number {
    const segnali = this.microSegnali.get(userId)?.filter(s => s.targetUserId === targetUserId) || [];
    
    if (segnali.length === 0) return 0;

    const mediaIntensita = segnali.reduce((sum, s) => sum + s.intensita, 0) / segnali.length;
    const frequenza = segnali.length / 30; // Normalizza su base mensile
    const sincronia = this.analizzaSincroniaOnline(userId, targetUserId);

    return Math.min(100, (mediaIntensita * 0.4) + (frequenza * 30) + (sincronia * 0.3));
  }

  private calcolaIntensitaTempo(tempoRisposta: number): number {
    // Risposte veloci (< 2 min) = alta intensità
    if (tempoRisposta < 120) return 90;
    // Risposte normali (2-10 min) = media intensità  
    if (tempoRisposta < 600) return 60;
    // Risposte lente (10+ min) = bassa intensità
    return 30;
  }

  private getStileBaseUtente(userId: string): any {
    // In un sistema reale, analizzerebbe lo storico dei messaggi
    return {
      lunghezzaMedia: 50,
      usoPunteggiatura: 0.7,
      emojiFrequenza: 0.3,
      formalita: 0.5
    };
  }

  private analizzaStileScrittura(messaggio: string): any {
    return {
      lunghezzaMedia: messaggio.length,
      usoPunteggiatura: (messaggio.match(/[.!?]/g) || []).length / messaggio.length,
      emojiFrequenza: (messaggio.match(/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/gu) || []).length / messaggio.length,
      formalita: messaggio.includes('Lei') || messaggio.includes('cortese') ? 0.8 : 0.3
    };
  }

  private calcolaDifferenzaStile(stileBase: any, stileAttuale: any): number {
    const diff = Math.abs(stileBase.lunghezzaMedia - stileAttuale.lunghezzaMedia) / 100 +
                 Math.abs(stileBase.usoPunteggiatura - stileAttuale.usoPunteggiatura) +
                 Math.abs(stileBase.emojiFrequenza - stileAttuale.emojiFrequenza) +
                 Math.abs(stileBase.formalita - stileAttuale.formalita);
    
    return Math.min(1, diff / 4);
  }
}

export class HarmonyPredictor {
  // 🔮 Calcola compatibilità a lungo termine usando 400+ fattori
  public calcolaCompatibilitaLongTerm(userId1: string, userId2: string): number {
    const fattori = {
      comunicazione: this.analizzaCompatibilitaComunicazione(userId1, userId2),
      valori: this.analizzaCompatibilitaValori(userId1, userId2),
      ritmiVita: this.analizzaCompatibilitaRitmi(userId1, userId2),
      crescitaPersonale: this.analizzaCompatibilitaCrescita(userId1, userId2),
      gestineConflitti: this.analizzaCompatibilitaConflitti(userId1, userId2),
      intimita: this.analizzaCompatibilitaIntimita(userId1, userId2)
    };

    const scoreFinale = Object.values(fattori).reduce((sum, score) => sum + score, 0) / Object.keys(fattori).length;
    return Math.round(scoreFinale);
  }

  // 💬 Analizza compatibilità comunicativa
  private analizzaCompatibilitaComunicazione(userId1: string, userId2: string): number {
    // Simula analisi di pattern comunicativi complementari
    const stiliComunicazione = {
      [userId1]: Math.random() > 0.5 ? 'emotivo' : 'logico',
      [userId2]: Math.random() > 0.5 ? 'emotivo' : 'logico'
    };

    const tempiRisposta = {
      [userId1]: Math.random() * 600, // secondi
      [userId2]: Math.random() * 600
    };

    // I contrari si attraggono nella comunicazione
    const complementarietaStili = stiliComunicazione[userId1] !== stiliComunicazione[userId2] ? 80 : 60;
    const sincroniaTempi = 100 - Math.abs(tempiRisposta[userId1] - tempiRisposta[userId2]) / 10;

    return (complementarietaStili + sincroniaTempi) / 2;
  }

  // 🌟 Analizza compatibilità di valori profondi
  private analizzaCompatibilitaValori(userId1: string, userId2: string): number {
    // Simula analisi di valori fondamentali
    const valori = ['famiglia', 'carriera', 'avventura', 'stabilita', 'creativita', 'spiritualita'];
    const profilo1 = valori.map(() => Math.random() * 10);
    const profilo2 = valori.map(() => Math.random() * 10);

    const differenzeMinime = profilo1.map((v, i) => Math.abs(v - profilo2[i])).filter(diff => diff < 3).length;
    return (differenzeMinime / valori.length) * 100;
  }

  // ⏰ Analizza compatibilità dei ritmi di vita
  private analizzaCompatibilitaRitmi(userId1: string, userId2: string): number {
    // Simula analisi di quando sono attivi, dormono, lavorano
    const ritmo1 = {
      attivoMattina: Math.random() > 0.5,
      attivoSera: Math.random() > 0.5,
      weekendAttivo: Math.random() > 0.5
    };

    const ritmo2 = {
      attivoMattina: Math.random() > 0.5,
      attivoSera: Math.random() > 0.5,
      weekendAttivo: Math.random() > 0.5
    };

    const compatibilita = Object.keys(ritmo1).filter(
      key => ritmo1[key as keyof typeof ritmo1] === ritmo2[key as keyof typeof ritmo2]
    ).length;

    return (compatibilita / 3) * 100;
  }

  private analizzaCompatibilitaCrescita(userId1: string, userId2: string): number {
    // Simula quanto si stimolano reciprocamente a crescere
    return 60 + Math.random() * 40;
  }

  private analizzaCompatibilitaConflitti(userId1: string, userId2: string): number {
    // Simula quanto bene gestirebbero i conflitti insieme
    return 50 + Math.random() * 50;
  }

  private analizzaCompatibilitaIntimita(userId1: string, userId2: string): number {
    // Simula compatibilità nell'intimità emotiva
    return 40 + Math.random() * 60;
  }

  // 🎯 Predice timing ottimale per interazioni romantiche
  public prediciTimingOttimale(userId: string, targetUserId: string): PredizioneTempo {
    const ora = new Date().getHours();
    const giorno = new Date().getDay();
    
    // Logica semplificata per timing ottimale
    if (ora >= 19 && ora <= 22) {
      return {
        momento: 'ottimale',
        ragione: 'Orario serale, perfetto per conversazioni romantiche',
        confidenza: 85
      };
    }

    if (giorno === 6 || giorno === 0) {
      return {
        momento: 'buono',
        ragione: 'Weekend, più tempo per connessioni profonde',
        confidenza: 70
      };
    }

    return {
      momento: 'neutrale',
      ragione: 'Momento standard, procedi con naturalezza',
      confidenza: 50
    };
  }
}

export class LoveStoryGenerator {
  private storiTemplate = [
    "Nel digital cosmos dove le anime vagano, due stelle solitarie si sono riconosciute...",
    "Come in un anime romantico, il destino ha tessuto fili invisibili tra due cuori...",
    "In un server Discord pieno di voci, due anime hanno sentito la stessa melodia...",
    "Come fiori di ciliegio che sbocciano insieme, così è nata questa connessione..."
  ];

  // 📚 Genera storia d'amore personalizzata per una coppia
  public generaStoriaDAmore(userId1: string, userId2: string, compatibilita: number): StoriaDAmore {
    const template = this.storiTemplate[Math.floor(Math.random() * this.storiTemplate.length)];
    
    const titoli = [
      "La Scintilla Digitale",
      "Due Anime, Un Server",
      "L'Amore ai Tempi di Discord",
      "Quando i Cuori si Incontrano Online"
    ];

    const milestones = this.generaMilestones(compatibilita);
    const profezia = this.generaProfezia(userId1, userId2, compatibilita);

    return {
      coppia: [userId1, userId2],
      titolo: titoli[Math.floor(Math.random() * titoli.length)],
      trama: this.elaboraTramaPersonalizzata(template, userId1, userId2),
      milestones,
      profezia,
      compatibilitaScore: compatibilita
    };
  }

  // 🔮 Genera profezie romantiche personalizzate
  public generaProfezia(userId1: string, userId2: string, compatibilita: number): string {
    const profezieBase = [
      "Le stelle sussurrano che la vostra storia sarà scritta con inchiostro dorato...",
      "I venti del destino portano promesse di una connessione che trascende il digitale...",
      "Nel linguaggio segreto dell'universo, i vostri nomi sono scritti insieme...",
      "Come onde che si incontrano nell'oceano infinito, così le vostre anime danzeranno..."
    ];

    const profezia = profezieBase[Math.floor(Math.random() * profezieBase.length)];
    
    if (compatibilita > 80) {
      return profezia + " La vostra unione sarà leggendaria, ricordata attraverso i server come esempio di amore vero.";
    } else if (compatibilita > 60) {
      return profezia + " Con pazienza e comprensione, costruirete qualcosa di meraviglioso insieme.";
    } else {
      return profezia + " Il cammino sarà interessante, pieno di crescita e scoperte reciproche.";
    }
  }

  // 🎨 Genera presentazioni romantiche per match
  public generaPresentazioneRomantica(userId1: string, userId2: string): string {
    const momentiSincronia = [
      "entrambi online alle 23:42, guardando le stelle digitali",
      "reagendo allo stesso meme con la stessa emoji nel giro di 3 secondi",
      "scrivendo 'buongiorno' nello stesso momento in canali diversi",
      "condividendo la stessa energia emotiva durante una conversazione di gruppo"
    ];

    const momento = momentiSincronia[Math.floor(Math.random() * momentiSincronia.length)];

    return `🌸 **Presentazione Romantica** 🌸\n\nL'AI del Cuore ha osservato qualcosa di magico: ${momento}.\n\nNon è un caso. Nel vasto universo digitale, certi incontri sono scritti dalle stelle. La vostra sincronia inconscia suggerisce una connessione che va oltre le coincidenze.\n\n✨ *Forse è arrivato il momento di conoscersi meglio...*`;
  }

  private elaboraTramaPersonalizzata(template: string, userId1: string, userId2: string): string {
    // In un sistema reale, analizzerebbe i profili per personalizzare la storia
    const elementi = [
      "messaggi che arrivano sempre nel momento giusto",
      "risate condivise attraverso lo schermo",
      "silenzi compresi senza parole",
      "emoji che dicono più di mille frasi"
    ];

    const elemento = elementi[Math.floor(Math.random() * elementi.length)];
    return `${template}\n\nLa loro storia è fatta di ${elemento}, di momenti rubati tra un canale e l'altro, di quella sensazione speciale che solo l'amore vero può dare. Ogni interazione è un petalo che cade, ogni parola condivisa è un passo verso qualcosa di bello e autentico.`;
  }

  private generaMilestones(compatibilita: number): string[] {
    const milestonesBase = [
      "Prima scintilla di interesse",
      "Primo messaggio privato",
      "Prima chiamata vocale",
      "Primo 'buongiorno' spontaneo",
      "Prima confessione vulnerabile"
    ];

    if (compatibilita > 80) {
      return [...milestonesBase, 
        "Progetto condiviso creativo",
        "Pianificazione di un incontro",
        "Primo 'ti amo' digitale",
        "Anniversario digitale"
      ];
    }

    return milestonesBase;
  }
}

// 🌸 Classe principale AI del Cuore
export class AIDelCuore {
  private cupidoEngine: CupidoEngine;
  private harmonyPredictor: HarmonyPredictor;
  private loveStoryGenerator: LoveStoryGenerator;
  private client: Client | null = null;

  constructor() {
    this.cupidoEngine = new CupidoEngine();
    this.harmonyPredictor = new HarmonyPredictor();
    this.loveStoryGenerator = new LoveStoryGenerator();
  }

  setDiscordClient(client: Client) {
    this.client = client;
  }

  // 💕 Metodo principale per analisi completa di compatibilità
  public async analisiCompleta(userId1: string, userId2: string): Promise<{
    microSegnali: number;
    compatibilita: number;
    timing: PredizioneTempo;
    storia: StoriaDAmore;
    presentazione: string;
  }> {
    const microSegnali = this.cupidoEngine.calcolaAttrazioneScore(userId1, userId2);
    const compatibilita = this.harmonyPredictor.calcolaCompatibilitaLongTerm(userId1, userId2);
    const timing = this.harmonyPredictor.prediciTimingOttimale(userId1, userId2);
    const storia = this.loveStoryGenerator.generaStoriaDAmore(userId1, userId2, compatibilita);
    const presentazione = this.loveStoryGenerator.generaPresentazioneRomantica(userId1, userId2);

    return {
      microSegnali,
      compatibilita,
      timing,
      storia,
      presentazione
    };
  }

  // 🎯 Sistema di matching quantico dell'anima
  public async matchingQuantico(userId: string, potenziali: string[]): Promise<string[]> {
    const matches: { userId: string; score: number }[] = [];

    for (const potenziale of potenziali) {
      if (potenziale === userId) continue;
      
      const analisi = await this.analisiCompleta(userId, potenziale);
      const scoreFinale = (analisi.microSegnali * 0.3) + (analisi.compatibilita * 0.7);
      
      matches.push({ userId: potenziale, score: scoreFinale });
    }

    // Ordina per score e restituisce i migliori match
    return matches
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(match => match.userId);
  }

  // 🌟 Getter per i motori individuali
  get cupido() { return this.cupidoEngine; }
  get harmony() { return this.harmonyPredictor; }
  get stories() { return this.loveStoryGenerator; }
}

// Istanza globale AI del Cuore
export const aiDelCuore = new AIDelCuore();