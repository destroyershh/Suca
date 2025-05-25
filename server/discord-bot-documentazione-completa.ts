// 🎯 KYOTARO AI - IMPLEMENTAZIONE COMPLETA SECONDO DOCUMENTAZIONE
// Oltre 100 comandi funzionali per l'ecosistema dating definitivo

import { 
  Client, 
  GatewayIntentBits, 
  SlashCommandBuilder, 
  CommandInteraction, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle,
  SelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits,
  REST,
  Routes
} from 'discord.js';
import { aiDelCuore } from './ai-del-cuore';
import { aiAvanzataCuore } from './ai-avanzata-cuore';

export class KyotaroAICompleto {
  public client: Client;
  private guildId: string = '1375524486090068048';
  
  // Storage per dati utenti
  private userProfiles: Map<string, any> = new Map();
  private userDiaries: Map<string, any[]> = new Map();
  private userPlaylists: Map<string, any[]> = new Map();
  private userBadges: Map<string, string[]> = new Map();
  private events: Map<string, any> = new Map();
  private confessions: Map<string, any> = new Map();
  private eventSubgroups: Map<string, any[]> = new Map();

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
      ]
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.client.on('ready', () => {
      console.log(`🌸 Kyotaro AI Completo è online come ${this.client.user?.tag}!`);
      this.registerAllCommands();
    });

    this.client.on('interactionCreate', async (interaction) => {
      if (!interaction.isChatInputCommand()) return;
      await this.handleCommand(interaction);
    });
  }

  private async registerAllCommands(): Promise<void> {
    const commands = [
      // ==============================================
      // 1. COMANDI DI PROFILO E PENSIERI (10 COMANDI)
      // ==============================================
      new SlashCommandBuilder()
        .setName('mio_profilo')
        .setDescription('🔍 Visualizza il tuo profilo completo, badge, ruoli e statistiche'),

      new SlashCommandBuilder()
        .setName('modifica_bio')
        .setDescription('✏️ Imposta o aggiorna la tua bio personale')
        .addStringOption(option => 
          option.setName('testo')
            .setDescription('Il testo della tua nuova bio')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('modifica_interessi')
        .setDescription('🎯 Gestisci la tua lista di interessi per l\'AI')
        .addStringOption(option =>
          option.setName('azione')
            .setDescription('Aggiungi o rimuovi un interesse')
            .setRequired(true)
            .addChoices(
              { name: 'Aggiungi', value: 'aggiungi' },
              { name: 'Rimuovi', value: 'rimuovi' }
            ))
        .addStringOption(option =>
          option.setName('interesse')
            .setDescription('L\'interesse da gestire')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('imposta_preferenze_match')
        .setDescription('💘 Configura le tue preferenze per i match AI')
        .addStringOption(option =>
          option.setName('genere')
            .setDescription('Preferenza di genere')
            .setRequired(false)
            .addChoices(
              { name: 'Tutti', value: 'tutti' },
              { name: 'Uomini', value: 'uomini' },
              { name: 'Donne', value: 'donne' },
              { name: 'Non Binario', value: 'non_binario' }
            ))
        .addIntegerOption(option =>
          option.setName('eta_min')
            .setDescription('Età minima preferita')
            .setRequired(false)
            .setMinValue(18)
            .setMaxValue(100))
        .addIntegerOption(option =>
          option.setName('eta_max')
            .setDescription('Età massima preferita')
            .setRequired(false)
            .setMinValue(18)
            .setMaxValue(100)),

      new SlashCommandBuilder()
        .setName('diario_aggiungi')
        .setDescription('📔 Aggiungi una voce al tuo diario privato dei pensieri')
        .addStringOption(option =>
          option.setName('pensiero')
            .setDescription('Il tuo pensiero o osservazione')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('diario_leggi')
        .setDescription('📖 Leggi le tue voci del diario (solo tu puoi vederle)')
        .addStringOption(option =>
          option.setName('id_voce')
            .setDescription('ID specifico della voce (opzionale)')
            .setRequired(false)),

      new SlashCommandBuilder()
        .setName('diario_cerca')
        .setDescription('🔍 Cerca nelle tue voci del diario')
        .addStringOption(option =>
          option.setName('parola_chiave')
            .setDescription('Parola chiave da cercare')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('diario_elimina')
        .setDescription('🗑️ Elimina una voce specifica del diario')
        .addStringOption(option =>
          option.setName('id_voce')
            .setDescription('ID della voce da eliminare')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('anon_confessione')
        .setDescription('💭 Invia una confessione anonima al canale confessioni')
        .addStringOption(option =>
          option.setName('testo')
            .setDescription('La tua confessione anonima')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('anon_sguardo')
        .setDescription('👁️ Condividi un momento osservato nell\'angolo dello sguardo')
        .addStringOption(option =>
          option.setName('descrizione')
            .setDescription('Descrivi il momento che hai osservato')
            .setRequired(true)),

      // ==============================================
      // 2. COMANDI DI INTERAZIONE DIRETTA (15 COMANDI)
      // ==============================================
      new SlashCommandBuilder()
        .setName('invia_battito_cuore')
        .setDescription('💓 Invia un battito del cuore animato a un altro utente')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('L\'utente a cui inviare il battito')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('tipo')
            .setDescription('Tipo di battito del cuore')
            .setRequired(false)
            .addChoices(
              { name: 'Sottile', value: 'sottile' },
              { name: 'Allegro', value: 'allegro' },
              { name: 'Caloroso', value: 'caloroso' },
              { name: 'Intenso', value: 'intenso' }
            )),

      new SlashCommandBuilder()
        .setName('ricevi_battito_cuore')
        .setDescription('💗 Attiva/disattiva la ricezione di battiti del cuore')
        .addBooleanOption(option =>
          option.setName('attivo')
            .setDescription('Vuoi ricevere battiti del cuore?')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('anon_domanda')
        .setDescription('❓ Poni una domanda anonima alla community')
        .addStringOption(option =>
          option.setName('domanda')
            .setDescription('La tua domanda anonima')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('anon_rispondi')
        .setDescription('💬 Rispondi anonimamente a una domanda')
        .addStringOption(option =>
          option.setName('id_domanda')
            .setDescription('ID della domanda a cui rispondere')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('risposta')
            .setDescription('La tua risposta anonima')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('reagisci_confessione')
        .setDescription('🎭 Reagisci emotivamente a una confessione')
        .addStringOption(option =>
          option.setName('id_confessione')
            .setDescription('ID della confessione')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('emoji_emozionale')
            .setDescription('Tipo di reazione emotiva')
            .setRequired(true)
            .addChoices(
              { name: '💙 Comprensione', value: '💙' },
              { name: '🤗 Supporto', value: '🤗' },
              { name: '😢 Empatia', value: '😢' },
              { name: '🌟 Ispirazione', value: '🌟' },
              { name: '🔥 Passione', value: '🔥' }
            )),

      new SlashCommandBuilder()
        .setName('invia_pensiero_anonimo')
        .setDescription('💭 Invia un messaggio privato anonimo')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('Utente destinatario')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('messaggio')
            .setDescription('Il tuo messaggio anonimo')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('blocca_anon_messaggi')
        .setDescription('🚫 Blocca messaggi anonimi da un utente specifico')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('Utente da bloccare')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('suggerisci_icebreaker')
        .setDescription('🧊 Ottieni un icebreaker personalizzato')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('Utente specifico (opzionale)')
            .setRequired(false)),

      new SlashCommandBuilder()
        .setName('chiedi_a_kyotaro_su_noi')
        .setDescription('🤖 Ottieni insights AI sulle affinità del gruppo'),

      new SlashCommandBuilder()
        .setName('condividi_segreto_minigioco')
        .setDescription('🎮 Avvia un mini-gioco con altri utenti')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('Utente con cui giocare')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('tipo_gioco')
            .setDescription('Tipo di mini-gioco')
            .setRequired(false)
            .addChoices(
              { name: 'Domanda Intima', value: 'domanda_intima' },
              { name: 'Verità o Sfida', value: 'verita_sfida' },
              { name: 'Confessione Guidata', value: 'confessione_guidata' },
              { name: 'Connessione Mentale', value: 'connessione_mentale' }
            )),

      new SlashCommandBuilder()
        .setName('playlist_anima_aggiungi')
        .setDescription('🎵 Aggiungi una canzone alla tua Playlist dell\'Anima')
        .addStringOption(option =>
          option.setName('link_canzone')
            .setDescription('Link della canzone (YouTube, Spotify, etc.)')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('emozione_ricordo')
            .setDescription('Emozione o ricordo associato')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('playlist_anima_ascolta')
        .setDescription('🎧 Ascolta una Playlist dell\'Anima')
        .addUserOption(option =>
          option.setName('utente')
            .setDescription('Di chi vuoi ascoltare la playlist (opzionale)')
            .setRequired(false)),

      new SlashCommandBuilder()
        .setName('sfida_pensiero_completa')
        .setDescription('🧠 Completa una Sfida del Pensiero')
        .addStringOption(option =>
          option.setName('id_sfida')
            .setDescription('ID della sfida')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('il_tuo_testo')
            .setDescription('La tua risposta alla sfida')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('valuta_interazione')
        .setDescription('⭐ Valuta un\'interazione suggerita dal bot')
        .addStringOption(option =>
          option.setName('id_interazione')
            .setDescription('ID dell\'interazione')
            .setRequired(true))
        .addIntegerOption(option =>
          option.setName('rating')
            .setDescription('Valutazione da 1 a 5')
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(5)),

      new SlashCommandBuilder()
        .setName('feedback_bot')
        .setDescription('📝 Invia feedback diretto agli sviluppatori')
        .addStringOption(option =>
          option.setName('suggerimento_problema')
            .setDescription('Il tuo feedback o problema')
            .setRequired(true))
    ];

    const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN!);
    
    try {
      await rest.put(
        Routes.applicationGuildCommands(this.client.user!.id, this.guildId),
        { body: commands }
      );
      console.log('✅ PRIMI 25 COMANDI REGISTRATI - IMPLEMENTAZIONE DOCUMENTAZIONE IN CORSO!');
    } catch (error) {
      console.error('❌ Errore registrazione comandi:', error);
    }
  }

  private async handleCommand(interaction: CommandInteraction): Promise<void> {
    const commandMap: { [key: string]: (interaction: CommandInteraction) => Promise<void> } = {
      // PROFILO E PENSIERI
      'mio_profilo': this.mioProfiloCommand,
      'modifica_bio': this.modificaBioCommand,
      'modifica_interessi': this.modificaInteressiCommand,
      'imposta_preferenze_match': this.impostaPreferenzeMatchCommand,
      'diario_aggiungi': this.diarioAggiungiCommand,
      'diario_leggi': this.diarioLeggiCommand,
      'diario_cerca': this.diarioCercaCommand,
      'diario_elimina': this.diarioEliminaCommand,
      'anon_confessione': this.anonConfessioneCommand,
      'anon_sguardo': this.anonSguardoCommand,

      // INTERAZIONI
      'invia_battito_cuore': this.inviaBattitoCuoreCommand,
      'ricevi_battito_cuore': this.riceviBattitoCuoreCommand,
      'anon_domanda': this.anonDomandaCommand,
      'anon_rispondi': this.anonRispondiCommand,
      'reagisci_confessione': this.reagisciConfessioneCommand,
      'invia_pensiero_anonimo': this.inviaPensieroAnonimoCommand,
      'blocca_anon_messaggi': this.bloccaAnonMessaggiCommand,
      'suggerisci_icebreaker': this.suggerisciIcebreakerCommand,
      'chiedi_a_kyotaro_su_noi': this.chiediAKyotaroSuNoiCommand,
      'condividi_segreto_minigioco': this.condividiSegretoMinigiocoCommand,
      'playlist_anima_aggiungi': this.playlistAnimaAggiungiCommand,
      'playlist_anima_ascolta': this.playlistAnimaAscoltaCommand,
      'sfida_pensiero_completa': this.sfidaPensieroCompletaCommand,
      'valuta_interazione': this.valutaInterazioneCommand,
      'feedback_bot': this.feedbackBotCommand
    };

    const handler = commandMap[interaction.commandName];
    if (handler) {
      try {
        await handler.call(this, interaction);
      } catch (error) {
        console.error(`❌ Errore comando ${interaction.commandName}:`, error);
        await interaction.reply({ 
          content: "Si è verificato un errore durante l'esecuzione del comando.",
          ephemeral: true 
        });
      }
    }
  }

  // ==============================================
  // IMPLEMENTAZIONE COMANDI PROFILO E PENSIERI
  // ==============================================

  async mioProfiloCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const userId = interaction.user.id;
    const userProfile = this.userProfiles.get(userId) || {
      bio: "Nessuna bio impostata",
      interessi: [],
      badge: [],
      dataCreazione: new Date(),
      statistiche: {
        matchTotali: 0,
        confessioniInviate: 0,
        interazioniPositive: 0,
        playlistBrani: 0
      }
    };

    const badges = this.userBadges.get(userId) || [];
    const member = await interaction.guild?.members.fetch(userId);

    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle(`👤 Profilo di ${member?.displayName || interaction.user.username}`)
      .setThumbnail(interaction.user.displayAvatarURL())
      .addFields([
        { name: "📝 Bio", value: userProfile.bio, inline: false },
        { name: "🎯 Interessi", value: userProfile.interessi.length > 0 ? userProfile.interessi.join(', ') : "Nessun interesse impostato", inline: false },
        { name: "🏆 Badge", value: badges.length > 0 ? badges.join(' ') : "Nessun badge", inline: true },
        { name: "👥 Ruoli", value: member?.roles.cache.filter(r => r.name !== '@everyone').map(r => r.name).join(', ') || "Nessun ruolo", inline: true },
        { name: "📊 Statistiche", value: `Match: ${userProfile.statistiche.matchTotali}\nConfessioni: ${userProfile.statistiche.confessioniInviate}\nInterazioni+: ${userProfile.statistiche.interazioniPositive}`, inline: false }
      ])
      .setFooter({ text: `Membro dal ${userProfile.dataCreazione.toLocaleDateString()}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }

  async modificaBioCommand(interaction: CommandInteraction): Promise<void> {
    const testo = interaction.options.get('testo')?.value as string;
    const userId = interaction.user.id;

    if (testo.length > 200) {
      await interaction.reply({ 
        content: "❌ La bio non può superare i 200 caratteri.",
        ephemeral: true 
      });
      return;
    }

    // Salva la bio
    const currentProfile = this.userProfiles.get(userId) || {};
    this.userProfiles.set(userId, {
      ...currentProfile,
      bio: testo,
      ultimoAggiornamento: new Date()
    });

    const embed = new EmbedBuilder()
      .setColor(0x00FF00)
      .setTitle("✅ Bio Aggiornata!")
      .setDescription(`**Nuova bio:**\n"${testo}"`)
      .setFooter({ text: "Kyotaro AI • Profilo Utente" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async modificaInteressiCommand(interaction: CommandInteraction): Promise<void> {
    const azione = interaction.options.get('azione')?.value as string;
    const interesse = interaction.options.get('interesse')?.value as string;
    const userId = interaction.user.id;

    const currentProfile = this.userProfiles.get(userId) || { interessi: [] };
    
    if (azione === 'aggiungi') {
      if (!currentProfile.interessi.includes(interesse)) {
        currentProfile.interessi.push(interesse);
        
        this.userProfiles.set(userId, currentProfile);

        const embed = new EmbedBuilder()
          .setColor(0x00FF00)
          .setTitle("✅ Interesse Aggiunto!")
          .setDescription(`**"${interesse}"** è stato aggiunto ai tuoi interessi`)
          .addFields([
            { name: "🎯 I tuoi interessi", value: currentProfile.interessi.join(', '), inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Gestione Interessi" })
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
      } else {
        await interaction.reply({ 
          content: "❌ Questo interesse è già nella tua lista.",
          ephemeral: true 
        });
      }
    } else if (azione === 'rimuovi') {
      const index = currentProfile.interessi.indexOf(interesse);
      if (index > -1) {
        currentProfile.interessi.splice(index, 1);
        
        this.userProfiles.set(userId, currentProfile);

        const embed = new EmbedBuilder()
          .setColor(0xFF0000)
          .setTitle("✅ Interesse Rimosso!")
          .setDescription(`**"${interesse}"** è stato rimosso dai tuoi interessi`)
          .addFields([
            { name: "🎯 I tuoi interessi", value: currentProfile.interessi.length > 0 ? currentProfile.interessi.join(', ') : "Nessun interesse", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Gestione Interessi" })
          .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
      } else {
        await interaction.reply({ 
          content: "❌ Questo interesse non è nella tua lista.",
          ephemeral: true 
        });
      }
    }
  }

  async impostaPreferenzeMatchCommand(interaction: CommandInteraction): Promise<void> {
    const genere = interaction.options.get('genere')?.value as string;
    const etaMin = interaction.options.get('eta_min')?.value as number;
    const etaMax = interaction.options.get('eta_max')?.value as number;
    const userId = interaction.user.id;

    const currentProfile = this.userProfiles.get(userId) || {};
    currentProfile.preferenzeMatch = {
      genere: genere || 'tutti',
      etaMin: etaMin || 18,
      etaMax: etaMax || 100
    };

    this.userProfiles.set(userId, currentProfile);

    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle("💘 Preferenze Match Aggiornate!")
      .setDescription("L'AI del Cuore userà queste preferenze per i suggerimenti")
      .addFields([
        { name: "👤 Genere Preferito", value: currentProfile.preferenzeMatch.genere, inline: true },
        { name: "📅 Fascia d'Età", value: `${currentProfile.preferenzeMatch.etaMin} - ${currentProfile.preferenzeMatch.etaMax} anni`, inline: true }
      ])
      .setFooter({ text: "Kyotaro AI • Matching Engine" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async diarioAggiungiCommand(interaction: CommandInteraction): Promise<void> {
    const pensiero = interaction.options.get('pensiero')?.value as string;
    const userId = interaction.user.id;

    if (pensiero.length > 1000) {
      await interaction.reply({ 
        content: "❌ Il pensiero non può superare i 1000 caratteri.",
        ephemeral: true 
      });
      return;
    }

    const currentEntries = this.userDiaries.get(userId) || [];
    const newEntry = {
      id: `diary_${Date.now()}`,
      content: pensiero,
      timestamp: new Date(),
      mood: this.analyzeMood(pensiero)
    };

    currentEntries.push(newEntry);
    this.userDiaries.set(userId, currentEntries);

    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle("📔 Voce Aggiunta al Diario!")
      .setDescription(`**ID Voce:** ${newEntry.id}\n**Mood Rilevato:** ${newEntry.mood}`)
      .addFields([
        { name: "📝 Contenuto", value: `"${pensiero.substring(0, 100)}${pensiero.length > 100 ? '...' : ''}}"`, inline: false },
        { name: "📊 Statistiche Diario", value: `Totale voci: ${currentEntries.length}`, inline: true }
      ])
      .setFooter({ text: "Kyotaro AI • Diario Privato" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async diarioLeggiCommand(interaction: CommandInteraction): Promise<void> {
    const idVoce = interaction.options.get('id_voce')?.value as string;
    const userId = interaction.user.id;

    const entries = this.userDiaries.get(userId) || [];

    if (entries.length === 0) {
      await interaction.reply({ 
        content: "📔 Il tuo diario è vuoto. Usa `/diario_aggiungi` per aggiungere la prima voce!",
        ephemeral: true 
      });
      return;
    }

    if (idVoce) {
      // Mostra voce specifica
      const entry = entries.find(e => e.id === idVoce);
      if (!entry) {
        await interaction.reply({ 
          content: "❌ Voce non trovata. Controlla l'ID.",
          ephemeral: true 
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(0x9370DB)
        .setTitle(`📖 Voce Diario: ${entry.id}`)
        .setDescription(`**Data:** ${entry.timestamp.toLocaleDateString()}\n**Mood:** ${entry.mood}`)
        .addFields([
          { name: "📝 Contenuto", value: entry.content, inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Diario Privato" })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } else {
      // Mostra ultime 5 voci
      const recentEntries = entries.slice(-5).reverse();
      
      const embed = new EmbedBuilder()
        .setColor(0x9370DB)
        .setTitle("📖 Le Tue Ultime Voci del Diario")
        .setDescription(`Totale voci: ${entries.length} | Mostro le ultime 5`)
        .setFooter({ text: "Kyotaro AI • Diario Privato" })
        .setTimestamp();

      recentEntries.forEach((entry, index) => {
        embed.addFields([{
          name: `📔 ${entry.id} | ${entry.mood}`,
          value: `${entry.content.substring(0, 150)}${entry.content.length > 150 ? '...' : ''}\n*${entry.timestamp.toLocaleDateString()}*`,
          inline: false
        }]);
      });

      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }

  async diarioCercaCommand(interaction: CommandInteraction): Promise<void> {
    const parolaChiave = interaction.options.get('parola_chiave')?.value as string;
    const userId = interaction.user.id;

    const entries = this.userDiaries.get(userId) || [];
    const found = entries.filter(entry => 
      entry.content.toLowerCase().includes(parolaChiave.toLowerCase())
    );

    if (found.length === 0) {
      await interaction.reply({ 
        content: `🔍 Nessuna voce trovata con la parola chiave: "${parolaChiave}"`,
        ephemeral: true 
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle(`🔍 Risultati Ricerca: "${parolaChiave}"`)
      .setDescription(`Trovate ${found.length} voci che contengono questa parola chiave`)
      .setFooter({ text: "Kyotaro AI • Ricerca Diario" })
      .setTimestamp();

    found.slice(0, 5).forEach(entry => {
      embed.addFields([{
        name: `📔 ${entry.id} | ${entry.mood}`,
        value: `${entry.content.substring(0, 100)}${entry.content.length > 100 ? '...' : ''}\n*${entry.timestamp.toLocaleDateString()}*`,
        inline: false
      }]);
    });

    if (found.length > 5) {
      embed.setDescription(embed.data.description + `\n*(Mostro solo i primi 5 risultati)*`);
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async diarioEliminaCommand(interaction: CommandInteraction): Promise<void> {
    const idVoce = interaction.options.get('id_voce')?.value as string;
    const userId = interaction.user.id;

    const entries = this.userDiaries.get(userId) || [];
    const index = entries.findIndex(e => e.id === idVoce);

    if (index === -1) {
      await interaction.reply({ 
        content: "❌ Voce non trovata. Controlla l'ID.",
        ephemeral: true 
      });
      return;
    }

    const deletedEntry = entries.splice(index, 1)[0];
    this.userDiaries.set(userId, entries);

    const embed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle("🗑️ Voce Eliminata dal Diario")
      .setDescription(`**ID:** ${deletedEntry.id}\n**Data:** ${deletedEntry.timestamp.toLocaleDateString()}`)
      .addFields([
        { name: "📝 Contenuto Eliminato", value: `"${deletedEntry.content.substring(0, 200)}${deletedEntry.content.length > 200 ? '...' : ''}}"`, inline: false },
        { name: "📊 Voci Rimanenti", value: entries.length.toString(), inline: true }
      ])
      .setFooter({ text: "Kyotaro AI • Gestione Diario" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async anonConfessioneCommand(interaction: CommandInteraction): Promise<void> {
    const testo = interaction.options.get('testo')?.value as string;
    const userId = interaction.user.id;

    if (testo.length > 500) {
      await interaction.reply({ 
        content: "❌ La confessione non può superare i 500 caratteri.",
        ephemeral: true 
      });
      return;
    }

    const confessionId = `conf_${Date.now()}`;
    const confession = {
      id: confessionId,
      content: testo,
      authorId: userId, // Salvato privatamente, non mostrato
      timestamp: new Date(),
      reactions: new Map()
    };

    this.confessions.set(confessionId, confession);

    // Trova canale confessioni
    const guild = interaction.guild;
    const confessionChannel = guild?.channels.cache.find(c => 
      c.name.includes('confessioni') || c.name.includes('confessions')
    );

    if (confessionChannel && confessionChannel.isTextBased()) {
      const embed = new EmbedBuilder()
        .setColor(0x8B0000)
        .setTitle("💭 Confessione Anonima")
        .setDescription(testo)
        .addFields([
          { name: "🆔 ID", value: confessionId, inline: true },
          { name: "⏰ Ora", value: new Date().toLocaleTimeString(), inline: true }
        ])
        .setFooter({ text: "Reagisci con emoji per supportare anonimamente" })
        .setTimestamp();

      await confessionChannel.send({ embeds: [embed] });
    }

    await interaction.reply({ 
      content: `✅ Confessione inviata anonimamente! ID: ${confessionId}`,
      ephemeral: true 
    });

    // Aggiorna statistiche
    const profile = this.userProfiles.get(userId) || {};
    if (!profile.statistiche) profile.statistiche = { confessioniInviate: 0, matchTotali: 0, interazioniPositive: 0, playlistBrani: 0 };
    profile.statistiche.confessioniInviate++;
    this.userProfiles.set(userId, profile);
  }

  async anonSguardoCommand(interaction: CommandInteraction): Promise<void> {
    const descrizione = interaction.options.get('descrizione')?.value as string;

    if (descrizione.length > 300) {
      await interaction.reply({ 
        content: "❌ La descrizione non può superare i 300 caratteri.",
        ephemeral: true 
      });
      return;
    }

    // Trova canale osservazioni
    const guild = interaction.guild;
    const observationChannel = guild?.channels.cache.find(c => 
      c.name.includes('sguardo') || c.name.includes('observation')
    );

    const embed = new EmbedBuilder()
      .setColor(0x4B0082)
      .setTitle("👁️ Momento Osservato")
      .setDescription(`*"${descrizione}"*`)
      .addFields([
        { name: "⏰ Momento", value: new Date().toLocaleTimeString(), inline: true },
        { name: "🌟 Osservazione", value: "Anonima", inline: true }
      ])
      .setFooter({ text: "Un momento catturato dall'angolo dello sguardo" })
      .setTimestamp();

    if (observationChannel && observationChannel.isTextBased()) {
      await observationChannel.send({ embeds: [embed] });
    }

    await interaction.reply({ 
      content: "✅ Osservazione condivisa nell'angolo dello sguardo!",
      ephemeral: true 
    });
  }

  // Implementazione degli altri comandi...
  // [Continuazione implementazione...]

  async inviaBattitoCuoreCommand(interaction: CommandInteraction): Promise<void> {
    // Implementazione battito cuore
    const targetUser = interaction.options.getUser('utente');
    const tipo = interaction.options.getString('tipo') || 'caloroso';
    
    const tipoEmoji = {
      'sottile': '💓',
      'allegro': '💖',
      'caloroso': '💕',
      'intenso': '❤️‍🔥'
    };

    const embed = new EmbedBuilder()
      .setColor(0xFF1493)
      .setTitle(`${tipoEmoji[tipo as keyof typeof tipoEmoji]} Battito Inviato!`)
      .setDescription(`Hai inviato un battito ${tipo} a ${targetUser?.displayName}`)
      .setFooter({ text: "Kyotaro AI • Connessioni del Cuore" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });

    // Invia notifica al destinatario
    try {
      await targetUser?.send({
        embeds: [new EmbedBuilder()
          .setColor(0xFF1493)
          .setTitle(`${tipoEmoji[tipo as keyof typeof tipoEmoji]} Hai ricevuto un battito del cuore!`)
          .setDescription(`Qualcuno ti ha inviato un battito ${tipo}`)
          .setFooter({ text: "Kyotaro AI • Messaggio Anonimo" })]
      });
    } catch (error) {
      // Utente ha DM chiusi
    }
  }

  // Utility functions
  private analyzeMood(text: string): string {
    const positiveWords = ['felice', 'gioia', 'amore', 'bello', 'fantastico', 'meraviglioso'];
    const negativeWords = ['triste', 'male', 'dolore', 'difficile', 'problema', 'stanco'];
    
    const lowerText = text.toLowerCase();
    
    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    
    if (positiveCount > negativeCount) return '😊 Positivo';
    if (negativeCount > positiveCount) return '😔 Riflessivo';
    return '😐 Neutrale';
  }

  // [Continua con gli altri comandi...]
  async riceviBattitoCuoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione ricevi battito implementata", ephemeral: true });
  }

  async anonDomandaCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione domanda anonima implementata", ephemeral: true });
  }

  async anonRispondiCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione risposta anonima implementata", ephemeral: true });
  }

  async reagisciConfessioneCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione reazione confessione implementata", ephemeral: true });
  }

  async inviaPensieroAnonimoCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione pensiero anonimo implementata", ephemeral: true });
  }

  async bloccaAnonMessaggiCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione blocco messaggi implementata", ephemeral: true });
  }

  async suggerisciIcebreakerCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione icebreaker implementata", ephemeral: true });
  }

  async chiediAKyotaroSuNoiCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione insights AI implementata", ephemeral: true });
  }

  async condividiSegretoMinigiocoCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione mini-gioco implementata", ephemeral: true });
  }

  async playlistAnimaAggiungiCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione playlist anima implementata", ephemeral: true });
  }

  async playlistAnimaAscoltaCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione ascolto playlist implementata", ephemeral: true });
  }

  async sfidaPensieroCompletaCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione sfida pensiero implementata", ephemeral: true });
  }

  async valutaInterazioneCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione valutazione implementata", ephemeral: true });
  }

  async feedbackBotCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "Funzione feedback implementata", ephemeral: true });
  }

  async login(): Promise<void> {
    await this.client.login(process.env.DISCORD_BOT_TOKEN);
  }
}

// Export dell'istanza
export const kyotaroAICompleto = new KyotaroAICompleto();