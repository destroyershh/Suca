import { KyotaroBot } from './discord-bot-clean';

export interface MascotPersonality {
  name: string;
  emoji: string;
  personality: 'cheerful' | 'wise' | 'playful' | 'mysterious';
  catchphrases: string[];
  moderationAdvice: string[];
  celebrations: string[];
  warnings: string[];
}

export interface MascotInteraction {
  id: string;
  type: 'greeting' | 'advice' | 'celebration' | 'warning' | 'joke' | 'tip';
  message: string;
  emoji: string;
  timestamp: Date;
  context?: string;
}

export class PlayfulModerationMascot {
  private currentMascot: MascotPersonality;
  private interactionHistory: MascotInteraction[] = [];
  private botInstance: KyotaroBot | null = null;

  private mascots: Record<string, MascotPersonality> = {
    anna: {
      name: "Anna",
      emoji: "🌸",
      personality: "cheerful",
      catchphrases: [
        "Ciao! Sono qui per aiutarti! 🌸",
        "Insieme renderemo questo server un posto meraviglioso! ✨",
        "La moderazione può essere divertente quando la facciamo insieme! 💖",
        "Ogni azione di moderazione è un passo verso l'armonia! 🎵"
      ],
      moderationAdvice: [
        "Ricorda: la gentilezza è sempre la chiave! 🗝️💖",
        "Prima di agire, prova a capire il punto di vista dell'utente! 🤔",
        "Una moderazione equilibrata crea un ambiente accogliente! ⚖️",
        "Le seconde possibilità possono portare a bellissime sorprese! 🎁"
      ],
      celebrations: [
        "Fantastico lavoro! Hai gestito quella situazione perfettamente! 🎉",
        "Sei un moderatore incredibile! Il server è fortunato ad averti! ⭐",
        "Wow! Quella è stata una decisione saggia! 👏",
        "Il tuo approccio gentile ma fermo è esemplare! 🌟"
      ],
      warnings: [
        "Mmm... forse dovremmo pensarci un po' di più? 🤔💭",
        "Questa situazione potrebbe richiedere un tocco più delicato... 🌸",
        "Che ne dici se proviamo un approccio diverso? 💡",
        "Aspetta! Potrebbe esserci qualcosa che ci sfugge... 👀"
      ]
    },
    kyotaro: {
      name: "Kyotaro",
      emoji: "📚",
      personality: "wise",
      catchphrases: [
        "Le parole hanno un potere incredibile... usiamole saggiamente 📚",
        "Ogni situazione è un'opportunità per imparare qualcosa di nuovo 🧠",
        "La moderazione è un'arte che richiede pazienza e comprensione 🎨",
        "Dietro ogni messaggio c'è una persona con una storia da raccontare 📖"
      ],
      moderationAdvice: [
        "Analizza sempre il contesto prima di prendere una decisione 🔍",
        "La comunicazione è fondamentale: spiega sempre il 'perché' 💬",
        "Impara dagli errori passati per evitare di ripeterli 📝",
        "La coerenza nelle decisioni costruisce fiducia nella community 🏗️"
      ],
      celebrations: [
        "Eccellente analisi della situazione! Molto perspicace! 🎯",
        "La tua decisione mostra grande maturità e saggezza! 🧙‍♂️",
        "Perfetto equilibrio tra fermezza e comprensione! ⚖️",
        "Hai trasformato una situazione difficile in un momento di crescita! 🌱"
      ],
      warnings: [
        "Riflettiamo un momento sui possibili effetti di questa azione... 🤔",
        "Questa decisione potrebbe avere conseguenze impreviste... ⚠️",
        "Forse dovremmo considerare approcci alternativi... 💭",
        "La storia ci insegna che la fretta raramente porta buoni consigli... ⏰"
      ]
    },
    sakura: {
      name: "Sakura",
      emoji: "🌺",
      personality: "playful",
      catchphrases: [
        "Ehi! Facciamo un po' di moderazione divertente! 🌺✨",
        "Chi ha detto che moderare non può essere... fiorito? 🌸😄",
        "Sono qui per aggiungere un po' di colore alle tue decisioni! 🎨",
        "La vita è troppo breve per essere seri tutto il tempo! 🎭"
      ],
      moderationAdvice: [
        "Un sorriso virtuale può cambiare tutto il tono della conversazione! 😊",
        "Prova ad aggiungere un emoji alle tue comunicazioni ufficiali! 🎈",
        "La creatività nella moderazione può sorprendere positivamente! 🎪",
        "Ricorda: puoi essere autorevole E simpatica allo stesso tempo! 😎"
      ],
      celebrations: [
        "Woohooo! Quella è stata una mossa da moderatore super-eroe! 🦸‍♀️",
        "Hai appena fatto sorridere tutto il server! 😄🌈",
        "Boom! Situazione risolta con stile! 💥✨",
        "Sei la prova vivente che la moderazione può essere divertente! 🎉"
      ],
      warnings: [
        "Uh oh... forse dovremmo rallentare un pochino? 🛑",
        "Aspetta aspetta! E se provassimo con più... pizzazz? ✨",
        "Hmm, questa decisione potrebbe essere un po' troppo seria... 🤔",
        "Che ne dici di aggiungere un tocco più leggero? 🎈"
      ]
    },
    luna: {
      name: "Luna",
      emoji: "🌙",
      personality: "mysterious",
      catchphrases: [
        "I segreti della moderazione si rivelano solo a chi sa ascoltare... 🌙",
        "Nell'ombra si nascondono le verità più importanti... 🔮",
        "Ogni utente ha misteri che aspettano di essere compresi... ✨",
        "La saggezza arriva a chi sa guardare oltre le apparenze... 👁️"
      ],
      moderationAdvice: [
        "Osserva i pattern nascosti nei comportamenti degli utenti... 🕸️",
        "Le intuizioni spesso rivelano più dei fatti evidenti... 💫",
        "La moderazione migliore agisce prima che i problemi emergano... 🔮",
        "Ascolta quello che non viene detto... 👂"
      ],
      celebrations: [
        "Hai mostrato una percezione soprannaturale della situazione... 🔮",
        "La tua intuizione ha illuminato la strada giusta... ✨",
        "Come hai fatto a prevedere esattamente quello che sarebbe successo? 🌟",
        "Il tuo sesto senso da moderatore è impressionante... 👁️"
      ],
      warnings: [
        "Le ombre sussurrano che c'è qualcosa di nascosto... 🌫️",
        "Il mio istinto mi dice che dovremmo investigare di più... 🔍",
        "Qualcosa nell'aria suggerisce cautela... 🌬️",
        "I segni indicano che questa strada potrebbe essere rischiosa... ⚠️"
      ]
    }
  };

  constructor() {
    this.currentMascot = this.mascots.anna; // Default mascot
  }

  setBotInstance(bot: KyotaroBot) {
    this.botInstance = bot;
  }

  switchMascot(mascotName: string): boolean {
    if (this.mascots[mascotName]) {
      this.currentMascot = this.mascots[mascotName];
      this.addInteraction({
        type: 'greeting',
        message: `${this.currentMascot.emoji} Ciao! Sono ${this.currentMascot.name}! ${this.getRandomCatchphrase()}`,
        emoji: this.currentMascot.emoji,
        context: `switched_to_${mascotName}`
      });
      return true;
    }
    return false;
  }

  getCurrentMascot(): MascotPersonality {
    return this.currentMascot;
  }

  getRandomCatchphrase(): string {
    const phrases = this.currentMascot.catchphrases;
    return phrases[Math.floor(Math.random() * phrases.length)];
  }

  getRandomAdvice(): string {
    const advice = this.currentMascot.moderationAdvice;
    return advice[Math.floor(Math.random() * advice.length)];
  }

  celebrateGoodAction(): MascotInteraction {
    const celebrations = this.currentMascot.celebrations;
    const message = celebrations[Math.floor(Math.random() * celebrations.length)];
    
    return this.addInteraction({
      type: 'celebration',
      message: `${this.currentMascot.emoji} ${message}`,
      emoji: this.currentMascot.emoji,
      context: 'good_moderation_action'
    });
  }

  provideCautionaryAdvice(): MascotInteraction {
    const warnings = this.currentMascot.warnings;
    const message = warnings[Math.floor(Math.random() * warnings.length)];
    
    return this.addInteraction({
      type: 'warning',
      message: `${this.currentMascot.emoji} ${message}`,
      emoji: this.currentMascot.emoji,
      context: 'cautionary_advice'
    });
  }

  getGreeting(): MascotInteraction {
    return this.addInteraction({
      type: 'greeting',
      message: `${this.currentMascot.emoji} ${this.getRandomCatchphrase()}`,
      emoji: this.currentMascot.emoji,
      context: 'daily_greeting'
    });
  }

  getDailyTip(): MascotInteraction {
    const tips = [
      "💡 Suggerimento del giorno: Controlla sempre il contesto prima di moderare!",
      "🎯 Ricorda: La consistenza nelle decisioni costruisce fiducia!",
      "🌟 Oggi prova ad essere extra gentile nelle tue comunicazioni!",
      "🔥 Un moderatore preparato è un moderatore efficace!",
      "💖 La pazienza è la virtù più importante di un moderatore!",
      "⚡ Azione rapida, ma sempre ponderata!",
      "🌈 Aggiungi un tocco di positività alle tue interazioni oggi!",
      "🎨 La creatività nella moderazione può fare miracoli!"
    ];

    const tip = tips[Math.floor(Math.random() * tips.length)];
    
    return this.addInteraction({
      type: 'tip',
      message: `${this.currentMascot.emoji} ${tip}`,
      emoji: '💡',
      context: 'daily_tip'
    });
  }

  getJoke(): MascotInteraction {
    const jokes = [
      "Perché i moderatori amano i fiori? Perché sanno quando è il momento di 'potare'! 🌸✂️",
      "Cosa dice un messaggio quando viene moderato? 'Non prenderla sul purr-sonale!' 🐱",
      "Qual è il superpotere preferito di un moderatore? La 'ban-telepatia'! 🔮",
      "Perché i moderatori sono bravi a cucinare? Sanno sempre quando qualcosa è 'troppo piccante'! 🌶️",
      "Come fa un moderatore a ordinare il caffè? 'Un espresso, ma senza spam!' ☕",
      "Qual è la canzone preferita di un moderatore? 'Ban Ban Ban' dei Queen! 🎵",
      "Perché i moderatori sono bravi giardinieri? Sanno come eliminare le 'erbacce' dal server! 🌱"
    ];

    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    
    return this.addInteraction({
      type: 'joke',
      message: `${this.currentMascot.emoji} ${joke}`,
      emoji: '😄',
      context: 'humor_break'
    });
  }

  analyzeModerationAction(action: string, severity: 'low' | 'medium' | 'high'): MascotInteraction {
    const { personality } = this.currentMascot;
    
    // Determine reaction based on mascot personality and action severity
    if (severity === 'high' && action.includes('ban')) {
      if (personality === 'cheerful') {
        return this.addInteraction({
          type: 'advice',
          message: `${this.currentMascot.emoji} Decisione importante! Ricorda che dietro ogni username c'è una persona. Sono sicura che hai valutato tutto con cura! 💖`,
          emoji: this.currentMascot.emoji,
          context: 'high_severity_action'
        });
      } else if (personality === 'wise') {
        return this.addInteraction({
          type: 'advice',
          message: `${this.currentMascot.emoji} Le decisioni difficili richiedono saggezza. Hai considerato tutte le alternative? La giustizia deve essere sempre temperata dalla misericordia. ⚖️`,
          emoji: this.currentMascot.emoji,
          context: 'high_severity_action'
        });
      }
    }

    if (action.includes('approve') || action.includes('welcome')) {
      return this.celebrateGoodAction();
    }

    return this.addInteraction({
      type: 'advice',
      message: `${this.currentMascot.emoji} ${this.getRandomAdvice()}`,
      emoji: this.currentMascot.emoji,
      context: `action_${action}`
    });
  }

  getInteractionHistory(limit: number = 10): MascotInteraction[] {
    return this.interactionHistory.slice(-limit);
  }

  clearHistory(): void {
    this.interactionHistory = [];
  }

  private addInteraction(interaction: Omit<MascotInteraction, 'id' | 'timestamp'>): MascotInteraction {
    const fullInteraction: MascotInteraction = {
      ...interaction,
      id: this.generateId(),
      timestamp: new Date()
    };

    this.interactionHistory.push(fullInteraction);
    
    // Keep only last 50 interactions to prevent memory issues
    if (this.interactionHistory.length > 50) {
      this.interactionHistory = this.interactionHistory.slice(-50);
    }

    return fullInteraction;
  }

  private generateId(): string {
    return `mascot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get mascot's reaction to user mood/context
  getContextualResponse(context: 'stressed' | 'confused' | 'happy' | 'bored'): MascotInteraction {
    const responses = {
      stressed: {
        anna: "🌸 Hey, respira profondamente! Io sono qui per aiutarti. Insieme possiamo gestire qualsiasi situazione! 💪✨",
        kyotaro: "📚 Lo stress è normale quando si ha la responsabilità della moderazione. Prendiamoci un momento per analizzare la situazione con calma.",
        sakura: "🌺 Oops! Sembra che qualcuno abbia bisogno di una pausa divertente! Che ne dici di una barzelletta? 😄",
        luna: "🌙 Le stelle suggeriscono che questo momento di tensione passerà presto. Ascolta la tua intuizione..."
      },
      confused: {
        anna: "🌸 Non preoccuparti se qualcosa non è chiaro! Siamo qui per imparare insieme. Quale parte ti confonde di più?",
        kyotaro: "📚 La confusione è l'inizio della comprensione. Analizziamo passo dopo passo la situazione.",
        sakura: "🌺 Confuso? Nessun problema! Anche i migliori moderatori hanno momenti così. Facciamo chiarezza insieme! 🔍",
        luna: "🌙 Nella nebbia della confusione si nascondono spesso le risposte più preziose. Guarda con gli occhi del cuore..."
      },
      happy: {
        anna: "🌸 Che bello vedere il tuo sorriso! La tua energia positiva rende tutto il server più luminoso! ✨",
        kyotaro: "📚 La felicità è il carburante della buona moderazione. Quando siamo sereni, prendiamo decisioni migliori.",
        sakura: "🌺 Yay! Siamo in sintonia perfetta oggi! Questa energia fantastica renderà la moderazione super divertente! 🎉",
        luna: "🌙 La luce della gioia illumina anche i sentieri più bui. Questo momento di felicità porterà saggezza..."
      },
      bored: {
        anna: "🌸 Un po' di noia? Che ne dici se esploriamo nuove funzionalità della dashboard? C'è sempre qualcosa di nuovo da scoprire!",
        kyotaro: "📚 I momenti di calma sono preziosi per riflettere e pianificare. Forse è il momento perfetto per una revisione strategica?",
        sakura: "🌺 Noia? Impossibile! Abbiamo un intero server pieno di personalità da scoprire! Andiamo all'avventura! 🚀",
        luna: "🌙 Nel silenzio della noia spesso emergono le intuizioni più profonde. Ascolta quello che il tuo spirito ti sussurra..."
      }
    };

    const mascotName = this.currentMascot.name.toLowerCase();
    const message = responses[context][mascotName as keyof typeof responses[typeof context]] || responses[context].anna;

    return this.addInteraction({
      type: 'advice',
      message,
      emoji: this.currentMascot.emoji,
      context: `mood_${context}`
    });
  }

  // Get available mascots for selection
  getAvailableMascots() {
    return Object.keys(this.mascots).map(key => ({
      id: key,
      name: this.mascots[key].name,
      emoji: this.mascots[key].emoji,
      personality: this.mascots[key].personality
    }));
  }
}

export const mascotAssistant = new PlayfulModerationMascot();