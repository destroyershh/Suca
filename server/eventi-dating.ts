// 💫 Sistema Eventi Dating Immersivi
import { Client, EmbedBuilder, VoiceChannel, TextChannel } from "discord.js";

interface EventoStaginale {
  id: string;
  nome: string;
  descrizione: string;
  stagione: 'primavera' | 'estate' | 'autunno' | 'inverno';
  durata: number; // in ore
  partecipanti: string[];
  attivita: AttivitaEvento[];
}

interface AttivitaEvento {
  nome: string;
  descrizione: string;
  durata: number; // in minuti
  tipologia: 'interazione' | 'gioco' | 'riflessione' | 'creazione';
}

interface SessioneSpeedDating {
  id: string;
  partecipanti: [string, string];
  domande: string[];
  inizioSessione: Date;
  durata: number;
  risultato?: 'connessione' | 'amicizia' | 'neutrale';
}

export class EventiDatingManager {
  private client: Client | null = null;
  private eventiAttivi: Map<string, EventoStaginale> = new Map();
  private sessioniSpeedDating: Map<string, SessioneSpeedDating> = new Map();
  
  setDiscordClient(client: Client) {
    this.client = client;
  }

  // 🌸 Festival dell'Amore Stagionale
  public async creaFestivalStagionale(stagione: string, guildId: string): Promise<string> {
    const eventi = {
      primavera: {
        nome: "🌸 Risveglio dei Cuori",
        descrizione: "Celebriamo i primi incontri e le nuove connessioni!",
        attivita: [
          { nome: "Giardino delle Prime Parole", descrizione: "Condividi la prima cosa che noti in una persona", durata: 15, tipologia: 'interazione' as const },
          { nome: "Vulnerabilità Gentile", descrizione: "Piccole confessioni che aprono il cuore", durata: 20, tipologia: 'riflessione' as const },
          { nome: "Sguardi Sincronizzati", descrizione: "Momenti di connessione visiva attraverso emoji", durata: 10, tipologia: 'gioco' as const }
        ]
      },
      estate: {
        nome: "☀️ Passioni in Fiore", 
        descrizione: "Esploriamo l'intimità crescente e le connessioni profonde!",
        attivita: [
          { nome: "Playlist del Cuore", descrizione: "Create insieme soundtrack delle vostre emozioni", durata: 30, tipologia: 'creazione' as const },
          { nome: "Sfide di Intimità", descrizione: "Domande progressive per conoscersi meglio", durata: 25, tipologia: 'interazione' as const },
          { nome: "Mappa dei Sogni", descrizione: "Disegnate insieme il vostro futuro ideale", durata: 35, tipologia: 'creazione' as const }
        ]
      },
      autunno: {
        nome: "🍂 Raccolto dell'Anima",
        descrizione: "Celebriamo le relazioni mature e i legami consolidati!",
        attivita: [
          { nome: "Rituali d'Amore", descrizione: "Create tradizioni uniche per la vostra coppia", durata: 40, tipologia: 'creazione' as const },
          { nome: "Promesse del Cuore", descrizione: "Impegni romantici per il futuro insieme", durata: 30, tipologia: 'riflessione' as const },
          { nome: "Anniversari Digitali", descrizione: "Celebrate i momenti speciali condivisi", durata: 20, tipologia: 'interazione' as const }
        ]
      },
      inverno: {
        nome: "❄️ Calore Condiviso",
        descrizione: "Focus sull'intimità profonda e il supporto reciproco!",
        attivita: [
          { nome: "Abbracci Digitali", descrizione: "Modi creativi per offrire conforto online", durata: 15, tipologia: 'interazione' as const },
          { nome: "Storie d'Inverno", descrizione: "Raccontate momenti difficili superati insieme", durata: 25, tipologia: 'riflessione' as const },
          { nome: "Piani di Crescita", descrizione: "Come supportarsi reciprocamente nei momenti duri", durata: 35, tipologia: 'creazione' as const }
        ]
      }
    };

    const eventoData = eventi[stagione as keyof typeof eventi];
    if (!eventoData) return "Stagione non valida";

    const eventoId = `festival_${stagione}_${Date.now()}`;
    const evento: EventoStaginale = {
      id: eventoId,
      nome: eventoData.nome,
      descrizione: eventoData.descrizione,
      stagione: stagione as any,
      durata: 3, // 3 ore
      partecipanti: [],
      attivita: eventoData.attivita
    };

    this.eventiAttivi.set(eventoId, evento);
    await this.annunciaEvento(evento, guildId);
    
    return eventoId;
  }

  // ⚡ Speed Dating Emotivo
  public async avviaSpeedDatingEmotivo(guildId: string): Promise<void> {
    if (!this.client) return;

    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    // Raccoglie partecipanti interessati
    const membri = guild.members.cache.filter(m => !m.user.bot && m.presence?.status === 'online');
    const partecipanti = Array.from(membri.values());

    if (partecipanti.length < 4) {
      console.log("❌ Serve almeno 4 partecipanti per Speed Dating Emotivo");
      return;
    }

    // Crea coppie randomiche
    const coppie = this.creaCoppieSpeedDating(partecipanti);
    
    for (const coppia of coppie) {
      await this.avviaSessioneSpeedDating(coppia, guildId);
    }
  }

  private async avviaSessioneSpeedDating(coppia: [any, any], guildId: string): Promise<void> {
    const sessioneId = `speed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const domande = [
      "Un ricordo che ti ha cambiato profondamente?",
      "Una paura che ti rende più umano?", 
      "Un sogno che ti fa sorridere quando ci pensi?",
      "Una qualità che ammiri di più negli altri?",
      "Il momento più vulnerabile che hai mai vissuto?",
      "Cosa ti fa sentire veramente vivo?",
      "Il consiglio che daresti al te stesso di 5 anni fa?",
      "Una verità su di te che poche persone conoscono?"
    ];

    const sessioneData: SessioneSpeedDating = {
      id: sessioneId,
      partecipanti: [coppia[0].id, coppia[1].id],
      domande: domande.slice(0, 4), // 4 domande per 10 minuti
      inizioSessione: new Date(),
      durata: 10
    };

    this.sessioniSpeedDating.set(sessioneId, sessioneData);

    // Invia invito privato a entrambi
    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle("💕 Speed Dating Emotivo!")
      .setDescription(`Hai 10 minuti per una connessione autentica con **${coppia[1].displayName}**!`)
      .addFields([
        { name: "🎯 Obiettivo", value: "Condividete verità profonde, non chiacchiere superficiali", inline: false },
        { name: "⏰ Durata", value: "10 minuti di conversazione sincera", inline: true },
        { name: "💎 Ricorda", value: "L'autenticità è più attraente della perfezione", inline: true }
      ])
      .setFooter({ text: "Speed Dating Emotivo powered by Kyotaro AI" })
      .setTimestamp();

    try {
      await coppia[0].send({ embeds: [embed] });
      
      const embed2 = embed.setDescription(`Hai 10 minuti per una connessione autentica con **${coppia[0].displayName}**!`);
      await coppia[1].send({ embeds: [embed2] });

      // Invia le domande in sequenza
      await this.inviaDomandeSpeedDating(sessioneData, coppia);
    } catch (error) {
      console.log("❌ Errore invio Speed Dating Emotivo");
    }
  }

  private async inviaDomandeSpeedDating(sessione: SessioneSpeedDating, coppia: [any, any]): Promise<void> {
    for (let i = 0; i < sessione.domande.length; i++) {
      setTimeout(async () => {
        const domanda = sessione.domande[i];
        const embedDomanda = new EmbedBuilder()
          .setColor(0x9370DB)
          .setTitle(`💭 Domanda ${i + 1}/4`)
          .setDescription(`**${domanda}**`)
          .setFooter({ text: `Tempo rimasto: ${10 - (i * 2.5)} minuti` });

        try {
          await coppia[0].send({ embeds: [embedDomanda] });
          await coppia[1].send({ embeds: [embedDomanda] });
        } catch (error) {
          console.log("❌ Errore invio domanda Speed Dating");
        }
      }, i * 150000); // Ogni 2.5 minuti
    }

    // Dopo 10 minuti, chiede feedback
    setTimeout(async () => {
      await this.raccogliFeedbackSpeedDating(sessione, coppia);
    }, 600000); // 10 minuti
  }

  private async raccogliFeedbackSpeedDating(sessione: SessioneSpeedDating, coppia: [any, any]): Promise<void> {
    const embedFeedback = new EmbedBuilder()
      .setColor(0x32CD32)
      .setTitle("✨ Speed Dating Completato!")
      .setDescription("Come è andata la vostra connessione?")
      .addFields([
        { name: "💫 Opzioni", value: "🔥 - Scintilla forte!\n💕 - Bella connessione\n😊 - Potenziale amicizia\n😐 - Neutrale", inline: false }
      ])
      .setFooter({ text: "Il tuo feedback aiuta l'AI a migliorare i match futuri" });

    try {
      await coppia[0].send({ embeds: [embedFeedback] });
      await coppia[1].send({ embeds: [embedFeedback] });
    } catch (error) {
      console.log("❌ Errore raccolta feedback Speed Dating");
    }
  }

  // 🎓 Laboratori dell'Amore
  public async creaLaboratorioAmore(tipo: string, guildId: string): Promise<string> {
    const laboratori = {
      seduzione_autentica: {
        titolo: "💫 L'Arte della Seduzione Autentica",
        descrizione: "Essere attraenti rimanendo completamente se stessi",
        moduli: [
          "La bellezza dell'imperfezione",
          "Carisma vs artificio", 
          "L'attrattiva della vulnerabilità",
          "Sedurre con l'autenticità"
        ]
      },
      comunicazione_cuore: {
        titolo: "💬 Comunicazione del Cuore", 
        descrizione: "Esprimere sentimenti profondi senza perdere dignità",
        moduli: [
          "Le parole che toccano l'anima",
          "Ascoltare con tutto il cuore",
          "Gestire i silenzi eloquenti",
          "Dire 'ti amo' nel modo giusto"
        ]
      },
      emozioni_intense: {
        titolo: "🎢 Gestione delle Emozioni Intense",
        descrizione: "Navigare la montagna russa dell'innamoramento",
        moduli: [
          "Riconoscere l'infatuazione vs amore",
          "Gestire la gelosia costruttivamente", 
          "Trasformare la paura in coraggio",
          "L'equilibrio emotivo nell'amore"
        ]
      },
      intimita_graduale: {
        titolo: "🌱 Costruire Intimità Graduale",
        descrizione: "Approfondire connessioni senza forzature",
        moduli: [
          "I livelli dell'intimità emotiva",
          "Rispettare i tempi del cuore",
          "Creare spazi sicuri per l'apertura",
          "L'arte della pazienza romantica"
        ]
      }
    };

    const laboratorio = laboratori[tipo as keyof typeof laboratori];
    if (!laboratorio) return "Tipo laboratorio non valido";

    // Crea evento laboratorio
    await this.annunciaLaboratorio(laboratorio, guildId);
    
    return `laboratorio_${tipo}_${Date.now()}`;
  }

  // 🎨 Metodi di supporto
  private creaCoppieSpeedDating(partecipanti: any[]): [any, any][] {
    const coppie: [any, any][] = [];
    const utilizzati = new Set();

    for (let i = 0; i < partecipanti.length - 1; i++) {
      if (utilizzati.has(i)) continue;
      
      for (let j = i + 1; j < partecipanti.length; j++) {
        if (utilizzati.has(j)) continue;
        
        coppie.push([partecipanti[i], partecipanti[j]]);
        utilizzati.add(i);
        utilizzati.add(j);
        break;
      }
    }

    return coppie;
  }

  private async annunciaEvento(evento: EventoStaginale, guildId: string): Promise<void> {
    if (!this.client) return;

    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle(`🎉 ${evento.nome}`)
      .setDescription(evento.descrizione)
      .addFields([
        { name: "⏰ Durata", value: `${evento.durata} ore`, inline: true },
        { name: "🎯 Attività", value: evento.attivita.map(a => `• ${a.nome}`).join('\n'), inline: false },
        { name: "🌟 Come Partecipare", value: "Reagisci con 💕 per unirti al festival!", inline: false }
      ])
      .setFooter({ text: "Festival dell'Amore powered by Kyotaro AI" })
      .setTimestamp();

    // Cerca un canale generale per l'annuncio
    const canaleGenerale = guild.channels.cache.find(c => 
      c.name.includes('general') || c.name.includes('generale') || c.name.includes('chat')
    ) as TextChannel;

    if (canaleGenerale) {
      try {
        await canaleGenerale.send({ embeds: [embed] });
      } catch (error) {
        console.log("❌ Errore annuncio evento");
      }
    }
  }

  private async annunciaLaboratorio(laboratorio: any, guildId: string): Promise<void> {
    if (!this.client) return;

    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle(`🎓 ${laboratorio.titolo}`)
      .setDescription(laboratorio.descrizione)
      .addFields([
        { name: "📚 Moduli del Workshop", value: laboratorio.moduli.map((m: string, i: number) => `${i + 1}. ${m}`).join('\n'), inline: false },
        { name: "💡 Cosa Imparerai", value: "Tecniche pratiche per migliorare le tue relazioni romantiche", inline: false },
        { name: "🎯 Per Chi", value: "Tutti coloro che vogliono amare ed essere amati in modo autentico", inline: false }
      ])
      .setFooter({ text: "Laboratori dell'Amore powered by Kyotaro AI" })
      .setTimestamp();

    const canaleGenerale = guild.channels.cache.find(c => 
      c.name.includes('general') || c.name.includes('generale') || c.name.includes('chat')
    ) as TextChannel;

    if (canaleGenerale) {
      try {
        await canaleGenerale.send({ embeds: [embed] });
      } catch (error) {
        console.log("❌ Errore annuncio laboratorio");
      }
    }
  }

  // 📊 Metodi per statistiche
  public getEventiAttivi(): EventoStaginale[] {
    return Array.from(this.eventiAttivi.values());
  }

  public getSessioniSpeedDating(): SessioneSpeedDating[] {
    return Array.from(this.sessioniSpeedDating.values());
  }
}

export const eventiDatingManager = new EventiDatingManager();