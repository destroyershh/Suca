// Sistema di personalizzazione semplificato e funzionante
export interface PersonalizationSettings {
  tono: 'formale' | 'amichevole' | 'romantico' | 'giocoso';
  colori: 'sakura' | 'sunset' | 'starlight' | 'ocean';
  frequenza: 'continuo' | 'normale' | 'raro' | 'manuale';
  messaggiPersonalizzati: {
    benvenuto: string;
    conferma: string;
    notifiche: string;
    errore: string;
  };
}

export class PersonalizationManager {
  private settings: Map<string, PersonalizationSettings> = new Map();

  // Impostazioni predefinite
  private defaultSettings: PersonalizationSettings = {
    tono: 'romantico',
    colori: 'sakura',
    frequenza: 'normale',
    messaggiPersonalizzati: {
      benvenuto: "Ciao! Sono Kyotaro, il tuo assistente romantico 💕",
      conferma: "Perfetto! Ho fatto quello che hai chiesto 🌸",
      notifiche: "Pssst! Ho qualcosa di interessante da dirti 💕",
      errore: "Ops! Qualcosa non ha funzionato... ma ci riprovo subito! 😊"
    }
  };

  getSettings(userId: string): PersonalizationSettings {
    return this.settings.get(userId) || this.defaultSettings;
  }

  updateTono(userId: string, tono: PersonalizationSettings['tono']): void {
    const current = this.getSettings(userId);
    this.settings.set(userId, { ...current, tono });
  }

  updateColori(userId: string, colori: PersonalizationSettings['colori']): void {
    const current = this.getSettings(userId);
    this.settings.set(userId, { ...current, colori });
  }

  updateFrequenza(userId: string, frequenza: PersonalizationSettings['frequenza']): void {
    const current = this.getSettings(userId);
    this.settings.set(userId, { ...current, frequenza });
  }

  updateMessaggio(userId: string, tipo: keyof PersonalizationSettings['messaggiPersonalizzati'], messaggio: string): void {
    const current = this.getSettings(userId);
    current.messaggiPersonalizzati[tipo] = messaggio;
    this.settings.set(userId, current);
  }

  // Ottieni messaggio personalizzato con il tono giusto
  getPersonalizedMessage(userId: string, tipo: keyof PersonalizationSettings['messaggiPersonalizzati'], defaultMsg: string): string {
    const settings = this.getSettings(userId);
    const customMessage = settings.messaggiPersonalizzati[tipo];
    
    if (customMessage && customMessage !== this.defaultSettings.messaggiPersonalizzati[tipo]) {
      return this.applyTone(customMessage, settings.tono);
    }
    
    return this.applyTone(defaultMsg, settings.tono);
  }

  // Applica il tono al messaggio
  private applyTone(message: string, tono: PersonalizationSettings['tono']): string {
    const toneStyles = {
      formale: (msg: string) => msg.replace(/!/g, '.').replace(/😊|😅|💕|🌸/g, ''),
      amichevole: (msg: string) => msg + (msg.includes('😊') ? '' : ' 😊'),
      romantico: (msg: string) => msg + (msg.includes('💕') || msg.includes('🌸') ? '' : ' 💕'),
      giocoso: (msg: string) => msg + (msg.includes('!') ? '' : '!') + ' 🎮'
    };

    return toneStyles[tono](message);
  }

  // Ottieni colore per embed basato sulle preferenze
  getEmbedColor(userId: string): number {
    const settings = this.getSettings(userId);
    const colors = {
      sakura: 0xFF69B4,
      sunset: 0xFF4500,
      starlight: 0x4169E1,
      ocean: 0x00CED1
    };
    return colors[settings.colori];
  }

  // Reset alle impostazioni predefinite
  resetSettings(userId: string): void {
    this.settings.set(userId, { ...this.defaultSettings });
  }

  // Esporta tutte le impostazioni per debug
  getAllSettings(): Map<string, PersonalizationSettings> {
    return new Map(this.settings);
  }
}

export const personalizationManager = new PersonalizationManager();