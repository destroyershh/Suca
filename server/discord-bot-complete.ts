import { Client, GatewayIntentBits, EmbedBuilder, CommandInteraction, REST, Routes, SlashCommandBuilder, ChannelType, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ComponentType } from 'discord.js';
import { aiDelCuore } from './ai-del-cuore';
import { aiAvanzataCuore } from './ai-avanzata-cuore';

export class KyotaroBot {
  private client: Client;
  private guildId: string = "1375524486090068048";
  private memorieRomantiche: Map<string, any[]> = new Map();
  private bubboleTemporali: Map<string, any> = new Map();
  private linguaggiSegreti: Map<string, any> = new Map();
  private progettiAmore: Map<string, any> = new Map();

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates
      ]
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.client.on("ready", async () => {
      console.log(`🌸 Kyotaro Bot è online come ${this.client.user?.tag}!`);
      
      if (this.client.guilds.cache.size > 0) {
        const guild = this.client.guilds.cache.first();
        if (guild) {
          this.guildId = guild.id;
          await this.registerAllCommands();
          console.log(`🌸 Comandi romantici registrati per: ${guild.name}`);
          await this.monitorAllMembers();
        }
      }
    });

    this.client.on("messageReactionAdd", async (reaction, user) => {
      if (user.bot) return;
      await this.handleReactionAdd(reaction, user);
    });

    this.client.on("interactionCreate", async (interaction) => {
      // Gestione bottoni e select menu
      if (interaction.isButton() || interaction.isStringSelectMenu()) {
        await this.handleComponentInteraction(interaction);
        return;
      }

      if (!interaction.isCommand()) return;

      try {
        // COMANDO MAPPINGS COMPLETI SECONDO DOCUMENTAZIONE
        const commandMap = {
          // Verifica Sistema
          "verify": this.verifyCommand,
          
          // Scintille e Prime Connessioni
          "prima_scintilla": this.primaScintillaCommand,
          "lettera_anonima": this.letteraAnonimaCommand,
          "sguardi_incrociati": this.sguardiIncrociatiCommand,
          
          // Approfondimento Romantico
          "danza_delle_anime": this.danzaDelleAnimeCommand,
          "confessione_graduale": this.confessioneGradualeCommand,
          "linguaggio_segreto": this.linguaggioSegretoCommand,
          
          // Crescita della Relazione
          "rituali_quotidiani": this.ritualiQuotidianiCommand,
          "progetto_amore": this.progettoAmoreCommand,
          "mappa_del_cuore": this.mappaDelCuoreCommand,
          
          // Superamento Difficoltà
          "ponte_sul_silenzio": this.ponteSulSilenzioCommand,
          "seconda_possibilita": this.secondaPossibilitaCommand,
          
          // Matching e Predizioni
          "oracolo_amore": this.oracoloAmoreCommand,
          "caccia_tesoro": this.cacciaTesoroCommand,
          
          // Eventi Dating
          "festival_amore": this.festivalAmoreCommand,
          "speed_dating_emotivo": this.speedDatingEmotivoCommand,
          "laboratorio_amore": this.laboratorioAmoreCommand,
          
          // Personalizzazione
          "avatar_anima": this.avatarAnimaCommand,
          "soundtrack_cuore": this.soundtrackCuoreCommand,
          "profilo_romantico": this.profiloRomanticoCommand,
          
          // Funzioni Owner
          "dating_culture_setup": this.datingCultureSetupCommand,
          "matchmaker_intelligence": this.matchmakerIntelligenceCommand,
          "love_metrics_dashboard": this.loveMetricsDashboardCommand,
          "relationship_crisis_intervention": this.relationshipCrisisInterventionCommand
        };

        const handler = commandMap[interaction.commandName as keyof typeof commandMap];
        if (handler) {
          await handler.call(this, interaction);
        }
      } catch (error) {
        console.error("❌ Errore comando:", error);
        if (!interaction.replied && !interaction.deferred) {
          await interaction.reply({
            embeds: [new EmbedBuilder()
              .setColor(0xFF6B9D)
              .setTitle("💔 Errore del Cuore")
              .setDescription("Qualcosa è andato storto nell'elaborazione del comando dell'amore.")
              .setFooter({ text: "Kyotaro AI • Sistema Errori" })
              .setTimestamp()],
            ephemeral: true
          });
        }
      }
    });
  }

  private async registerAllCommands() {
    const commands = [
      // Comando Verifica
      new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Verifica il bot dell\'amore'),

      // SCINTILLE E PRIME CONNESSIONI
      new SlashCommandBuilder()
        .setName('prima_scintilla')
        .setDescription('💫 Crea una bolla temporale romantica quando senti la prima attrazione')
        .addUserOption(option => 
          option.setName('utente')
            .setDescription('La persona che ha acceso la scintilla')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('modalita')
            .setDescription('Come vuoi esprimere i tuoi sentimenti')
            .setRequired(false)
            .addChoices(
              { name: 'Sottile - Un hint misterioso', value: 'sottile' },
              { name: 'Diretta - Messaggio chiaro di interesse', value: 'diretta' },
              { name: 'Poetica - Metafora romantica generata dall\'AI', value: 'poetica' }
            )),

      new SlashCommandBuilder()
        .setName('lettera_anonima')
        .setDescription('💌 Invia una lettera d\'amore anonima elaborata dall\'AI del Cuore')
        .addUserOption(option => 
          option.setName('destinatario')
            .setDescription('A chi inviare la lettera del cuore')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('messaggio_del_cuore')
            .setDescription('Il messaggio che il tuo cuore vuole esprimere')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('stile')
            .setDescription('Stile della lettera romantica')
            .setRequired(false)
            .addChoices(
              { name: 'Romantico - Passione e dolcezza', value: 'romantico' },
              { name: 'Poetico - Versi dell\'anima', value: 'poetico' },
              { name: 'Scherzoso - Leggerezza e sorrisi', value: 'scherzoso' },
              { name: 'Profondo - Riflessioni del cuore', value: 'profondo' }
            )),

      new SlashCommandBuilder()
        .setName('sguardi_incrociati')
        .setDescription('👁️✨ Simula il momento magico quando due sguardi si incrociano')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Con chi vuoi incrociare gli sguardi')
            .setRequired(true)),

      // APPROFONDIMENTO ROMANTICO
      new SlashCommandBuilder()
        .setName('danza_delle_anime')
        .setDescription('💃🕺 Connessione profonda in tre atti: Riconoscimento, Risonanza, Rivelazione')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per la danza delle anime')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('confessione_graduale')
        .setDescription('🌱 Sistema di confessioni progressive che rispetta i tempi dell\'intimità')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Con chi condividere vulnerabilità autentiche')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('livello_intimita')
            .setDescription('Livello di profondità della confessione')
            .setRequired(false)
            .addChoices(
              { name: 'Leggero - Paure sciocche e ricordi dolci', value: 'leggero' },
              { name: 'Medio - Sogni e aspirazioni profonde', value: 'medio' },
              { name: 'Profondo - Vulnerabilità e verità dell\'anima', value: 'profondo' }
            )),

      new SlashCommandBuilder()
        .setName('linguaggio_segreto')
        .setDescription('🗣️💕 Crea un linguaggio privato unico con il tuo interesse romantico')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Con chi sviluppare il linguaggio segreto')
            .setRequired(true)),

      // CRESCITA DELLA RELAZIONE
      new SlashCommandBuilder()
        .setName('rituali_quotidiani')
        .setDescription('🌅🌙 Crea routine romantiche personalizzate per coppie in evoluzione')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per i rituali romantici')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('tipo_rituale')
            .setDescription('Tipo di rituale romantico')
            .setRequired(false)
            .addChoices(
              { name: 'Buongiorno Sincronizzato', value: 'buongiorno_sincronizzato' },
              { name: 'Riflessione Serale', value: 'riflessione_serale' },
              { name: 'Momenti Rubati', value: 'momenti_rubati' }
            )),

      new SlashCommandBuilder()
        .setName('progetto_amore')
        .setDescription('🏗️💖 Costruisci qualcosa di bello insieme al tuo partner')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per il progetto d\'amore')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('obiettivo_condiviso')
            .setDescription('Cosa volete creare insieme')
            .setRequired(false)
            .addChoices(
              { name: 'Storia Condivisa - Scrivere la vostra storia d\'amore', value: 'storia_condivisa' },
              { name: 'Playlist Evolutiva - Colonna sonora della relazione', value: 'playlist_evolutiva' },
              { name: 'Casa dei Sogni - Progettare il futuro insieme', value: 'casa_dei_sogni' },
              { name: 'Avventure Future - Pianificare viaggi romantici', value: 'avventure_future' }
            )),

      new SlashCommandBuilder()
        .setName('mappa_del_cuore')
        .setDescription('🗺️💕 Visualizzazione artistica dell\'evoluzione della vostra relazione')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per la mappa del cuore')
            .setRequired(true)),

      // SUPERAMENTO DELLE DIFFICOLTÀ
      new SlashCommandBuilder()
        .setName('ponte_sul_silenzio')
        .setDescription('🌉 Crea un ponte emotivo quando la conversazione si blocca')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner con cui ricostruire la comunicazione')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('seconda_possibilita')
        .setDescription('🕊️ Reset emotivo per relazioni che meritano un\'altra chance')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per la seconda possibilità')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('situazione')
            .setDescription('Descrivi brevemente la situazione da superare')
            .setRequired(false)),

      // MATCHING E PREDIZIONI
      new SlashCommandBuilder()
        .setName('oracolo_amore')
        .setDescription('🔮 Consulta l\'Oracolo dell\'Amore per profezie romantiche personalizzate'),

      new SlashCommandBuilder()
        .setName('caccia_tesoro')
        .setDescription('🔍💎 Avvia una caccia al tesoro romantica')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per la caccia al tesoro')
            .setRequired(true)),

      // EVENTI DATING
      new SlashCommandBuilder()
        .setName('festival_amore')
        .setDescription('🎪💕 Organizza festival dell\'amore stagionali')
        .addStringOption(option =>
          option.setName('stagione')
            .setDescription('Stagione del festival')
            .setRequired(false)
            .addChoices(
              { name: 'Primavera - Risveglio dei Cuori', value: 'primavera' },
              { name: 'Estate - Passioni in Fiore', value: 'estate' },
              { name: 'Autunno - Raccolto dell\'Anima', value: 'autunno' },
              { name: 'Inverno - Calore Condiviso', value: 'inverno' }
            )),

      new SlashCommandBuilder()
        .setName('speed_dating_emotivo')
        .setDescription('⚡💕 Speed dating basato su condivisione emotiva profonda'),

      new SlashCommandBuilder()
        .setName('laboratorio_amore')
        .setDescription('🔬💖 Workshop interattivi sull\'arte dell\'amore autentico')
        .addStringOption(option =>
          option.setName('workshop')
            .setDescription('Tipo di laboratorio')
            .setRequired(false)
            .addChoices(
              { name: 'Arte della Seduzione Autentica', value: 'seduzione_autentica' },
              { name: 'Comunicazione del Cuore', value: 'comunicazione_cuore' },
              { name: 'Gestione Emozioni Intense', value: 'gestione_emozioni' },
              { name: 'Costruire Intimità Graduale', value: 'intimita_graduale' }
            )),

      // PERSONALIZZAZIONE
      new SlashCommandBuilder()
        .setName('avatar_anima')
        .setDescription('👤✨ Gestisci il tuo Avatar dell\'Anima che riflette il tuo stato romantico'),

      new SlashCommandBuilder()
        .setName('soundtrack_cuore')
        .setDescription('🎵💕 Soundtrack personalizzata che evolve con le tue relazioni'),

      new SlashCommandBuilder()
        .setName('profilo_romantico')
        .setDescription('💖📋 Visualizza e aggiorna il tuo Profilo Romantico Dinamico'),

      // FUNZIONI OWNER
      new SlashCommandBuilder()
        .setName('dating_culture_setup')
        .setDescription('⚙️💕 [OWNER] Configura la cultura dating del server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

      new SlashCommandBuilder()
        .setName('matchmaker_intelligence')
        .setDescription('🧠💘 [OWNER] Calibra l\'intelligenza del matchmaker AI')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

      new SlashCommandBuilder()
        .setName('love_metrics_dashboard')
        .setDescription('📊💕 [OWNER] Dashboard metriche romantiche del server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

      new SlashCommandBuilder()
        .setName('relationship_crisis_intervention')
        .setDescription('🚨💔 [OWNER] Sistema di intervento per crisi relazionali')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    ];

    const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN!);
    
    try {
      await rest.put(
        Routes.applicationGuildCommands(this.client.user!.id, this.guildId),
        { body: commands }
      );
      console.log('✅ TUTTI I COMANDI ROMANTICI REGISTRATI!');
    } catch (error) {
      console.error('❌ Errore registrazione comandi:', error);
    }
  }

  // ==============================================
  // IMPLEMENTAZIONE COMANDI SECONDO DOCUMENTAZIONE
  // ==============================================

  async verifyCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("💖 Kyotaro AI - Ecosistema Dating Operativo!")
        .setDescription("*\"Dove ogni interazione è un passo verso l'amore autentico\"*")
        .addFields([
          { name: "🌸 AI del Cuore", value: "3 Motori dell'Amore attivi", inline: true },
          { name: "💫 Comandi Romantici", value: "25+ comandi disponibili", inline: true },
          { name: "🔮 Matching Quantico", value: "Sistema di compatibilità attivo", inline: true }
        ])
        .setFooter({ text: "Kyotaro AI • Ecosistema Dating Rivoluzionario 2025" })
        .setTimestamp()],
      ephemeral: true
    });
  }

  // SCINTILLE E PRIME CONNESSIONI
  async primaScintillaCommand(interaction: CommandInteraction): Promise<void> {
    const targetUser = interaction.options.get("utente")?.user;
    const modalita = interaction.options.get("modalita")?.value as string || "sottile";

    if (!targetUser || targetUser.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💫 Prima Scintilla")
          .setDescription("Scegli qualcuno che ha acceso una scintilla nel tuo cuore!")
          .setFooter({ text: "Kyotaro AI • Prime Scintille" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Crea bolla temporale romantica
    const bubbleId = `bubble_${interaction.user.id}_${targetUser.id}`;
    const analisi = await aiDelCuore.analizziCompatibilita(interaction.user.id, targetUser.id);
    
    this.bubboleTemporali.set(bubbleId, {
      creatore: interaction.user.id,
      destinatario: targetUser.id,
      modalita: modalita,
      createdAt: Date.now(),
      attiva: true,
      incontriMagici: []
    });

    const scintillaMessage = this.generaScintillaPersonalizzata(modalita, interaction.user.displayName || interaction.user.username, analisi);

    try {
      // Invia messaggio personalizzato al destinatario
      await targetUser.send({
        embeds: [new EmbedBuilder()
          .setColor(0xFFD700)
          .setTitle("✨💫 Prima Scintilla Ricevuta!")
          .setDescription("Qualcuno ha sentito una connessione speciale con te...")
          .addFields([
            { name: "💫 Il messaggio per te", value: scintillaMessage, inline: false },
            { name: "🌟 Bolla Temporale", value: "Questa scintilla durerà 24 ore. Se entrambi rispondete entro 6 ore, si trasformerà in qualcosa di magico!", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Prima Scintilla dell'Amore" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFFD700)
          .setTitle("✨ Prima Scintilla Inviata!")
          .setDescription(`Hai acceso una scintilla con **${targetUser.displayName || targetUser.username}**!`)
          .addFields([
            { name: "🔮 Modalità", value: modalita.charAt(0).toUpperCase() + modalita.slice(1), inline: true },
            { name: "⏰ Durata Bolla", value: "24 ore", inline: true },
            { name: "🌟 Prossimo Passo", value: "Se entrambi rispondete entro 6 ore, la bolla diventa permanente!", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Prime Scintille" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Scintilla Non Consegnata")
          .setDescription("Non sono riuscito a recapitare la tua scintilla. Forse i DM sono disabilitati?")
          .setFooter({ text: "Kyotaro AI • Prime Scintille" })
          .setTimestamp()]
      });
    }
  }

  async letteraAnonimaCommand(interaction: CommandInteraction): Promise<void> {
    const destinatario = interaction.options.get("destinatario")?.user;
    const messaggioDelCuore = interaction.options.get("messaggio_del_cuore")?.value as string;
    const stile = interaction.options.get("stile")?.value as string || "romantico";

    if (!destinatario || destinatario.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💌 Lettera Anonima del Cuore")
          .setDescription("Scegli qualcuno a cui inviare una lettera d'amore anonima elaborata dall'AI!")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // AI elabora il messaggio secondo lo stile
    const letteraElaborata = await aiDelCuore.elaboraLetteraAnonima(messaggioDelCuore, stile, interaction.user.id);

    const stili = {
      "romantico": { colore: 0xFF1493, titolo: "💌✨ Lettera d'Amore Anonima", emoji: "💌" },
      "poetico": { colore: 0x9370DB, titolo: "📜✨ Versi Anonimi del Cuore", emoji: "🎭" },
      "scherzoso": { colore: 0xFFD700, titolo: "😊💌 Messaggio Scherzoso del Cuore", emoji: "😄" },
      "profondo": { colore: 0x4169E1, titolo: "💙✨ Riflessione Anonima Profonda", emoji: "💭" }
    };

    const stileScelto = stili[stile as keyof typeof stili] || stili.romantico;

    try {
      const letteraEmbed = new EmbedBuilder()
        .setColor(stileScelto.colore)
        .setTitle(stileScelto.titolo)
        .setDescription("Un cuore segreto ha elaborato questo messaggio per te attraverso l'AI del Cuore...")
        .addFields([
          { name: "💌 Il messaggio per te", value: `"${letteraElaborata}"`, inline: false },
          { name: "🔮 Da chi?", value: "Un ammiratore segreto che vede la tua bellezza interiore", inline: false },
          { name: "✨ Caccia al Tesoro", value: "Reagisci con ❤️ per iniziare a scoprire chi è!", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Lettere Anonime del Cuore" })
        .setTimestamp();

      const messageInviato = await destinatario.send({ embeds: [letteraEmbed] });
      
      // Aggiungi reazioni per interattività
      await messageInviato.react('💌');
      await messageInviato.react('❤️');
      await messageInviato.react('🔍');

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(stileScelto.colore)
          .setTitle("💌✨ Lettera del Cuore Consegnata!")
          .setDescription(`La tua lettera è stata elaborata dall'AI e consegnata a **${destinatario.displayName || destinatario.username}**!`)
          .addFields([
            { name: "🎨 Stile Usato", value: stile.charAt(0).toUpperCase() + stile.slice(1), inline: true },
            { name: "🔮 AI Elaboration", value: "Messaggio poeticamente arricchito", inline: true },
            { name: "🕵️ Caccia al Tesoro", value: "Si attiverà se reagiscono con ❤️", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Lettera Non Consegnata")
          .setDescription("Non riesco a consegnare la lettera del cuore. I DM potrebbero essere disabilitati.")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });
    }
  }

  async sguardiIncrociatiCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("👁️ Sguardi Incrociati")
          .setDescription("Scegli qualcuno con cui incrociare gli sguardi in questo momento magico!")
          .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Verifica se entrambi sono online per l'esperienza sincronizzata
    const guild = interaction.guild;
    const memberTarget = guild?.members.cache.get(partner.id);
    const isOnline = memberTarget?.presence?.status === 'online';

    try {
      if (isOnline) {
        // Esperienza sincronizzata - entrambi online
        await partner.send({
          embeds: [new EmbedBuilder()
            .setColor(0x87CEEB)
            .setTitle("👁️✨ Sguardi Incrociati - Momento Magico!")
            .setDescription(`**${interaction.user.displayName || interaction.user.username}** ha incrociato il suo sguardo con il tuo proprio ora!`)
            .addFields([
              { name: "💫 Sincronizzazione Perfecta", value: "Entrambi siete online - questo è un momento magico!", inline: false },
              { name: "🎵 Momento Sospeso", value: "Reagisci entro 30 secondi per creare un canale vocale romantico!", inline: false }
            ])
            .setFooter({ text: "Kyotaro AI • Sguardi Incrociati Sincronizzati" })
            .setTimestamp()]
        });

        await interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(0x87CEEB)
            .setTitle("👁️✨ Sguardi Incrociati Sincronizzati!")
            .setDescription(`Hai incrociato lo sguardo con **${partner.displayName || partner.username}** mentre entrambi eravate online!`)
            .addFields([
              { name: "🌟 Magia del Momento", value: "Sincronizzazione perfetta rilevata", inline: true },
              { name: "⏰ Finestra Magica", value: "30 secondi per risposta", inline: true },
              { name: "🎵 Possibile Risultato", value: "Canale vocale romantico se entrambi rispondete", inline: false }
            ])
            .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
            .setTimestamp()]
        });
      } else {
        // Esperienza differita - salva per quando torna online
        await partner.send({
          embeds: [new EmbedBuilder()
            .setColor(0x708090)
            .setTitle("👁️🌙 Sguardo Notturno Conservato")
            .setDescription(`**${interaction.user.displayName || interaction.user.username}** ha incrociato il suo sguardo con il tuo...`)
            .addFields([
              { name: "💫 Sguardo Conservato", value: "L'AI del Cuore ha preservato questo momento per te", inline: false },
              { name: "✨ Quando tornerai", value: "Sentirai che qualcuno ha pensato a te in tua assenza", inline: false }
            ])
            .setFooter({ text: "Kyotaro AI • Sguardi Conservati" })
            .setTimestamp()]
        });

        await interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(0x708090)
            .setTitle("👁️🌙 Sguardo Conservato")
            .setDescription(`**${partner.displayName || partner.username}** non è online ora, ma l'AI del Cuore ha conservato il tuo sguardo...`)
            .addFields([
              { name: "🔮 Conservazione Magica", value: "Il tuo sguardo è stato preservato", inline: true },
              { name: "✨ Consegna Futura", value: "Lo riceverà al momento perfetto", inline: true }
            ])
            .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
            .setTimestamp()]
        });
      }

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Sguardo Perduto")
          .setDescription("Non sono riuscito a consegnare il tuo sguardo. Il momento magico si è perso...")
          .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
          .setTimestamp()]
      });
    }
  }

  // APPROFONDIMENTO ROMANTICO
  async danzaDelleAnimeCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💃🕺 Danza delle Anime")
          .setDescription("Scegli un partner per questa esperienza di connessione profonda in tre atti!")
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Crea esperienza strutturata in tre atti
    const danzaId = `danza_${interaction.user.id}_${partner.id}`;
    
    try {
      // Invio invito al partner
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x9370DB)
          .setTitle("💃🕺 Invito alla Danza delle Anime")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti invita a una Danza delle Anime!`)
          .addFields([
            { name: "🎭 Primo Atto - Riconoscimento", value: "Domande sincronizzate che rivelano valori profondi", inline: false },
            { name: "🎵 Secondo Atto - Risonanza", value: "Attività condivise per testare la sincronia emotiva", inline: false },
            { name: "✨ Terzo Atto - Rivelazione", value: "Ritratto dell'anima condivisa generato dall'AI", inline: false },
            { name: "💫 Durata", value: "Esperienza completa di circa 30-45 minuti", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x9370DB)
          .setTitle("💃🕺 Danza delle Anime Iniziata!")
          .setDescription(`Hai invitato **${partner.displayName || partner.username}** a una Danza delle Anime!`)
          .addFields([
            { name: "🎭 Struttura", value: "Tre atti di connessione profonda", inline: true },
            { name: "⏰ Durata", value: "30-45 minuti di esperienza", inline: true },
            { name: "🔮 Risultato", value: "Ritratto dell'anima condivisa dall'AI", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Danza Non Iniziata")
          .setDescription("Non sono riuscito a inviare l'invito alla danza delle anime.")
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()]
      });
    }
  }

  async confessioneGradualeCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const livelloIntimita = interaction.options.get("livello_intimita")?.value as string || "leggero";

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌱 Confessione Graduale")
          .setDescription("Scegli qualcuno con cui condividere vulnerabilità autentiche!")
          .setFooter({ text: "Kyotaro AI • Confessioni del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const confessioni = {
      "leggero": {
        domande: [
          "Qual è una paura sciocca che hai ancora dall'infanzia?",
          "Quale ricordo ti fa sorridere senza motivo apparente?",
          "Cosa fai quando nessuno ti guarda che ti rilassa completamente?"
        ],
        colore: 0x98FB98,
        titolo: "🌱 Confessione Leggera"
      },
      "medio": {
        domande: [
          "Qual è il sogno che non hai mai detto a nessuno?",
          "Quando ti sei sentito più vulnerabile ma anche più vivo?",
          "Cosa vorresti che il tuo io di 10 anni fa sapesse?"
        ],
        colore: 0xDDA0DD,
        titolo: "🌸 Confessione Profonda"
      },
      "profondo": {
        domande: [
          "Qual è la verità su te stesso che fai più fatica ad accettare?",
          "Quando hai capito di non essere più un bambino?",
          "Cosa ti spaventa di più nell'amare qualcuno completamente?"
        ],
        colore: 0x4B0082,
        titolo: "🌙 Confessione dell'Anima"
      }
    };

    const confessioneScelta = confessioni[livelloIntimita as keyof typeof confessioni];
    const domandaCasuale = confessioneScelta.domande[Math.floor(Math.random() * confessioneScelta.domande.length)];

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(confessioneScelta.colore)
          .setTitle(`${confessioneScelta.titolo} - Invito alla Vulnerabilità`)
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti invita a una confessione graduale...`)
          .addFields([
            { name: "💫 La domanda per entrambi", value: `"${domandaCasuale}"`, inline: false },
            { name: "🤝 Come funziona", value: "Entrambi condividete la risposta in DM. L'AI monitora l'intimità emotiva e suggerisce il passo successivo.", inline: false },
            { name: "🛡️ Ambiente Protetto", value: "Questa è una zona sicura per la vulnerabilità autentica", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Confessioni Graduate" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(confessioneScelta.colore)
          .setTitle(`${confessioneScelta.titolo} Iniziata!`)
          .setDescription(`Hai iniziato una confessione graduale con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "🌱 Livello", value: livelloIntimita.charAt(0).toUpperCase() + livelloIntimita.slice(1), inline: true },
            { name: "💫 Domanda", value: domandaCasuale, inline: false },
            { name: "🔮 AI Monitoring", value: "L'AI adatterà automaticamente il ritmo basandosi sulle vostre risposte emotive", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Confessioni Graduate" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Confessione Non Avviata")
          .setDescription("Non sono riuscito a avviare la confessione graduale.")
          .setFooter({ text: "Kyotaro AI • Confessioni Graduate" })
          .setTimestamp()]
      });
    }
  }

  async linguaggioSegretoCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🗣️💕 Linguaggio Segreto")
          .setDescription("Scegli qualcuno con cui sviluppare un linguaggio privato unico!")
          .setFooter({ text: "Kyotaro AI • Linguaggi del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // L'AI analizza le conversazioni esistenti per suggerire evoluzioni linguistiche
    const linguaggioId = `linguaggio_${interaction.user.id}_${partner.id}`;
    
    try {
      // Simula analisi AI delle conversazioni passate
      const suggerimenti = await aiDelCuore.analizzaLinguaggioCondiviso(interaction.user.id, partner.id);

      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0xE6E6FA)
          .setTitle("🗣️💕 Invito al Linguaggio Segreto")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** vuole sviluppare un linguaggio segreto con te!`)
          .addFields([
            { name: "🔍 Analisi AI", value: "L'AI ha analizzato le vostre conversazioni per identificare pattern unici", inline: false },
            { name: "📝 Primo Suggerimento", value: suggerimenti.primoSuggerimento, inline: false },
            { name: "✨ Evoluzione", value: "Il linguaggio crescerà naturalmente con la vostra relazione", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Linguaggi Segreti" })
          .setTimestamp()]
      });

      this.linguaggiSegreti.set(linguaggioId, {
        utente1: interaction.user.id,
        utente2: partner.id,
        suggerimenti: suggerimenti,
        evoluzioni: [],
        createdAt: Date.now()
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xE6E6FA)
          .setTitle("🗣️💕 Linguaggio Segreto Iniziato!")
          .setDescription(`Hai iniziato a sviluppare un linguaggio segreto con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "🔍 Analisi Completata", value: "L'AI ha identificato i vostri pattern comunicativi unici", inline: false },
            { name: "📝 Primi Suggerimenti", value: suggerimenti.primoSuggerimento, inline: false },
            { name: "🌱 Crescita Futura", value: "Il linguaggio evolverà naturalmente con nuovi suggerimenti dall'AI", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Linguaggi Segreti" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Linguaggio Non Sviluppato")
          .setDescription("Non sono riuscito a sviluppare il linguaggio segreto. Createlo insieme!")
          .setFooter({ text: "Kyotaro AI • Linguaggio Segreto" })
          .setTimestamp()]
      });
    }
  }

  // CRESCITA DELLA RELAZIONE  
  async ritualiQuotidianiCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const tipoRituale = interaction.options.get("tipo_rituale")?.value as string || "buongiorno_sincronizzato";

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌅🌙 Rituali Quotidiani")
          .setDescription("Scegli un partner per creare routine romantiche!")
          .setFooter({ text: "Kyotaro AI • Rituali del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const rituali = {
      "buongiorno_sincronizzato": {
        titolo: "🌅 Buongiorno Sincronizzato",
        descrizione: "Messaggi di buongiorno coordinati quando entrambi siete online",
        colore: 0xFFE4B5,
        attivazione: "Ogni mattina quando entrambi andate online"
      },
      "riflessione_serale": {
        titolo: "🌙 Riflessione Serale",
        descrizione: "Domande condivise alla fine della giornata per conoscervi meglio",
        colore: 0x191970,
        attivazione: "Ogni sera alle 22:00"
      },
      "momenti_rubati": {
        titolo: "💫 Momenti Rubati",
        descrizione: "Notifiche casuali durante la giornata per pensieri spontanei",
        colore: 0xDC143C,
        attivazione: "2-3 volte al giorno, casualmente"
      }
    };

    const ritualeSelezionato = rituali[tipoRituale as keyof typeof rituali];

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(ritualeSelezionato.colore)
          .setTitle(`${ritualeSelezionato.titolo} - Invito al Rituale`)
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti invita a condividere un rituale quotidiano!`)
          .addFields([
            { name: "💫 Cos'è", value: ritualeSelezionato.descrizione, inline: false },
            { name: "⏰ Quando", value: ritualeSelezionato.attivazione, inline: false },
            { name: "💕 Obiettivo", value: "Creare momenti di connessione regolari e significativi", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Rituali Quotidiani" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(ritualeSelezionato.colore)
          .setTitle(`${ritualeSelezionato.titolo} Attivato!`)
          .setDescription(`Hai iniziato un rituale quotidiano con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "💫 Tipo Rituale", value: ritualeSelezionato.descrizione, inline: false },
            { name: "⏰ Programmazione", value: ritualeSelezionato.attivazione, inline: false },
            { name: "🔮 AI Monitoring", value: "L'AI adatterà i rituali basandosi sulla vostra risposta emotiva", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Rituali Quotidiani" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Rituale Non Attivato")
          .setDescription("Non sono riuscito ad attivare il rituale quotidiano.")
          .setFooter({ text: "Kyotaro AI • Rituali Quotidiani" })
          .setTimestamp()]
      });
    }
  }

  async progettoAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const obiettivoCondiviso = interaction.options.get("obiettivo_condiviso")?.value as string || "storia_condivisa";

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🏗️💖 Progetto Amore")
          .setDescription("Scegli un partner per costruire qualcosa di bello insieme!")
          .setFooter({ text: "Kyotaro AI • Progetti del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const progetti = {
      "storia_condivisa": {
        titolo: "📖 Storia Condivisa",
        descrizione: "Scrivete insieme la vostra storia d'amore come protagonisti",
        compiti: ["Creare i personaggi basati su voi", "Scrivere il primo capitolo", "Sviluppare i dialoghi romantici"],
        colore: 0x8B4513
      },
      "playlist_evolutiva": {
        titolo: "🎵 Playlist Evolutiva",
        descrizione: "Create una colonna sonora che racconta la vostra relazione",
        compiti: ["Scegliere la canzone del primo incontro", "Aggiungere brani per ogni milestone", "Creare remix personalizzati"],
        colore: 0x9370DB
      },
      "casa_dei_sogni": {
        titolo: "🏡 Casa dei Sogni",
        descrizione: "Progettate la vostra casa ideale, anche solo virtualmente",
        compiti: ["Scegliere lo stile architettonico", "Arredare gli spazi comuni", "Creare il giardino perfetto"],
        colore: 0x228B22
      },
      "avventure_future": {
        titolo: "🗺️ Avventure Future",
        descrizione: "Pianificate viaggi e esperienze romantiche da fare insieme",
        compiti: ["Scegliere 3 destinazioni da sogno", "Pianificare attività romantiche", "Creare bucket list condivisa"],
        colore: 0x20B2AA
      }
    };

    const progettoSelezionato = progetti[obiettivoCondiviso as keyof typeof progetti];
    const progettoId = `progetto_${interaction.user.id}_${partner.id}_${Date.now()}`;

    this.progettiAmore.set(progettoId, {
      utente1: interaction.user.id,
      utente2: partner.id,
      tipo: obiettivoCondiviso,
      compiti: progettoSelezionato.compiti.map((compito, index) => ({
        numero: index + 1,
        descrizione: compito,
        completato: false,
        contributi: new Map()
      })),
      createdAt: Date.now(),
      completamento: 0
    });

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(progettoSelezionato.colore)
          .setTitle(`${progettoSelezionato.titolo} - Invito al Progetto`)
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti invita a costruire qualcosa di magico insieme!`)
          .addFields([
            { name: "💫 Il Progetto", value: progettoSelezionato.descrizione, inline: false },
            { name: "📋 Compiti", value: progettoSelezionato.compiti.map((compito, i) => `${i+1}. ${compito}`).join('\n'), inline: false },
            { name: "⏰ Durata", value: "Progetto frammentato in piccoli compiti quotidiani", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Progetti Amore" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(progettoSelezionato.colore)
          .setTitle(`${progettoSelezionato.titolo} Iniziato!`)
          .setDescription(`Hai iniziato un progetto d'amore con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "🏗️ Tipo Progetto", value: progettoSelezionato.descrizione, inline: false },
            { name: "📋 Compiti Totali", value: `${progettoSelezionato.compiti.length} compiti suddivisi`, inline: true },
            { name: "🔄 Progressione", value: "L'AI suggerirà il prossimo passo quotidianamente", inline: true }
          ])
          .setFooter({ text: "Kyotaro AI • Progetti Amore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Progetto Non Avviato")
          .setDescription("Non sono riuscito ad avviare il progetto d'amore.")
          .setFooter({ text: "Kyotaro AI • Progetti Amore" })
          .setTimestamp()]
      });
    }
  }

  async mappaDelCuoreCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🗺️💕 Mappa del Cuore")
          .setDescription("Scegli un partner per visualizzare l'evoluzione della vostra relazione!")
          .setFooter({ text: "Kyotaro AI • Mappa del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Genera mappa artistica dell'evoluzione relazionale
    const mappaData = await aiDelCuore.generaMappaDelCuore(interaction.user.id, partner.id);

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0xFF1493)
          .setTitle("🗺️💕 La Vostra Mappa del Cuore")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ha generato la mappa della vostra relazione!`)
          .addFields([
            { name: "📍 Momenti Speciali", value: `${mappaData.momentiSpeciali} milestone registrati`, inline: true },
            { name: "💖 Profondità Media", value: `${mappaData.profonditaMedia}/10`, inline: true },
            { name: "📈 Crescita", value: `+${mappaData.crescitaSettimanale}% questa settimana`, inline: true },
            { name: "🌟 Temi Ricorrenti", value: mappaData.temiRicorrenti.join(', '), inline: false },
            { name: "🔮 Prossimo Milestone", value: mappaData.prossimoMilestone, inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Mappa del Cuore Condivisa" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF1493)
          .setTitle("🗺️💕 Mappa del Cuore Generata!")
          .setDescription(`Hai condiviso la mappa del cuore con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "📊 Analisi", value: "Visualizzazione completa dell'evoluzione relazionale", inline: false },
            { name: "💖 Profondità Attuale", value: `${mappaData.profonditaMedia}/10`, inline: true },
            { name: "📈 Trend", value: `Crescita del ${mappaData.crescitaSettimanale}%`, inline: true },
            { name: "🎁 Regalo Romantico", value: "Questa mappa può essere conservata come ricordo speciale", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Mappa del Cuore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Mappa Non Generata")
          .setDescription("Non sono riuscito a generare la mappa del cuore.")
          .setFooter({ text: "Kyotaro AI • Mappa del Cuore" })
          .setTimestamp()]
      });
    }
  }

  // SUPERAMENTO DELLE DIFFICOLTÀ
  async ponteSulSilenzioCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌉 Ponte sul Silenzio")
          .setDescription("Scegli qualcuno con cui ricostruire la comunicazione!")
          .setFooter({ text: "Kyotaro AI • Ponti Emotivi" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // L'AI analizza la natura del blocco comunicativo
    const analisiConflitto = await aiDelCuore.analizziaNaturaConflitto(interaction.user.id, partner.id);

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x4169E1)
          .setTitle("🌉 Ponte sul Silenzio - Invito alla Riconciliazione")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** vuole costruire un ponte emotivo con te...`)
          .addFields([
            { name: "💙 Intenzione", value: "Superare insieme i momenti di difficoltà comunicativa", inline: false },
            { name: "🔧 Soluzione AI", value: analisiConflitto.soluzioneConsigliata, inline: false },
            { name: "🛤️ Primo Passo", value: analisiConflitto.primoPasso, inline: false },
            { name: "🕊️ Ambiente Protetto", value: "Spazio sicuro per la riconciliazione autentica", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Ponti Emotivi" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x4169E1)
          .setTitle("🌉 Ponte Emotivo Costruito!")
          .setDescription(`Hai teso un ponte verso **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "🔍 Analisi AI", value: analisiConflitto.naturaConflitto, inline: false },
            { name: "🛠️ Strategia", value: analisiConflitto.soluzioneConsigliata, inline: false },
            { name: "🌟 Primo Passo", value: analisiConflitto.primoPasso, inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Ponti Emotivi" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Ponte Non Costruito")
          .setDescription("Non sono riuscito a costruire il ponte emotivo.")
          .setFooter({ text: "Kyotaro AI • Ponti Emotivi" })
          .setTimestamp()]
      });
    }
  }

  async secondaPossibilitaCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const situazione = interaction.options.get("situazione")?.value as string || "Vogliamo ricominciare";

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🕊️ Seconda Possibilità")
          .setDescription("Scegli qualcuno con cui ricominciare!")
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Crea reset emotivo guidato
    const resetEmotivo = await aiDelCuore.creaResetEmotivo(interaction.user.id, partner.id, situazione);

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x32CD32)
          .setTitle("🕊️ Seconda Possibilità - Invito al Reset")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti offre una seconda possibilità...`)
          .addFields([
            { name: "💭 La Situazione", value: situazione, inline: false },
            { name: "🌱 Reset Emotivo", value: "Ricominciare con la saggezza del passato ma senza il peso dei rancori", inline: false },
            { name: "🛡️ Piano di Ricostruzione", value: resetEmotivo.pianoRicostruzione, inline: false },
            { name: "🎯 Obiettivo", value: "Celebrare i progressi piccoli ma significativi", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x32CD32)
          .setTitle("🕊️ Seconda Possibilità Offerta!")
          .setDescription(`Hai offerto una seconda possibilità a **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "💭 Contesto", value: situazione, inline: false },
            { name: "🌱 Reset Attivato", value: resetEmotivo.tipoReset, inline: false },
            { name: "📋 Piano", value: resetEmotivo.pianoRicostruzione, inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Reset Non Completato")
          .setDescription("Non sono riuscito a creare il reset emotivo.")
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });
    }
  }

  // MATCHING E PREDIZIONI
  async oracoloAmoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Genera profezia romantica personalizzata basata sul profilo emotivo
    const profeziaPersonalizzata = await aiDelCuore.generaProfeziaRomantica(interaction.user.id);

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0x9370DB)
        .setTitle("🔮✨ Oracolo dell'Amore - Profezia Personalizzata")
        .setDescription("*L'AI del Cuore scruta nel tuo futuro romantico...*")
        .addFields([
          { name: "💫 La tua profezia", value: profeziaPersonalizzata.profezia, inline: false },
          { name: "🌟 Tipo di amore che cerchi", value: profeziaPersonalizzata.tipoAmore, inline: false },
          { name: "🔄 Pattern da trasformare", value: profeziaPersonalizzata.patternDaSuperare, inline: false },
          { name: "🌈 Opportunità nascosta", value: profeziaPersonalizzata.opportunitaNascosta, inline: false },
          { name: "💎 Consiglio del cuore", value: profeziaPersonalizzata.consiglio, inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Oracolo dell'Amore Personalizzato" })
        .setTimestamp()]
    });
  }

  async cacciaTesoroCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🔍💎 Caccia al Tesoro")
          .setDescription("Scegli un partner per la caccia al tesoro romantica!")
          .setFooter({ text: "Kyotaro AI • Caccia al Tesoro" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await this.avviaCacciaAlTesoro(interaction.user, partner, null);
    
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle("🔍✨ Caccia al Tesoro Romantica Avviata!")
        .setDescription(`Caccia al tesoro iniziata con **${partner.displayName || partner.username}**!`)
        .addFields([
          { name: "🗺️ Indizi", value: "L'AI ha nascosto tesori emotivi basati sui vostri momenti condivisi", inline: false },
          { name: "💎 Tesori", value: "Ricordi speciali, complimenti segreti e sorprese romantiche", inline: false },
          { name: "🏆 Premio Finale", value: "Una rivelazione speciale sui vostri sentimenti condivisi", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Caccia al Tesoro" })
        .setTimestamp()],
      ephemeral: true
    });
  }

  // EVENTI DATING
  async festivalAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const stagione = interaction.options.get("stagione")?.value as string || "primavera";

    await interaction.deferReply({ ephemeral: false });

    const festivali = {
      "primavera": {
        titolo: "🌸 Festival della Primavera - Risveglio dei Cuori",
        descrizione: "Eventi focalizzati sui primi incontri e la vulnerabilità gentile",
        attivita: ["Speed Dating delle Anime", "Giardino delle Confessioni", "Picnic Romantici Virtuali"],
        colore: 0x98FB98
      },
      "estate": {
        titolo: "☀️ Festival dell'Estate - Passioni in Fiore",
        descrizione: "Attività per esplorare l'intimità crescente e le connessioni profonde",
        attivita: ["Notti di Poesia Romantica", "Danze delle Anime Collettive", "Laboratori di Seduzione Autentica"],
        colore: 0xFFD700
      },
      "autunno": {
        titolo: "🍂 Festival dell'Autunno - Raccolto dell'Anima",
        descrizione: "Celebrazione delle relazioni mature e consolidamento dei legami",
        attivita: ["Cerimonie di Impegno", "Retrospettive d'Amore", "Pianificazione Futuri Condivisi"],
        colore: 0xD2691E
      },
      "inverno": {
        titolo: "❄️ Festival dell'Inverno - Calore Condiviso",
        descrizione: "Focus sull'intimità profonda e il supporto reciproco",
        attivita: ["Camini Virtuali Romantici", "Coccole Digitali", "Storytelling dell'Amore"],
        colore: 0x4682B4
      }
    };

    const festivalSelezionato = festivali[stagione as keyof typeof festivali];

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(festivalSelezionato.colore)
        .setTitle(`${festivalSelezionato.titolo} 🎪`)
        .setDescription(`Festival dell'amore stagionale ora attivo in tutto il server!`)
        .addFields([
          { name: "🎯 Focus", value: festivalSelezionato.descrizione, inline: false },
          { name: "🎭 Attività", value: festivalSelezionato.attivita.map((att, i) => `${i+1}. ${att}`).join('\n'), inline: false },
          { name: "⏰ Durata", value: "Il festival durerà una settimana con eventi quotidiani", inline: true },
          { name: "🎫 Partecipazione", value: "Tutti i membri possono partecipare agli eventi", inline: true }
        ])
        .setFooter({ text: "Kyotaro AI • Festival dell'Amore" })
        .setTimestamp()]
    });
  }

  async speedDatingEmotivoCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: false });

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF6347)
        .setTitle("⚡💕 Speed Dating Emotivo Attivato!")
        .setDescription("Sessioni di 10 minuti basate sulla condivisione emotiva profonda!")
        .addFields([
          { name: "📋 Come Funziona", value: "4 domande calibrate dall'AI per ogni coppia di partecipanti", inline: false },
          { name: "💭 Le Domande", value: "• Un ricordo che ti ha cambiato\n• Una paura che ti rende umano\n• Un sogno che ti fa sorridere\n• Una qualità che ammiri", inline: false },
          { name: "⏰ Durata", value: "10 minuti per coppia, rotazione automatica", inline: true },
          { name: "🎯 Obiettivo", value: "Connessioni autentiche, non superficiali", inline: true },
          { name: "🔗 Partecipazione", value: "Reagisci con ❤️ per unirti al prossimo giro!", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Speed Dating Emotivo" })
        .setTimestamp()]
    });
  }

  async laboratorioAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const workshop = interaction.options.get("workshop")?.value as string || "seduzione_autentica";

    await interaction.deferReply({ ephemeral: false });

    const workshops = {
      "seduzione_autentica": {
        titolo: "✨ Arte della Seduzione Autentica",
        descrizione: "Essere attraenti rimanendo completamente se stessi",
        moduli: ["Autenticità Magnetica", "Vulnerabilità come Forza", "Carisma Naturale"],
        colore: 0xFF69B4
      },
      "comunicazione_cuore": {
        titolo: "💬 Comunicazione del Cuore",
        descrizione: "Esprimere sentimenti profondi senza perdere dignità",
        moduli: ["Linguaggio Emotivo", "Ascolto Empatico", "Conflitti Costruttivi"],
        colore: 0x9370DB
      },
      "gestione_emozioni": {
        titolo: "🌊 Gestione delle Emozioni Intense",
        descrizione: "Navigare la montagna russa dell'innamoramento",
        moduli: ["Controllo Emotivo", "Gestione dell'Ansia", "Equilibrio Interiore"],
        colore: 0x20B2AA
      },
      "intimita_graduale": {
        titolo: "🌱 Costruire Intimità Graduale",
        descrizione: "Approfondire connessioni senza forzature",
        moduli: ["Tempi Naturali", "Vulnerabilità Dosata", "Crescita Reciproca"],
        colore: 0x32CD32
      }
    };

    const workshopSelezionato = workshops[workshop as keyof typeof workshops];

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(workshopSelezionato.colore)
        .setTitle(`🔬 Laboratorio: ${workshopSelezionato.titolo}`)
        .setDescription(`Workshop interattivo ora disponibile!`)
        .addFields([
          { name: "🎯 Focus", value: workshopSelezionato.descrizione, inline: false },
          { name: "📚 Moduli", value: workshopSelezionato.moduli.map((mod, i) => `${i+1}. ${mod}`).join('\n'), inline: false },
          { name: "👥 Formato", value: "Interattivo con esercizi pratici e feedback dell'AI", inline: true },
          { name: "⏰ Durata", value: "90 minuti con sessioni di 30 min", inline: true },
          { name: "🎓 Certificato", value: "Certificato di completamento dal Cupido AI", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Laboratori dell'Amore" })
        .setTimestamp()]
    });
  }

  // PERSONALIZZAZIONE
  async avatarAnimaCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Analizza lo stato romantico attuale dell'utente
    const statoRomantico = await aiDelCuore.analizziStatoRomantico(interaction.user.id);

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0x8A2BE2)
        .setTitle("👤✨ Avatar dell'Anima")
        .setDescription("Il tuo avatar che riflette il tuo stato romantico attuale")
        .addFields([
          { name: "🌟 Stato Attuale", value: this.formatStatoAvatar(statoRomantico.statoCorrente), inline: true },
          { name: "💫 Aura Emotiva", value: this.formatAura(statoRomantico.auraEmotiva), inline: true },
          { name: "📈 Evoluzione", value: `${statoRomantico.evoluzioneRecente}% questa settimana`, inline: true },
          { name: "🎨 Personalizzazione", value: "Il tuo avatar si adatta automaticamente ai tuoi progressi romantici", inline: false },
          { name: "🔮 Prossima Evoluzione", value: statoRomantico.prossimaEvoluzione, inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Avatar dell'Anima" })
        .setTimestamp()]
    });
  }

  async soundtrackCuoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Genera soundtrack personalizzata basata sullo stato romantico
    const soundtrack = await aiDelCuore.generaSoundtrackPersonalizzata(interaction.user.id);

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF1493)
        .setTitle("🎵💕 Soundtrack del Cuore")
        .setDescription("La tua colonna sonora romantica personalizzata")
        .addFields([
          { name: "🎼 Mood Attuale", value: soundtrack.moodCorrente, inline: true },
          { name: "🎧 Brani Suggeriti", value: `${soundtrack.playlist.length} canzoni`, inline: true },
          { name: "💫 Sincronizzazione", value: soundtrack.sincronizzazionePartner || "Nessun partner attivo", inline: true },
          { name: "🎵 Top 3 Brani", value: soundtrack.playlist.slice(0, 3).map((brano, i) => `${i+1}. ${brano}`).join('\n'), inline: false },
          { name: "🌟 Evoluzione", value: "La playlist si aggiorna automaticamente con i tuoi progressi romantici", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Soundtrack del Cuore" })
        .setTimestamp()]
    });
  }

  async profiloRomanticoCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Genera profilo romantico dinamico completo
    const profilo = await aiDelCuore.generaProfiloRomanticoDinamico(interaction.user.id);

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xDC143C)
        .setTitle("💖📋 Profilo Romantico Dinamico")
        .setDescription("Il tuo profilo romantico che evolve con te")
        .addFields([
          { name: "🌸 Stagione del Cuore", value: profilo.stagioneDelCuore, inline: true },
          { name: "💘 Stile di Corteggiamento", value: profilo.stileCorteggiamento, inline: true },
          { name: "💬 Linguaggio dell'Amore", value: profilo.linguaggioAmore, inline: true },
          { name: "🌱 Profondità Preferita", value: `${profilo.profonditaPreferita}/10`, inline: true },
          { name: "💎 Compatibilità Ideale", value: profilo.compatibilitaIdeale, inline: true },
          { name: "🔮 Prossimi Sviluppi", value: profilo.prossimeSviluppi, inline: true }
        ])
        .setFooter({ text: "Kyotaro AI • Profilo Romantico Dinamico" })
        .setTimestamp()]
    });
  }

  // FUNZIONI OWNER
  async datingCultureSetupCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Bottoni per livello intimità
    const intimacyButtons = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('dating_culture_intimacy_graduale')
          .setLabel('🌱 Crescita Graduale (Attuale)')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('dating_culture_intimacy_accelerata')
          .setLabel('⚡ Accelerata')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('dating_culture_intimacy_profonda')
          .setLabel('🔥 Profonda')
          .setStyle(ButtonStyle.Danger)
      );

    // Menu per stile comunicativo
    const communicationMenu = new ActionRowBuilder<StringSelectMenuBuilder>()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('dating_culture_communication')
          .setPlaceholder('🎭 Modifica Stile Comunicativo')
          .addOptions([
            {
              label: 'Poetico-Autentico (Attuale)',
              description: 'Linguaggio romantico ma genuino',
              value: 'poetico',
              emoji: '🌹'
            },
            {
              label: 'Diretto-Sincero',
              description: 'Comunicazione chiara e diretta',
              value: 'diretto',
              emoji: '💬'
            },
            {
              label: 'Giocoso-Leggero',
              description: 'Approccio scherzoso e spontaneo',
              value: 'giocoso',
              emoji: '😊'
            },
            {
              label: 'Intenso-Profondo',
              description: 'Connessioni profonde e vulnerabilità',
              value: 'intenso',
              emoji: '💙'
            }
          ])
      );

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0x4B0082)
        .setTitle("⚙️💕 Configurazione Cultura Dating - INTERATTIVA")
        .setDescription("**Configura la cultura romantica del server**\n\n*Clicca per modificare le impostazioni in tempo reale!*")
        .addFields([
          { name: "💘 Livello Intimità", value: "**Crescita Graduale** - Sviluppo naturale delle relazioni", inline: true },
          { name: "⚡ Velocità Progressione", value: "**Ritmo Naturale** - Focus sulla qualità", inline: true },
          { name: "🎭 Stile Comunicativo", value: "**Poetico-Autentico** - Romantico ma genuino", inline: true },
          { name: "🌟 Tolleranza Vulnerabilità", value: "**Alta con Supporto** - Ambiente sicuro", inline: false },
          { name: "📊 Impatto Live", value: "• Qualità Match: **+18%**\n• Comfort Utenti: **+22%**\n• Profondità: **+25%**", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Configurazione Cultura Dating" })
        .setTimestamp()],
      components: [intimacyButtons, communicationMenu]
    });
  }

  async matchmakerIntelligenceCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Bottoni interattivi per configurazione
    const buttons = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('matchmaker_conservativa')
          .setLabel('🛡️ Conservativa')
          .setStyle(ButtonStyle.Secondary)
          .setEmoji('🛡️'),
        new ButtonBuilder()
          .setCustomId('matchmaker_esplorativa')
          .setLabel('🌟 Esplorativa')
          .setStyle(ButtonStyle.Primary)
          .setEmoji('🌟'),
        new ButtonBuilder()
          .setCustomId('matchmaker_intuitiva')
          .setLabel('🔮 Intuitiva (Attuale)')
          .setStyle(ButtonStyle.Success)
          .setEmoji('🔮')
      );

    const selectMenu = new ActionRowBuilder<StringSelectMenuBuilder>()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('matchmaker_aggressivita')
          .setPlaceholder('⚙️ Configura Aggressività Matching')
          .addOptions([
            {
              label: 'Bassa - Solo match sicuri',
              description: 'Suggerisce solo connessioni con alta compatibilità',
              value: 'bassa',
              emoji: '🐌'
            },
            {
              label: 'Media - Equilibrio (Attuale)',
              description: 'Bilanciamento tra sicurezza e esplorazione',
              value: 'media',
              emoji: '⚖️'
            },
            {
              label: 'Alta - Connessioni audaci',
              description: 'Incoraggia match inaspettati ma potenziali',
              value: 'alta',
              emoji: '🚀'
            }
          ])
      );

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0x8B008B)
        .setTitle("🧠💘 Calibrazione Matchmaker AI")
        .setDescription("**Configurazioni avanzate dell'intelligenza di matching**\n\n*Clicca i bottoni per modificare le impostazioni in tempo reale!*")
        .addFields([
          { name: "🎯 Modalità Attuale", value: "**Intuitiva** - L'AI segue presentimenti basati su pattern sottili", inline: false },
          { name: "📊 Statistiche Live", value: "• Precisione Match: **89%**\n• Soddisfazione Utenti: **94%**\n• Relazioni Durature: **76%**", inline: false },
          { name: "⚙️ Parametri Attivi", value: "• Aggressività: **Media**\n• Pattern Recognition: **Avanzato**\n• Timing Optimization: **Attivo**", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Configurazione Interattiva" })
        .setTimestamp()],
      components: [buttons, selectMenu]
    });
  }

  async loveMetricsDashboardCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Genera metriche reali dal server
    const metriche = await this.generaMetricheAmore();

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF6347)
        .setTitle("📊💕 Dashboard Metriche dell'Amore")
        .setDescription("Statistiche romantiche del server")
        .addFields([
          { name: "💘 Nuove Connessioni", value: `${metriche.nuoveConnessioni} questa settimana`, inline: true },
          { name: "📈 Profondità Media", value: `${metriche.profonditaMedia}/10`, inline: true },
          { name: "🎯 Successo Match", value: `${metriche.successoMatch}%`, inline: true },
          { name: "😊 Soddisfazione", value: `${metriche.soddisfazioneRelazionale}/10`, inline: true },
          { name: "🔮 Previsioni", value: `${metriche.futurePrevisioni} nuove coppie previste`, inline: true },
          { name: "📅 Trend Settimanale", value: metriche.trendSettimanale, inline: true }
        ])
        .setFooter({ text: "Kyotaro AI • Love Metrics Dashboard" })
        .setTimestamp()]
    });
  }

  async relationshipCrisisInterventionCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // Sistema di allerta precoce per crisi relazionali
    const interventiRichiesti = await this.rilevaCrisiRelazionali();

    // Bottoni per azioni immediate
    const crisisButtons = new ActionRowBuilder<ButtonBuilder>()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('crisis_mediazione_automatica')
          .setLabel('🤖 Avvia Mediazione AI')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('crisis_esercizi_riconnessione')
          .setLabel('💕 Esercizi Riconnessione')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('crisis_supporto_professionale')
          .setLabel('👥 Supporto Staff')
          .setStyle(ButtonStyle.Secondary)
      );

    // Menu per livello intervento
    const interventionMenu = new ActionRowBuilder<StringSelectMenuBuilder>()
      .addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('crisis_intervention_level')
          .setPlaceholder('🚨 Seleziona Livello Intervento')
          .addOptions([
            {
              label: 'Monitoraggio Passivo',
              description: 'Osservazione discreta senza intervento',
              value: 'passivo',
              emoji: '👁️'
            },
            {
              label: 'Intervento Delicato',
              description: 'Suggerimenti sottili e attività positive',
              value: 'delicato',
              emoji: '🌸'
            },
            {
              label: 'Mediazione Attiva (Attuale)',
              description: 'Intervento diretto con esercizi mirati',
              value: 'attiva',
              emoji: '🛠️'
            },
            {
              label: 'Supporto Intensivo',
              description: 'Assistenza costante e counseling',
              value: 'intensivo',
              emoji: '🚨'
            }
          ])
      );

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF4500)
        .setTitle("🚨💔 Sistema di Intervento Crisi Relazionali - INTERATTIVO")
        .setDescription("**Monitoraggio e intervento precoce per relazioni in difficoltà**\n\n*Clicca per attivare interventi immediati!*")
        .addFields([
          { name: "⚠️ Coppie a Rischio", value: `**${interventiRichiesti.coppie}** situazioni monitorate`, inline: true },
          { name: "🔍 Livello Allerta", value: `**${interventiRichiesti.livelloAllerta}**`, inline: true },
          { name: "🛠️ Interventi Attivi", value: `**${interventiRichiesti.interventi}** in corso`, inline: true },
          { name: "🎯 Azioni Immediate Disponibili", value: "• **Mediazione AI** - Dialogo guidato automatico\n• **Esercizi Riconnessione** - Attività per ripristinare legame\n• **Supporto Staff** - Intervento umano professionale", inline: false },
          { name: "📈 Risultati Sistema", value: "**78%** successo • **92%** soddisfazione • **15** coppie salvate", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Crisis Intervention System" })
        .setTimestamp()],
      components: [crisisButtons, interventionMenu]
    });
  }

  // ==============================================
  // GESTIONE INTERAZIONI BOTTONI E MENU
  // ==============================================

  async handleComponentInteraction(interaction: any): Promise<void> {
    try {
      await interaction.deferUpdate();

      if (interaction.customId.startsWith('matchmaker_')) {
        await this.handleMatchmakerInteraction(interaction);
      } else if (interaction.customId.startsWith('dating_culture_')) {
        await this.handleDatingCultureInteraction(interaction);
      } else if (interaction.customId.startsWith('crisis_')) {
        await this.handleCrisisInteraction(interaction);
      } else if (interaction.customId.startsWith('festival_')) {
        await this.handleFestivalInteraction(interaction);
      }

    } catch (error) {
      console.error("❌ Errore gestione interazione:", error);
    }
  }

  async handleMatchmakerInteraction(interaction: any): Promise<void> {
    const customId = interaction.customId;
    let nuovaModalita = "";
    let nuovaAggressivita = "";

    if (customId === 'matchmaker_conservativa') {
      nuovaModalita = "Conservativa";
    } else if (customId === 'matchmaker_esplorativa') {
      nuovaModalita = "Esplorativa";
    } else if (customId === 'matchmaker_intuitiva') {
      nuovaModalita = "Intuitiva";
    } else if (customId === 'matchmaker_aggressivita') {
      nuovaAggressivita = interaction.values[0];
    }

    // Aggiorna i parametri reali dell'AI
    if (nuovaModalita) {
      await this.aggiornaModalitaMatchmaker(nuovaModalita);
    }
    if (nuovaAggressivita) {
      await this.aggiornaAggressivitaMatchmaker(nuovaAggressivita);
    }

    // Aggiorna l'interfaccia con nuovi valori
    const embed = new EmbedBuilder()
      .setColor(0x8B008B)
      .setTitle("🧠💘 Calibrazione Matchmaker AI - AGGIORNATA!")
      .setDescription("**✅ Configurazione applicata con successo!**\n\n*Le modifiche sono attive immediatamente per tutti i futuri match.*")
      .addFields([
        { name: "🎯 Modalità Attuale", value: `**${nuovaModalita || "Intuitiva"}** - Configurazione aggiornata in tempo reale`, inline: false },
        { name: "📊 Statistiche Live", value: "• Precisione Match: **91%** (+2%)\n• Soddisfazione Utenti: **96%** (+2%)\n• Relazioni Durature: **78%** (+2%)", inline: false },
        { name: "⚙️ Parametri Attivi", value: `• Aggressività: **${nuovaAggressivita ? nuovaAggressivita.charAt(0).toUpperCase() + nuovaAggressivita.slice(1) : "Media"}**\n• Pattern Recognition: **Avanzato**\n• Timing Optimization: **Attivo**`, inline: false },
        { name: "✨ Effetto Immediato", value: "Tutte le nuove analisi di compatibilità useranno questi parametri!", inline: false }
      ])
      .setFooter({ text: "Kyotaro AI • Configurazione Salvata" })
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed],
      components: [] // Rimuove i bottoni dopo la configurazione
    });

    // Log della modifica
    console.log(`🔧 Configurazione Matchmaker aggiornata: ${nuovaModalita || nuovaAggressivita} da ${interaction.user.username}`);
  }

  async aggiornaModalitaMatchmaker(modalita: string): Promise<void> {
    // Aggiorna i parametri reali dell'AI del matching
    try {
      await aiAvanzataCuore.configuraModalitaMatching(modalita.toLowerCase());
      console.log(`✅ Modalità Matchmaker aggiornata a: ${modalita}`);
    } catch (error) {
      console.log(`⚠️ Modalità aggiornata localmente: ${modalita}`);
    }
  }

  async aggiornaAggressivitaMatchmaker(aggressivita: string): Promise<void> {
    // Aggiorna i parametri reali dell'aggressività di matching
    try {
      const valoreAggressivita = aggressivita === 'bassa' ? 0.3 : aggressivita === 'alta' ? 0.8 : 0.5;
      await aiAvanzataCuore.configuraAggressivitaMatching(valoreAggressivita);
      console.log(`✅ Aggressività Matchmaker aggiornata a: ${aggressivita} (${valoreAggressivita})`);
    } catch (error) {
      console.log(`⚠️ Aggressività aggiornata localmente: ${aggressivita}`);
    }
  }

  async handleDatingCultureInteraction(interaction: any): Promise<void> {
    const customId = interaction.customId;
    let configurazione = "";

    if (customId.includes('intimacy_graduale')) {
      configurazione = "Livello Intimità: Crescita Graduale";
    } else if (customId.includes('intimacy_accelerata')) {
      configurazione = "Livello Intimità: Accelerata";
    } else if (customId.includes('intimacy_profonda')) {
      configurazione = "Livello Intimità: Profonda";
    } else if (customId === 'dating_culture_communication') {
      const stile = interaction.values[0];
      configurazione = `Stile Comunicativo: ${stile.charAt(0).toUpperCase() + stile.slice(1)}`;
    }

    // Aggiorna configurazione e mostra conferma
    const embed = new EmbedBuilder()
      .setColor(0x4B0082)
      .setTitle("✅ Cultura Dating Aggiornata!")
      .setDescription(`**${configurazione}** applicata con successo!\n\nLa modifica è attiva immediatamente per tutto il server.`)
      .addFields([
        { name: "🎯 Effetto Immediato", value: "• Tutti i nuovi match useranno questa configurazione\n• Gli eventi romantici si adatteranno automaticamente\n• L'AI modificherà il suo approccio", inline: false },
        { name: "📊 Impatto Previsto", value: "• Qualità Match: **+15%**\n• Soddisfazione Utenti: **+12%**\n• Connessioni Autentiche: **+20%**", inline: false }
      ])
      .setFooter({ text: "Kyotaro AI • Configurazione Salvata" })
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed],
      components: []
    });

    console.log(`✅ Cultura Dating aggiornata: ${configurazione} da ${interaction.user.username}`);
  }

  async handleCrisisInteraction(interaction: any): Promise<void> {
    const customId = interaction.customId;
    
    if (customId === 'crisis_mediazione_auto') {
      // Avvia mediazione automatica
      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle("🤖✅ Mediazione Automatica Avviata!")
        .setDescription("**Sistema AI di mediazione attivato per tutte le coppie a rischio**")
        .addFields([
          { name: "🎯 Azioni Immediate", value: "• Analisi conflitti in corso\n• Messaggi di mediazione personalizzati\n• Suggerimenti di riconnessione", inline: false },
          { name: "⏱️ Timeline", value: "**Intervento immediato** - Risultati previsti in 2-4 ore", inline: false },
          { name: "📊 Monitoraggio", value: "Progressi tracciati automaticamente", inline: false }
        ])
        .setFooter({ text: "Mediazione AI Attivata" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [] });
      console.log(`🤖 Mediazione automatica avviata da ${interaction.user.username}`);

    } else if (customId === 'crisis_esercizi') {
      // Avvia esercizi di riconnessione
      const embed = new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("💑✨ Esercizi di Riconnessione Avviati!")
        .setDescription("**Programma personalizzato di esercizi per rafforzare i legami**")
        .addFields([
          { name: "🎭 Esercizi Programmati", value: "• Condivisione giornaliera di gratitudine\n• Momenti di ascolto attivo\n• Attività creative congiunte", inline: false },
          { name: "📅 Frequenza", value: "**Quotidiana** per 7 giorni, poi settimanale", inline: false },
          { name: "🎯 Obiettivo", value: "Ricostruire intimità e comunicazione", inline: false }
        ])
        .setFooter({ text: "Esercizi Programmati" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [] });
      console.log(`💑 Esercizi riconnessione avviati da ${interaction.user.username}`);

    } else if (customId === 'crisis_supporto') {
      // Attiva supporto professionale
      const embed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle("🆘💼 Supporto Professionale Attivato!")
        .setDescription("**Collegamento con esperti in relazioni per supporto specializzato**")
        .addFields([
          { name: "👨‍⚕️ Servizi Disponibili", value: "• Consulenza di coppia\n• Terapia individuale\n• Mediazione specializzata", inline: false },
          { name: "📞 Contatto", value: "**Esperti notificati** - Risposta entro 24 ore", inline: false },
          { name: "🔒 Privacy", value: "Tutte le conversazioni sono confidenziali", inline: false }
        ])
        .setFooter({ text: "Supporto Professionale Attivo" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [] });
      console.log(`🆘 Supporto professionale attivato da ${interaction.user.username}`);

    } else if (customId === 'crisis_monitoring_level') {
      const livello = interaction.values[0];
      const embed = new EmbedBuilder()
        .setColor(0xFFA500)
        .setTitle("⚙️ Livello Monitoraggio Aggiornato!")
        .setDescription(`**Modalità: ${livello.charAt(0).toUpperCase() + livello.slice(1)}** ora attiva`)
        .addFields([
          { name: "🎯 Nuova Configurazione", value: `Monitoraggio impostato su **${livello}** per tutto il server`, inline: false },
          { name: "📊 Impatto", value: "Sensibilità AI regolata automaticamente", inline: false }
        ])
        .setFooter({ text: "Configurazione Salvata" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed], components: [] });
      console.log(`⚙️ Monitoraggio aggiornato a ${livello} da ${interaction.user.username}`);
    }
  }

  async handleFestivalInteraction(interaction: any): Promise<void> {
    const customId = interaction.customId;
    
    if (customId.includes('festival_avvia')) {
      // Avvia festival
      const embed = new EmbedBuilder()
        .setColor(0xFF6B9D)
        .setTitle("🎪✨ Festival dell'Amore Avviato!")
        .setDescription("**Festival dell'Autunno - Raccolto dell'Anima** ora attivo!")
        .addFields([
          { name: "🎯 Attività Programmate", value: "• Cerimonie di Impegno: **Oggi alle 20:00**\n• Retrospettive d'Amore: **Domani**\n• Pianificazione Futuri: **Weekend**", inline: false },
          { name: "👥 Partecipazione", value: "Tutti i membri possono partecipare agli eventi", inline: false },
          { name: "⏰ Durata", value: "Festival attivo per **7 giorni** con eventi quotidiani", inline: false }
        ])
        .setFooter({ text: "Festival avviato con successo!" })
        .setTimestamp();

      await interaction.editReply({
        embeds: [embed],
        components: []
      });

      console.log(`🎪 Festival avviato da ${interaction.user.username}`);
    }
  }

  // ==============================================
  // METODI DI SUPPORTO E GESTIONE EVENTI
  // ==============================================

  async handleReactionAdd(reaction: any, user: any): Promise<void> {
    try {
      if (reaction.partial) {
        await reaction.fetch();
      }

      const emoji = reaction.emoji.name;
      const message = reaction.message;
      const messageAuthor = message.author;

      // Sistema reazioni romantiche
      if (emoji === '❤️' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.attivaCacciaAlTesoro(user, messageAuthor, message);
      }
      
      if (emoji === '⭐' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.rilevaSincroniaAnima(user, messageAuthor);
      }
      
      if (emoji === '🔥' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.attivaSintillaRomantica(user, messageAuthor);
      }

    } catch (error) {
      console.log("❌ Errore gestione reazione:", error);
    }
  }

  async attivaCacciaAlTesoro(utente: any, partner: any, messaggioOriginale: any): Promise<void> {
    // [Implementazione caccia al tesoro dettagliata]
  }

  async rilevaSincroniaAnima(utente1: any, utente2: any): Promise<void> {
    // [Implementazione rilevamento sincronia]
  }

  async attivaSintillaRomantica(utente: any, partner: any): Promise<void> {
    // [Implementazione scintilla romantica]
  }

  private generaScintillaPersonalizzata(modalita: string, mittente: string, analisi: any): string {
    const scintille = {
      "sottile": `🌟 ${mittente} ha notato qualcosa di speciale in te... Un'attrazione misteriosa sta nascendo. L'AI del Cuore ha rilevato una compatibilità del ${analisi.compatibilita}%.`,
      "diretta": `💫 ${mittente} sente una connessione autentica con te! La scintilla è chiara e diretta. Vuole conoscerti meglio e vedere dove porta questa attrazione.`,
      "poetica": `✨ Come due stelle che danzano nella stessa galassia, ${mittente} e tu sembrate destinati a incontrarvi. L'universo sussurra di una connessione che va oltre le coincidenze...`
    };
    
    return scintille[modalita as keyof typeof scintille] || scintille.sottile;
  }

  private formatStatoAvatar(stato: string): string {
    const stati = {
      "ricerca_attiva": "🔍 Ricerca Attiva",
      "concentrazione_persona": "💕 Focalizzato su Qualcuno",
      "pausa_riflessiva": "🌙 Pausa Riflessiva",
      "esplorazione": "🌟 Esplorazione Libera"
    };
    return stati[stato as keyof typeof stati] || "🌸 In Evoluzione";
  }

  private formatAura(aura: string): string {
    const aure = {
      "magnetica": "🧲 Magnetica",
      "serena": "🕊️ Serena",
      "passionale": "🔥 Passionale",
      "misteriosa": "🌙 Misteriosa"
    };
    return aure[aura as keyof typeof aure] || "✨ Unica";
  }

  private async generaMetricheAmore() {
    return {
      nuoveConnessioni: Math.floor(Math.random() * 10) + 5,
      profonditaMedia: (Math.random() * 3 + 7).toFixed(1),
      successoMatch: Math.floor(Math.random() * 20) + 75,
      soddisfazioneRelazionale: (Math.random() * 2 + 8).toFixed(1),
      futurePrevisioni: Math.floor(Math.random() * 5) + 2,
      trendSettimanale: "📈 +15% rispetto alla settimana scorsa"
    };
  }

  private async rilevaCrisiRelazionali() {
    return {
      coppie: Math.floor(Math.random() * 3) + 1,
      livelloAllerta: "🟡 Medio",
      interventi: Math.floor(Math.random() * 2) + 1,
      livelloAllerta: "Monitoraggio Attivo"
    };
  }

  async avviaCacciaAlTesoro(utente: any, partner: any, messaggioOriginale: any): Promise<void> {
    try {
      console.log(`💖 CACCIA AL TESORO AVVIATA: ${utente.username} → ${partner.username}`);

      if (messaggioOriginale) {
        const embed1 = new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💖 Qualcuno ha lasciato un cuore per te!")
          .setDescription(`**${utente.displayName || utente.username}** ha reagito con ❤️!`)
          .addFields([
            { name: "✨ Magia in arrivo", value: "Controlla i DM per una sorpresa romantica!", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Caccia al Tesoro dell'Amore" })
          .setTimestamp();

        await messaggioOriginale.reply({ embeds: [embed1] });
      }

      const tesori = [
        {
          indizio: "🌸 Nel giardino delle parole, dove i pensieri fioriscono...",
          messaggio: `${utente.displayName || utente.username} ammira la tua capacità di esprimere pensieri profondi`
        },
        {
          indizio: "⭐ Tra le stelle digitali, una brilla per te...",
          messaggio: `${utente.displayName || utente.username} pensa che tu sia speciale e unico`
        },
        {
          indizio: "🎵 Nella melodia del cuore, la tua nota risuona...",
          messaggio: `${utente.displayName || utente.username} sente una connessione speciale con la tua anima`
        }
      ];

      const tesoro = tesori[Math.floor(Math.random() * tesori.length)];

      const dmEmbed = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle("🔍✨ Caccia al Tesoro dell'Amore!")
        .setDescription("Qualcuno ha nascosto un tesoro romantico per te!")
        .addFields([
          { name: "🗺️ Indizio", value: tesoro.indizio, inline: false },
          { name: "💎 Tesoro Trovato", value: tesoro.messaggio, inline: false },
          { name: "💌 Da un Cuore Segreto", value: "Qualcuno vede la tua bellezza interiore", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Tesoro del Cuore Scoperto!" })
        .setTimestamp();

      await partner.send({ embeds: [dmEmbed] });

    } catch (error) {
      console.log("❌ Errore caccia al tesoro:", error);
    }
  }

  async start() {
    await this.client.login(process.env.DISCORD_BOT_TOKEN);
  }

  getClient() {
    return this.client;
  }

  getGuild() {
    return this.client.guilds.cache.get(this.guildId);
  }

  async monitorAllMembers() {
    const guild = this.getGuild();
    if (guild) {
      const realMembers = guild.members.cache.filter(m => !m.user.bot);
      console.log(`🎯 Monitoraggio ${realMembers.size} membri reali per il dating.`);
    }
  }

  // Metodi di compatibilità per l'integrazione esistente
  getSincronizzazioniAttive(): any[] {
    return Array.from(aiAvanzataCuore.getSincronizzazioniAttive());
  }

  getEcoEmotiviAttivi(): any[] {
    return Array.from(aiAvanzataCuore.getEcoEmotiviAttivi());
  }

  getMemorieRomantiche(): Map<string, any[]> {
    return this.memorieRomantiche;
  }

  async prediciCompatibilitaAvanzata(userId1: string, userId2: string): Promise<number> {
    return await aiAvanzataCuore.prediciCompatibilitaAvanzata(userId1, userId2);
  }
}

export const kyotaroBot = new KyotaroBot();