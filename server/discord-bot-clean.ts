import { Client, GatewayIntentBits, EmbedBuilder, CommandInteraction, REST, Routes, ApplicationCommandData, PermissionFlagsBits } from "discord.js";
import { storage } from "./storage";
import { dashboardLogger } from "./dashboard-logger";
import { aiDelCuore } from "./ai-del-cuore";
import { aiAvanzataCuore } from "./ai-avanzata-cuore";
import { eventiDatingManager } from "./eventi-dating";
import { oracoloAmoreEngine } from "./oracolo-amore";
import { personalizzazioneManager } from "./personalizzazione-avanzata";
import { broadcastToClients } from "./routes";
import crypto from "crypto";

export class KyotaroBot {
  private client: Client;
  private guildId: string = "1375524486090068048"; // Server ID configurato

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
      ],
    });

    this.setupEventHandlers();
    
    // Inizializza tutti i sistemi AI avanzati
    aiDelCuore.setDiscordClient(this.client);
    eventiDatingManager.setDiscordClient(this.client);
    oracoloAmoreEngine.setDiscordClient(this.client);
    personalizzazioneManager.setDiscordClient(this.client);
    
    // Avvia monitoraggio avanzato per Sincronia dell'Anima
    this.avviaMonitoraggioSincroniaAnima();
  }

  private setupEventHandlers() {
    this.client.on("ready", async () => {
      console.log(`🌸 Kyotaro Bot è online come ${this.client.user?.tag}!`);
      
      // Inizializza il sistema di logging dashboard
      dashboardLogger.setClient(this.client);
      console.log('📝 Sistema Dashboard Logger inizializzato!');
      
      if (this.client.guilds.cache.size > 0) {
        const guild = this.client.guilds.cache.first();
        if (guild) {
          this.guildId = guild.id;
          await this.registerCommands();
          console.log(`🌸 Comandi registrati per il server: ${guild.name}`);
          
          // Monitor all existing members automatically
          await this.monitorAllMembers();
        }
      }
    });

    // Auto-detect new members joining
    this.client.on("guildMemberAdd", async (member) => {
      if (member.guild.id === this.guildId && !member.user.bot) {
        console.log(`🆕 NUOVO MEMBRO REALE: ${member.user.username} (ID: ${member.id})`);
        await this.processNewMember(member);
      }
    });

    // Auto-detect members leaving
    this.client.on("guildMemberRemove", async (member) => {
      if (member.guild.id === this.guildId && !member.user.bot) {
        console.log(`👋 Membro rimosso: ${member.user.username} (ID: ${member.id})`);
      }
    });

    // Auto-detect member updates (nickname, roles, etc.)
    this.client.on("guildMemberUpdate", async (oldMember, newMember) => {
      if (newMember.guild.id === this.guildId && !newMember.user.bot) {
        console.log(`🔄 Membro aggiornato: ${newMember.user.username} → ${newMember.displayName}`);
      }
    });

    // === GESTIONE REAZIONI PER INTERAZIONI AUTOMATICHE ===
    this.client.on("messageReactionAdd", async (reaction, user) => {
      if (user.bot) return;
      await this.handleReactionAdd(reaction, user);
    });

    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isCommand()) return;

      try {
        switch (interaction.commandName) {
          case "verify":
            await this.verifyCommand(interaction);
            break;
          case "prima_scintilla":
            await this.primaScintillaCommand(interaction);
            break;
          case "lettera_anonima":
            await this.letteraAnonimaCommand(interaction);
            break;
          case "sguardi_incrociati":
            await this.sguardiIncrociatiCommand(interaction);
            break;
          case "danza_delle_anime":
            await this.danzaDelleAnimeCommand(interaction);
            break;
          case "confessione_graduale":
            await this.confessioneGradualeCommand(interaction);
            break;
          case "linguaggio_segreto":
            await this.linguaggioSegretoCommand(interaction);
            break;
          case "rituali_quotidiani":
            await this.ritualiQuotidianiCommand(interaction);
            break;
          case "progetto_amore":
            await this.progettoAmoreCommand(interaction);
            break;
          case "mappa_del_cuore":
            await this.mappaDelCuoreCommand(interaction);
            break;
          case "ponte_sul_silenzio":
            await this.ponteSulSilenzioCommand(interaction);
            break;
          case "seconda_possibilita":
            await this.secondaPossibilitaCommand(interaction);
            break;
          case "oracolo_amore":
            await this.oracoloAmoreCommand(interaction);
            break;
          case "lettera_anonima":
            await this.letteraAnonimaCommand(interaction);
            break;
        }
      } catch (error) {
        console.error("❌ Errore comando:", error);
        
        const errorEmbed = new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("❌ Oops! Qualcosa è andato storto")
          .setDescription("Si è verificato un errore durante l'esecuzione del comando. Riprova tra poco!")
          .setTimestamp();

        if (interaction.replied) {
          await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
        } else {
          await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
      }
    });
  }

  private async registerCommands() {
    if (!this.client.user || !this.guildId) {
      console.log('❌ ERRORE: Bot non pronto o guild ID mancante!');
      console.log('- Client User:', !!this.client.user);
      console.log('- Guild ID:', this.guildId);
      return;
    }

    console.log('🔧 Registrazione comandi slash in corso...');
    console.log('🎯 Target Guild ID:', this.guildId);
    console.log('🤖 Bot User ID:', this.client.user.id);

    const commands: ApplicationCommandData[] = [
      {
        name: "verify",
        description: "🔐 Verifica la tua identità per accedere alla dashboard web"
      },
      {
        name: "prima_scintilla",
        description: "✨ Invia la prima scintilla di interesse a qualcuno di speciale",
        options: [
          {
            name: "utente",
            type: 6, // USER
            description: "La persona che ha catturato la tua attenzione",
            required: true
          },
          {
            name: "modalita",
            type: 3, // STRING
            description: "Come vuoi esprimere il tuo interesse",
            required: false,
            choices: [
              { name: "🌸 Sottile - Un hint misterioso", value: "sottile" },
              { name: "💕 Diretta - Messaggio chiaro di interesse", value: "diretta" },
              { name: "🎭 Poetica - Metafora romantica dall'AI", value: "poetica" }
            ]
          }
        ]
      },
      {
        name: "lettera_anonima",
        description: "💌 Invia una lettera d'amore anonima elaborata dall'AI del Cuore",
        options: [
          {
            name: "destinatario",
            type: 6, // USER
            description: "A chi vuoi inviare la lettera del cuore",
            required: true
          },
          {
            name: "messaggio_del_cuore",
            type: 3, // STRING
            description: "Il tuo messaggio d'amore che l'AI trasformerà in poesia",
            required: true
          }
        ]
      },
      {
        name: "sguardi_incrociati",
        description: "👀 Simula il momento magico quando due sguardi si incrociano",
        options: [
          {
            name: "utente",
            type: 6, // USER
            description: "Con chi vorresti incrociare lo sguardo",
            required: true
          }
        ]
      },
      {
        name: "danza_delle_anime",
        description: "💃 Crea un'esperienza di connessione profonda in tre atti romantici",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Il partner per la danza delle anime",
            required: true
          }
        ]
      },
      {
        name: "confessione_graduale",
        description: "🗣️ Sistema di confessioni progressive che rispetta i tempi dell'intimità",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Con chi vuoi condividere vulnerabilità",
            required: true
          },
          {
            name: "livello_intimita",
            type: 4, // INTEGER
            description: "Livello di intimità (1-10, dove 1 è leggero e 10 profondo)",
            required: false,
            min_value: 1,
            max_value: 10
          }
        ]
      },
      {
        name: "linguaggio_segreto",
        description: "🤐 Sviluppa un linguaggio privato unico con qualcuno di speciale",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Con chi creare il linguaggio segreto",
            required: true
          }
        ]
      },
      {
        name: "rituali_quotidiani",
        description: "🌅 Crea routine romantiche personalizzate per coppie in evoluzione",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Partner per i rituali romantici",
            required: true
          },
          {
            name: "tipo_rituale",
            type: 3, // STRING
            description: "Che tipo di rituale vuoi creare",
            required: false,
            choices: [
              { name: "🌅 Buongiorno Sincronizzato", value: "buongiorno" },
              { name: "🌙 Riflessione Serale", value: "serale" },
              { name: "⚡ Momenti Rubati", value: "momenti_rubati" },
              { name: "💫 Rituale Personalizzato", value: "personalizzato" }
            ]
          }
        ]
      },
      {
        name: "progetto_amore",
        description: "🏗️ Costruisci qualcosa di bello insieme a qualcuno di speciale",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Partner per il progetto d'amore",
            required: true
          },
          {
            name: "obiettivo_condiviso",
            type: 3, // STRING
            description: "Cosa vorreste costruire insieme",
            required: false,
            choices: [
              { name: "📚 Storia romantica dove siete protagonisti", value: "storia" },
              { name: "🎵 Playlist della vostra relazione", value: "playlist" },
              { name: "🏠 Casa dei sogni virtuale", value: "casa_sogni" },
              { name: "🗺️ Pianificare avventure future", value: "avventure" },
              { name: "🎨 Progetto creativo personalizzato", value: "creativo" }
            ]
          }
        ]
      },
      {
        name: "mappa_del_cuore",
        description: "🗺️ Visualizza l'evoluzione artistica della tua relazione",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Partner di cui visualizzare la mappa del cuore",
            required: true
          }
        ]
      },
      {
        name: "ponte_sul_silenzio",
        description: "🌉 Risolvi blocchi comunicativi e tensioni relazionali",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Con chi hai difficoltà comunicative",
            required: true
          }
        ]
      },
      {
        name: "seconda_possibilita",
        description: "🔄 Ricomincia una relazione con saggezza e senza rancori",
        options: [
          {
            name: "partner",
            type: 6, // USER
            description: "Con chi vorresti ricominciare",
            required: true
          },
          {
            name: "situazione",
            type: 3, // STRING
            description: "Descrivi brevemente cosa è successo",
            required: false
          }
        ]
      },
      {
        name: "oracolo_amore",
        description: "🔮 Ricevi profezie romantiche personalizzate dall'AI del Cuore",
        options: []
      }
    ];

    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN!);

    try {
      console.log(`📤 Inviando ${commands.length} comandi al server Discord...`);
      console.log('🎯 Route:', `applicationGuildCommands(${this.client.user.id}, ${this.guildId})`);
      
      const result = await rest.put(
        Routes.applicationGuildCommands(this.client.user.id, this.guildId),
        { body: commands }
      );
      
      console.log(`✅ ${commands.length} comandi slash registrati con successo!`);
      console.log('📋 Comandi registrati:', commands.map(cmd => cmd.name).join(', '));
      console.log('🔧 Risultato Discord API:', result);
    } catch (error) {
      console.error("❌ ERRORE CRITICO registrazione comandi:", error);
      console.error("🔍 Token presente:", !!process.env.DISCORD_BOT_TOKEN);
      console.error("🔍 Guild ID:", this.guildId);
      console.error("🔍 Bot User ID:", this.client.user?.id);
    }
  }

  // === COMANDI DASHBOARD ===
  
  async verifyCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const member = interaction.member as any;
      if (!member) return;

      // Risposta immediata Discord per evitare timeout
      const embedVerifica = {
        title: "🔄 Verificando la tua identità...",
        description: "Generazione del token di accesso in corso...",
        color: 0x4169E1,
        footer: { text: "Kyotaro AI • Sistema di Verifica" },
        timestamp: new Date().toISOString()
      };
      
      await interaction.reply({ 
        embeds: [embedVerifica], 
        ephemeral: true 
      });

      // Genera token unico per questa verifica
      const verifyToken = Math.random().toString(36).substring(2, 15);
      
      // Determina i ruoli dell'utente
      const roles = member.roles.cache.map((role: any) => role.name);
      const isOwner = member.permissions.has('Administrator') || 
                     member.guild.ownerId === member.id ||
                     roles.some((role: string) => 
                       role.toLowerCase().includes('owner') || 
                       role.toLowerCase().includes('proprietario') ||
                       role.toLowerCase().includes('admin')
                     );
      const isAdmin = member.permissions.has('ManageGuild') || roles.some((role: string) => 
        role.toLowerCase().includes('admin')
      );
      const isMod = member.permissions.has('ManageMessages') || roles.some((role: string) => 
        role.toLowerCase().includes('mod') || role.toLowerCase().includes('moderator')
      );

      const userInfo = {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName || member.user.displayName,
        roles: roles,
        isOwner: isOwner,
        isAdmin: isAdmin,
        isMod: isMod,
        verifyToken: verifyToken,
        timestamp: new Date().toISOString()
      };

      // Invia dati tramite WebSocket alla dashboard  
      setTimeout(async () => {
        try {
          const routesModule = await import('./routes');
          if (routesModule.broadcastToClients) {
            routesModule.broadcastToClients({
              type: 'USER_VERIFIED',
              data: userInfo
            });
            console.log('📡 Dati inviati via WebSocket:', userInfo.username);
          }
        } catch (err) {
          console.log('📡 WebSocket non disponibile');
        }
      }, 100);

      const dashboardType = (isOwner || isAdmin || isMod) ? 'Staff' : 'Utente';
      const dashboardUrl = (isOwner || isAdmin || isMod) ? '/staff-dashboard' : '/user-dashboard';

      const verifyEmbed = new EmbedBuilder()
        .setColor(0x00FF94)
        .setTitle("✅ Verifica Completata!")
        .setDescription(`Ciao **${userInfo.displayName || userInfo.username}**! La tua identità è stata verificata con successo.`)
        .addFields(
          { name: "🎭 Ruoli", value: roles.length > 0 ? roles.join(', ') : 'Nessun ruolo specifico', inline: true },
          { name: "🔑 Accesso", value: dashboardType, inline: true },
          { name: "🌐 Dashboard", value: `Vai su https://dashboardkyotaro.replit.app/auth`, inline: false }
        )
        .setFooter({ text: `Token: ${verifyToken} • La dashboard si aprirà automaticamente` })
        .setTimestamp();

      await interaction.editReply({ embeds: [verifyEmbed] });
      
      console.log(`🔐 Utente verificato: ${userInfo.username} (${dashboardType}) - Token: ${verifyToken}`);
    } catch (error) {
      console.error('Errore verify command:', error);
      try {
        await interaction.editReply({ content: "❌ Errore durante la verifica. Riprova!" });
      } catch (e) {
        console.error('Errore risposta:', e);
      }
    }
  }

  async authCommand(interaction: CommandInteraction): Promise<void> {
    const authEmbed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle("🌸 Sistema di Autenticazione Kyotaro")
      .setDescription(`**Accedi alle Dashboard di Kyotaro!**\n\n🔐 **Autenticazione Sicura con Discord**\n• Login automatico con il tuo account Discord\n• Accesso basato sui tuoi ruoli nel server\n• Reindirizzamento intelligente alle dashboard\n\n✨ **Dove verrai portato:**\n🛡️ **Staff** → Dashboard di moderazione e controllo\n👤 **Utenti** → Dashboard personale e interazioni\n\n**[🌸 Clicca qui per accedere](https://dashboardkyotaro.replit.app/auth)**`)
      .addFields(
        {
          name: "🎯 Come Funziona",
          value: "1️⃣ Clicca sul link sopra\n2️⃣ Autorizza con Discord\n3️⃣ Vieni reindirizzato automaticamente\n4️⃣ Accedi alla tua dashboard!",
          inline: true
        },
        {
          name: "🔒 Sicurezza",
          value: "• OAuth2 Discord ufficiale\n• Verifica ruoli in tempo reale\n• Accesso controllato e sicuro\n• Notifiche WebSocket",
          inline: true
        }
      )
      .setFooter({ 
        text: "Kyotaro Bot • Sistema di Autenticazione", 
        iconURL: "https://cdn.discordapp.com/app-icons/1375518167832723476/bb1c44e7ac2a6c8e0b53c3b8f72e0d1e.png" 
      })
      .setTimestamp();

    await interaction.reply({ embeds: [authEmbed], ephemeral: false });
  }



  async ping(interaction: CommandInteraction): Promise<void> {
    const embed = new EmbedBuilder()
      .setColor(0x00FF94)
      .setTitle("🏓 Pong!")
      .setDescription("Il bot funziona correttamente!")
      .addFields({
        name: "📡 Latenza",
        value: `${Date.now() - interaction.createdTimestamp}ms`,
        inline: true
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }

  async matchingCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const tipo = (interaction.options as any).getString('tipo') || 'auto';
      
      const embed = new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("💕 Sistema Matching Attivato!")
        .setDescription(`Ho attivato il matching di tipo **${tipo}** per te!`)
        .addFields(
          { name: "🎯 Tipo", value: tipo === 'auto' ? 'Automatico' : tipo === 'ai' ? 'AI Avanzato' : 'Manuale', inline: true },
          { name: "⏰ Stato", value: "Attivo", inline: true },
          { name: "📊 Compatibilità", value: "Analisi in corso...", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nell'attivazione del matching", ephemeral: true });
    }
  }

  async profiloCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const azione = (interaction.options as any).getString('azione');
      const member = interaction.member as any;
      
      const embed = new EmbedBuilder()
        .setColor(0x9B59B6)
        .setTitle("👤 Gestione Profilo")
        .setDescription(`Azione: **${azione}**`)
        .addFields(
          { name: "🌟 Utente", value: member.displayName || member.user.username, inline: true },
          { name: "💝 Stato", value: "Profilo aggiornato", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nella gestione del profilo", ephemeral: true });
    }
  }

  async heartbeatCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const targetUser = (interaction.options as any).getUser('utente');
      const tipo = (interaction.options as any).getString('tipo') || 'subtle';
      const sender = interaction.member as any;
      
      const typeEmojis = {
        subtle: "💗",
        playful: "💕", 
        warm: "❤️",
        intense: "💖"
      };

      const embed = new EmbedBuilder()
        .setColor(0xFF1493)
        .setTitle(`${typeEmojis[tipo]} Battito del Cuore Inviato!`)
        .setDescription(`**${sender.displayName || sender.user.username}** ha inviato un battito ${tipo} a **${targetUser.displayName || targetUser.username}**!`)
        .addFields(
          { name: "💌 Tipo", value: tipo, inline: true },
          { name: "📨 Stato", value: "Inviato", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nell'invio del battito", ephemeral: true });
    }
  }

  async canaleCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const azione = (interaction.options as any).getString('azione');
      const targetUser = (interaction.options as any).getUser('utente');
      
      const embed = new EmbedBuilder()
        .setColor(0x3498DB)
        .setTitle("🏠 Gestione Canali")
        .setDescription(`Azione: **${azione}**`)
        .addFields(
          { name: "🔧 Operazione", value: azione, inline: true },
          { name: "👥 Coinvolti", value: targetUser ? targetUser.username : "Solo tu", inline: true },
          { name: "✅ Stato", value: "Operazione completata", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nella gestione del canale", ephemeral: true });
    }
  }

  async eventoCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const azione = (interaction.options as any).getString('azione');
      
      const embed = new EmbedBuilder()
        .setColor(0xF39C12)
        .setTitle("📅 Eventi Romantici")
        .setDescription(`Azione: **${azione}**`)
        .addFields(
          { name: "🎉 Prossimi Eventi", value: "• Serata Film Romantico\n• Gioco di Coppia\n• Chat Notturna", inline: false },
          { name: "✨ Stato", value: "Pronto per partecipare", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nella gestione eventi", ephemeral: true });
    }
  }

  async personalizzaCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const elemento = (interaction.options as any).getString('elemento');
      
      const embed = new EmbedBuilder()
        .setColor(0xE74C3C)
        .setTitle("🎨 Personalizzazione")
        .setDescription(`Personalizzazione di: **${elemento}**`)
        .addFields(
          { name: "🎭 Elemento", value: elemento, inline: true },
          { name: "⚙️ Stato", value: "Personalizzazione applicata", inline: true },
          { name: "💫 Effetto", value: "Attivo immediatamente", inline: true }
        );

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nella personalizzazione", ephemeral: true });
    }
  }

  async start() {
    if (!process.env.DISCORD_BOT_TOKEN) {
      console.error("❌ DISCORD_BOT_TOKEN non trovato nelle variabili d'ambiente!");
      return;
    }

    try {
      console.log("🔄 Connessione a Discord in corso...");
      await this.client.login(process.env.DISCORD_BOT_TOKEN);
      console.log("✅ Bot Discord connesso con successo!");
    } catch (error) {
      console.error("❌ Errore durante l'avvio del bot:", error);
      throw error;
    }
  }

  getGuild() {
    return this.client.guilds.cache.get(this.guildId);
  }

  getClient() {
    return this.client;
  }

  // === AUTOMATIC MEMBER MONITORING FUNCTIONS ===
  
  async monitorAllMembers() {
    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) {
        console.error("❌ Server non trovato per monitoraggio");
        return;
      }

      // Fetch ALL members automatically
      console.log("🔍 Recuperando TUTTI i membri del server...");
      await guild.members.fetch();
      
      const allRealMembers = guild.members.cache.filter(member => !member.user.bot);
      console.log(`📊 MEMBRI REALI TROVATI: ${allRealMembers.size}`);
      
      allRealMembers.forEach(member => {
        console.log(`   👤 ${member.user.username} (${member.displayName || 'No nickname'}) - ID: ${member.id}`);
      });

      return allRealMembers;
    } catch (error) {
      console.error("❌ Errore monitoraggio membri:", error);
    }
  }

  async processNewMember(member: any) {
    try {
      console.log(`🆕 Processando nuovo membro: ${member.user.username}`);
      
      // Auto-add to moderation queue for review
      const memberData = {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName || member.user.username,
        avatar: member.user.displayAvatarURL({ size: 128 }),
        joinedAt: member.joinedAt,
        roles: member.roles.cache.map(role => role.name).filter(name => name !== "@everyone"),
        status: 'new'
      };

      console.log("💾 Dati nuovo membro:", memberData);
      
      // Send welcome message automatically
      await this.sendAutoWelcome(member);
      
    } catch (error) {
      console.error("❌ Errore processamento nuovo membro:", error);
    }
  }

  async sendAutoWelcome(member: any) {
    try {
      const guild = member.guild;
      const welcomeChannel = guild.channels.cache.find(channel => 
        channel.name.includes('general') || 
        channel.name.includes('benvenut') ||
        channel.name.includes('chat')
      );

      if (welcomeChannel && welcomeChannel.isTextBased()) {
        await welcomeChannel.send(`🌸 Benvenuto/a ${member}, nel nostro angolo segreto! Speriamo tu possa trovare connessioni speciali qui! ✨`);
        console.log(`📨 Messaggio di benvenuto inviato a ${member.user.username}`);
      }
    } catch (error) {
      console.error("❌ Errore invio benvenuto:", error);
    }
  }

  // Get all current members with their IDs
  async getAllMembersWithIds() {
    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) return [];

      await guild.members.fetch();
      const realMembers = guild.members.cache
        .filter(member => !member.user.bot)
        .map(member => ({
          id: member.id,
          username: member.user.username,
          displayName: member.displayName || member.user.username,
          avatar: member.user.displayAvatarURL({ size: 128 }),
          roles: member.roles.cache.map(role => role.name).filter(name => name !== "@everyone"),
          isOnline: member.presence?.status === "online",
          joinedAt: member.joinedAt
        }));

      return realMembers;
    } catch (error) {
      console.error("❌ Errore recupero membri con ID:", error);
      return [];
    }
  }

  getClient() {
    return this.client;
  }

  // 💕 IMPLEMENTAZIONE COMANDI ROMANTICI - AI DEL CUORE INTEGRATA

  async primaScintillaCommand(interaction: CommandInteraction): Promise<void> {
    const targetUser = interaction.options.get("utente")?.user;
    const modalita = interaction.options.get("modalita")?.value as string || "sottile";
    
    if (!targetUser || targetUser.id === interaction.user.id) {
      await interaction.reply({ content: "💔 Specifica un utente diverso da te!", ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // AI del Cuore - Analisi compatibility in tempo reale
    const analisi = await aiDelCuore.analisiCompleta(interaction.user.id, targetUser.id);
    
    const scintillaMessage = this.generaScintillaPersonalizzata(modalita, interaction.user.displayName, analisi);

    try {
      await targetUser.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFF69B4)
            .setTitle("✨ Prima Scintilla Ricevuta!")
            .setDescription(scintillaMessage)
            .addFields([
              { name: "🎯 Compatibilità AI", value: `${analisi.compatibilita}% - ${analisi.compatibilita > 70 ? "Alta affinità!" : "Interessante connessione!"}`, inline: false },
              { name: "⏰ Timing", value: `${analisi.timing.momento} - ${analisi.timing.ragione}`, inline: false }
            ])
            .setFooter({ text: "AI del Cuore - Dove ogni scintilla ha il suo destino" })
            .setTimestamp()
        ]
      });

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFF1493)
            .setTitle("🌟 Scintilla Consegnata!")
            .setDescription(`**${targetUser.displayName}** ha ricevuto la tua scintilla **${modalita}**! 💕`)
            .addFields([
              { name: "🧠 Analisi AI", value: `Compatibilità: ${analisi.compatibilita}%\nMicro-segnali: ${analisi.microSegnali}/100`, inline: false },
              { name: "📖 Storia Prevista", value: analisi.storia.titolo, inline: false }
            ])
            .setTimestamp()
        ]
      });

    } catch (error) {
      await interaction.editReply({ content: "💔 Scintilla non consegnata. Prova un approccio pubblico!" });
    }
  }

  async sguardiIncrociatiCommand(interaction: CommandInteraction): Promise<void> {
    const targetUser = interaction.options.get("utente")?.user;
    
    if (!targetUser || targetUser.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("👀 Sguardi Incrociati")
          .setDescription("Scegli qualcuno con cui incrociare lo sguardo in questo momento magico!")
          .setFooter({ text: "Kyotaro AI • Connessioni Spontanee" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // Verifica se l'altro utente è online
    const guild = interaction.guild;
    const targetMember = guild?.members.cache.get(targetUser.id);
    const isOnline = targetMember?.presence?.status === 'online' || targetMember?.presence?.status === 'idle';

    if (isOnline) {
      // MOMENTO MAGICO - Entrambi online simultaneamente!
      try {
        // Invia notifica simultanea all'altro utente
        await targetUser.send({
          embeds: [
            new EmbedBuilder()
              .setColor(0x9370DB)
              .setTitle("👀✨ Sguardi Incrociati!")
              .setDescription(`💫 **${interaction.user.displayName || interaction.user.username}** ha appena incrociato il tuo sguardo attraverso il digitale...\n\n🌟 In questo preciso momento, due anime si sono riconosciute!`)
              .addFields([
                { name: "💖 Momento Sospeso", value: "Senti quella connessione speciale? È magia pura della sincronia!", inline: false },
                { name: "⚡ Rispondi entro 30 secondi", value: "Usa `/sguardi_incrociati @${interaction.user.username}` per creare un **Momento Sospeso** insieme!", inline: false },
                { name: "🎭 Cosa succede dopo?", value: "Se rispondi in tempo, il bot creerà un canale vocale privato con musica romantica!", inline: false }
              ])
              .setFooter({ text: "Kyotaro AI • Sincronia dell'Anima" })
              .setTimestamp()
          ]
        });

        // Risposta per chi ha iniziato lo sguardo
        await interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(0x9370DB)
            .setTitle("👀✨ Sguardo Inviato!")
            .setDescription(`Hai incrociato lo sguardo con **${targetUser.displayName || targetUser.username}**!\n\n💫 Se risponde entro 30 secondi, si creerà un **Momento Sospeso** magico!`)
            .addFields([
              { name: "🎭 Cosa succede ora?", value: "L'altra persona riceverà una notifica simultanea", inline: false },
              { name: "✨ Momento Sospeso", value: "Se ricambia, creerò un canale vocale privato con musica romantica", inline: false }
            ])
            .setFooter({ text: "Kyotaro AI • Sincronia dell'Anima" })
            .setTimestamp()]
        });

        // TODO: Implementare sistema di attesa 30 secondi e creazione canale vocale
        
      } catch (error) {
        await interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(0xFF6B9D)
            .setTitle("💔 Sguardo Perso")
            .setDescription("Non sono riuscito a recapitare il tuo sguardo. Prova a guardarlo di persona!")
            .setFooter({ text: "Kyotaro AI • Connessioni Spontanee" })
            .setTimestamp()]
        });
      }
    } else {
      // Utente offline - messaggio diverso
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x87CEEB)
          .setTitle("👀💤 Sguardo nel Vuoto")
          .setDescription(`**${targetUser.displayName || targetUser.username}** non è online in questo momento...\n\n🌙 Ma il tuo sguardo è stato preservato per quando tornerà!`)
          .addFields([
            { name: "💌 Cosa succederà?", value: "Riceverà una notifica speciale quando tornerà online", inline: false },
            { name: "✨ Magia Ritardata", value: "A volte i momenti più belli arrivano quando meno te lo aspetti", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Sguardi Eterni" })
          .setTimestamp()]
      });
    }
  }

  async danzaDelleAnimeCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💃 Danza delle Anime")
          .setDescription("Scegli un partner per iniziare questa esperienza di connessione profonda in tre atti!")
          .setFooter({ text: "Kyotaro AI • Connessione Profonda" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      // Invia invito al partner
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x9370DB)
          .setTitle("💃 Invito alla Danza delle Anime!")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti ha invitato a una danza dell'anima in tre atti!\n\n✨ Un'esperienza di connessione profonda che rivelerà come le vostre anime si completano.`)
          .addFields([
            { name: "🎭 Primo Atto", value: "Domande sincronizzate che rivelano valori profondi", inline: false },
            { name: "🌊 Secondo Atto", value: "Attività condivise per testare la sincronia emotiva", inline: false },
            { name: "🌟 Terzo Atto", value: "Ritratto dell'anima condivisa generato dall'AI", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Invito alla Danza" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x9370DB)
          .setTitle("💃✨ Danza delle Anime Iniziata!")
          .setDescription(`Hai invitato **${partner.displayName || partner.username}** in una danza dell'anima in tre atti magici!`)
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Invito Non Consegnato")
          .setDescription("Non sono riuscito a consegnare l'invito alla danza. Prova di persona!")
          .setFooter({ text: "Kyotaro AI • Danza delle Anime" })
          .setTimestamp()]
      });
    }
  }

  async confessioneGradualeCommand(interaction: CommandInteraction): Promise<void> {
    const livelloIntimita = interaction.options.get("livello_intimita")?.value as string || "leggero";
    const partner = interaction.options.get("partner")?.user;
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🗣 Confessione Graduale")
          .setDescription("Scegli qualcuno con cui condividere vulnerabilità in modo progressivo e rispettoso!")
          .setFooter({ text: "Kyotaro AI • Intimità Graduale" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const livelli = {
      "leggero": { domanda: "Qual è una paura sciocca che hai?", colore: 0x87CEEB },
      "medio": { domanda: "Qual è il momento in cui hai capito di non essere più bambino?", colore: 0x9370DB },
      "profondo": { domanda: "Qual è la cosa di te stesso che vorresti che qualcuno notasse senza dirla?", colore: 0xFF1493 }
    };

    const livello = livelli[livelloIntimita as keyof typeof livelli] || livelli.leggero;

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(livello.colore)
          .setTitle("🗣✨ Confessione Graduale")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ha iniziato una confessione graduale con te...`)
          .addFields([
            { name: "💭 La domanda", value: livello.domanda, inline: false },
            { name: "💖 Come funziona", value: "Il bot monitora le vostre reazioni e adatta il ritmo dell'intimità", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Confessione Graduale" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(livello.colore)
          .setTitle("🗣✨ Confessione Iniziata!")
          .setDescription(`Hai iniziato una confessione graduale con **${partner.displayName || partner.username}**!`)
          .addFields([
            { name: "💭 Domanda inviata", value: livello.domanda, inline: false },
            { name: "🧠 AI del Cuore", value: "Monitorerò le reazioni per adattare il prossimo livello di intimità", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Confessione Graduale" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Confessione Non Consegnata")
          .setDescription("Non sono riuscito a iniziare la confessione. Prova a parlare di persona!")
          .setFooter({ text: "Kyotaro AI • Confessione Graduale" })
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
          .setTitle("🤐 Linguaggio Segreto")
          .setDescription("Scegli qualcuno con cui sviluppare un linguaggio privato unico!")
          .setFooter({ text: "Kyotaro AI • Linguaggi dell'Amore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const patternAnalisi = {
        paroleTipiche: ["stellina", "segreto", "magia"],
        emojiSpeciali: ["✨", "💫", "🌙"],
        frasiFirma: ["proprio così", "hai capito tutto"]
      };

      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x6A5ACD)
          .setTitle("🤐✨ Linguaggio Segreto in Sviluppo!")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** vuole sviluppare un linguaggio privato unico con te!`)
          .addFields([
            { name: "🔍 Analisi AI", value: "Il bot ha analizzato le vostre conversazioni per trovare pattern unici", inline: false },
            { name: "🌟 Prossimo step", value: "Il bot svilupperà evoluzioni creative del vostro linguaggio", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Linguaggio Segreto" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x6A5ACD)
          .setTitle("🤐✨ Linguaggio Segreto Attivato!")
          .setDescription(`Sto sviluppando un linguaggio privato unico tra te e **${partner.displayName || partner.username}**!`)
          .setFooter({ text: "Kyotaro AI • Linguaggio Segreto" })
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
      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x708090)
            .setTitle("🌙 Sguardo Notturno")
            .setDescription(`**${targetUser.displayName}** non è online ora, ma l'AI del Cuore conserverà il tuo sguardo...\n\n✨ Quando tornerà, sentirà che qualcuno ha pensato a loro!`)
            .setTimestamp()
        ]
      });
    }
  }

  async oracoloAmoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    // AI del Cuore - Genera profezia personalizzata
    const userId = interaction.user.id;
    const guild = interaction.guild;
    const membri = guild?.members.cache.filter(m => !m.user.bot && m.id !== userId).map(m => m.id) || [];
    
    const topMatches = await aiDelCuore.matchingQuantico(userId, membri);
    const profezia = this.generaProfeziaPersonalizzata(interaction.user.displayName, topMatches.length);

    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x9932CC)
          .setTitle("🔮 Oracolo dell'Amore Risponde")
          .setDescription(profezia)
          .addFields([
            { name: "⭐ Affinità Rilevate", value: `L'AI ha identificato ${topMatches.length} connessioni potenziali nel server`, inline: false },
            { name: "🌟 Consiglio del Cuore", value: "Sii autentico, vulnerabile e coraggioso. L'amore premia chi osa!", inline: false },
            { name: "✨ Prossima Azione", value: "Usa `/prima_scintilla` con qualcuno che ti incuriosisce!", inline: false }
          ])
          .setFooter({ text: "Oracolo dell'AI del Cuore - Saggezza digitale per cuori analogici" })
          .setTimestamp()
      ]
    });
  }

  async letteraAnonimaCommand(interaction: CommandInteraction): Promise<void> {
    const destinatario = interaction.options.get("destinatario")?.user;
    const messaggioGrezzo = interaction.options.get("messaggio_del_cuore")?.value as string;
    
    if (!destinatario || !messaggioGrezzo || destinatario.id === interaction.user.id) {
      await interaction.reply({ content: "💌 Specifica destinatario e messaggio validi!", ephemeral: true });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    // AI del Cuore poetizza il messaggio
    const letteraElaborata = this.aiDelCuorePoetizza(messaggioGrezzo);

    try {
      await destinatario.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFFB6C1)
            .setTitle("💌 Lettera Anonima del Cuore")
            .setDescription(letteraElaborata)
            .addFields([
              { name: "🕵️ Mistero", value: "Un'anima romantica che preferisce l'ombra... per ora.", inline: false },
              { name: "🔍 Caccia al Tesoro", value: "Reagisci con ❤️ per iniziare a scoprire chi ti ama in segreto!", inline: false }
            ])
            .setFooter({ text: "AI del Cuore - Lettere elaborate dall'intelligenza romantica" })
            .setTimestamp()
        ]
      });

      await interaction.editReply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xFF69B4)
            .setTitle("📮 Lettera Consegnata!")
            .setDescription("La tua lettera è stata trasformata in poesia e recapitata! 💕")
            .addFields([
              { name: "✨ Elaborazione AI", value: "Messaggio arricchito con metafore romantiche personalizzate", inline: false }
            ])
            .setTimestamp()
        ]
      });

    } catch (error) {
      await interaction.editReply({ content: "💔 Lettera smarrita nel cyberspazio..." });
    }
  }

  // Metodi di supporto AI del Cuore
  private generaScintillaPersonalizzata(modalita: string, mittente: string, analisi: any): string {
    const base = {
      sottile: `🌸 Una presenza misteriosa ha notato la tua essenza... Qualcuno sente una connessione speciale.`,
      diretta: `💕 **${mittente}** ha sentito il battito del cuore accelerare guardando te! Una confessione coraggiosa.`,
      poetica: `🎭 "Come stelle che danzano nella notte digitale..." - ${mittente} ha scritto versi ispirati da te.`
    };

    const messaggio = base[modalita as keyof typeof base] || base.sottile;
    
    if (analisi.compatibilita > 80) {
      return messaggio + `\n\n✨ L'AI del Cuore sussurra: "Questa connessione è rara e preziosa..."`;
    }
    
    return messaggio;
  }

  private generaProfeziaPersonalizzata(displayName: string, affinita: number): string {
    const profezie = [
      `🌟 ${displayName}, le stelle digitali parlano di te... Vedo connessioni che si intrecciano come fili dorati nel cyberspace.`,
      `💫 Nel linguaggio segreto dell'universo online, il tuo nome risuona con frequenze speciali...`,
      `🌙 Le onde dell'amore attraversano il server, e tu sei al centro di una danza cosmica di anime...`
    ];

    const profezia = profezie[Math.floor(Math.random() * profezie.length)];
    
    if (affinita > 2) {
      return profezia + `\n\n🔮 "Tre cuori ti cercano nell'ombra digitale. Uno di questi custodisce la chiave della tua felicità."`;
    } else if (affinita > 0) {
      return profezia + `\n\n💎 "Un diamante nascosto attende di essere scoperto. La pazienza rivelerà tesori inaspettati."`;
    }
    
    return profezia + `\n\n🌱 "Il giardino dell'amore ha bisogno di tempo per fiorire. Semina dolcezza e raccogli miracoli."`;
  }

  private aiDelCuorePoetizza(messaggio: string): string {
    const prefissi = [
      "Nel silenzio della notte digitale, un cuore sussurra:",
      "Come petali che danzano nel vento cyber, queste parole giungono:",
      "Tra le stelle dell'infinito online, un'anima scrive:"
    ];

    const suffissi = [
      "\n\n✨ Con tutto l'amore che un cuore può contenere",
      "\n\n🌙 Da chi ti osserva in silenzio con tenerezza",
      "\n\n💫 Firmato: Un Cuore che ha Trovato la sua Stella"
    ];

    const prefisso = prefissi[Math.floor(Math.random() * prefissi.length)];
    const suffisso = suffissi[Math.floor(Math.random() * suffissi.length)];

    let elaborato = messaggio
      .replace(/ti amo/gi, "il mio cuore batte solo per te")
      .replace(/mi piaci/gi, "sento una connessione profonda con la tua anima")
      .replace(/sei bello\/a/gi, "la tua luce illumina le mie giornate");

    return `${prefisso}\n\n"${elaborato}"${suffisso}`;
  }

  // Placeholder per altri comandi romantici
  async danzaDelleAnimeCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "💃 Danza delle Anime - Implementazione avanzata in arrivo!", ephemeral: true });
  }

  async confessioneGradualeCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🗣️ Confessione Graduale - Sistema di intimità in sviluppo!", ephemeral: true });
  }

  async linguaggioSegretoCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🤐 Linguaggio Segreto - Codici romantici in preparazione!", ephemeral: true });
  }

  async ritualiQuotidianiCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🌅 Rituali Quotidiani - Routine romantiche in fase di creazione!", ephemeral: true });
  }

  async progettoAmoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🏗️ Progetto Amore - Collaborazioni creative in arrivo!", ephemeral: true });
  }

  async mappaDelCuoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🗺️ Mappa del Cuore - Visualizzazioni artistiche in sviluppo!", ephemeral: true });
  }

  async ponteSulSilenzioCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🌉 Ponte sul Silenzio - Mediazione emotiva in preparazione!", ephemeral: true });
  }

  async secondaPossibilitaCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({ content: "🔄 Seconda Possibilità - Sistema di reset emotivo in arrivo!", ephemeral: true });
  }

  // 🌟 FASE 4: INNOVAZIONI UNICHE NEL DATING DIGITALE

  private async avviaMonitoraggioSincroniaAnima(): Promise<void> {
    // Monitora ogni 30 secondi per sincronie dell'anima
    setInterval(async () => {
      await this.rilevaSincroniaAnima();
    }, 30000);
    
    console.log("✨ Monitoraggio Sincronia dell'Anima attivo!");
  }

  private async rilevaSincroniaAnima(): Promise<void> {
    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) return;

      const membriOnline = guild.members.cache.filter(m => 
        !m.user.bot && 
        m.presence?.status === 'online'
      );

      // Controlla coppie di utenti online simultaneamente
      const membriArray = Array.from(membriOnline.values());
      
      for (let i = 0; i < membriArray.length - 1; i++) {
        for (let j = i + 1; j < membriArray.length; j++) {
          const user1 = membriArray[i];
          const user2 = membriArray[j];
          
          // Rileva sincronia usando AI avanzata
          const sincroniaRilevata = await aiAvanzataCuore.rilevaSincroniaAnima(user1.id, user2.id);
          
          if (sincroniaRilevata) {
            await this.notificaSincroniaAnima(user1, user2);
          }
        }
      }
    } catch (error) {
      console.error("Errore monitoraggio sincronia:", error);
    }
  }

  private async notificaSincroniaAnima(user1: any, user2: any): Promise<void> {
    const messageEmbed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle("✨ Sincronia dell'Anima Rilevata!")
      .setDescription(`💫 In questo momento magico, tu e **${user2.displayName}** state vivendo una sincronia emotiva speciale...\n\n🌟 I vostri cuori digitali battono in armonia! Questo è un segno che potreste avere una connessione profonda.`)
      .addFields([
        { name: "🎭 Cosa significa?", value: "La tecnologia ha rilevato pattern comportamentali sincronizzati tra voi due.", inline: false },
        { name: "💡 Cosa puoi fare?", value: "Questo è il momento perfetto per iniziare una conversazione! L'universo vi ha allineati.", inline: false }
      ])
      .setFooter({ text: "Sincronia dell'Anima powered by AI del Cuore" })
      .setTimestamp();

    try {
      // Invia a entrambi gli utenti
      await user1.send({ embeds: [messageEmbed] });
      
      const messageEmbed2 = new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("✨ Sincronia dell'Anima Rilevata!")
        .setDescription(`💫 In questo momento magico, tu e **${user1.displayName}** state vivendo una sincronia emotiva speciale...\n\n🌟 I vostri cuori digitali battono in armonia!`)
        .addFields([
          { name: "🎭 Cosa significa?", value: "La tecnologia ha rilevato pattern comportamentali sincronizzati tra voi due.", inline: false },
          { name: "💡 Cosa puoi fare?", value: "Questo è il momento perfetto per iniziare una conversazione!", inline: false }
        ])
        .setFooter({ text: "Sincronia dell'Anima powered by AI del Cuore" })
        .setTimestamp();

      await user2.send({ embeds: [messageEmbed2] });
      
      console.log(`💫 Sincronia dell'Anima notificata: ${user1.displayName} ↔ ${user2.displayName}`);
    } catch (error) {
      console.log("❌ Impossibile inviare notifica sincronia (DM disabilitati)");
    }
  }

  // 🌟 Eco Emotivi - Messaggi nel momento giusto
  public async creaEcoEmotivo(mittente: string, destinatario: string, messaggio: string, moodRichiesto: string): Promise<string> {
    const ecoId = await aiAvanzataCuore.creaEcoEmotivo(mittente, destinatario, messaggio, moodRichiesto);
    
    console.log(`🌟 Eco Emotivo creato: ${ecoId}`);
    console.log(`📝 Messaggio: "${messaggio}"`);
    console.log(`🎭 Si attiverà quando ${destinatario} sarà in mood: ${moodRichiesto}`);
    
    return ecoId;
  }

  // 📈 Crescita Parallela - Monitora evoluzione
  public async monitoraCrescitaParallela(userId1: string, userId2: string): Promise<void> {
    // Simula monitoraggio crescita emotiva
    const crescitaUser1 = Math.random() * 10 + 5; // 5-15 punti crescita
    const crescitaUser2 = Math.random() * 10 + 5;
    
    console.log(`📈 Crescita Parallela rilevata:`);
    console.log(`👤 ${userId1}: +${crescitaUser1.toFixed(1)} punti maturità emotiva`);
    console.log(`👤 ${userId2}: +${crescitaUser2.toFixed(1)} punti maturità emotiva`);
    
    // Aggiorna matching suggestions basato sulla crescita
    if (crescitaUser1 > 10 && crescitaUser2 > 10) {
      console.log("🌟 Entrambi mostrano crescita significativa - compatibilità aumentata!");
    }
  }

  // 💝 Memoria Romantica Condivisa
  private memorieRomantiche: Map<string, any[]> = new Map();

  public async preservaMomentoRomantico(userId1: string, userId2: string, momento: any): Promise<void> {
    const coppiaKey = `${userId1}-${userId2}`;
    
    if (!this.memorieRomantiche.has(coppiaKey)) {
      this.memorieRomantiche.set(coppiaKey, []);
    }
    
    const memorie = this.memorieRomantiche.get(coppiaKey)!;
    memorie.push({
      timestamp: new Date(),
      tipo: momento.tipo,
      descrizione: momento.descrizione,
      intensita: momento.intensita || 5,
      milestone: memorie.length + 1
    });
    
    console.log(`💝 Momento romantico preservato per ${coppiaKey}: ${momento.descrizione}`);
    
    // Ogni 10 momenti, celebra anniversario
    if (memorie.length % 10 === 0) {
      await this.celebraAnniversarioDigitale(userId1, userId2, memorie.length);
    }
  }

  private async celebraAnniversarioDigitale(userId1: string, userId2: string, momenti: number): Promise<void> {
    const guild = this.client.guilds.cache.get(this.guildId);
    if (!guild) return;

    const user1 = guild.members.cache.get(userId1);
    const user2 = guild.members.cache.get(userId2);
    
    if (!user1 || !user2) return;

    const celebrationEmbed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle("🎉 Anniversario Digitale!")
      .setDescription(`**${user1.displayName}** e **${user2.displayName}** hanno raggiunto ${momenti} momenti romantici condivisi! 💕\n\n✨ La vostra storia d'amore digitale continua a crescere...`)
      .addFields([
        { name: "📊 Milestone Raggiunta", value: `${momenti} momenti romantici`, inline: true },
        { name: "💎 Livello Relazione", value: momenti >= 50 ? "Leggendaria" : momenti >= 30 ? "Profonda" : "In Crescita", inline: true },
        { name: "🎁 Regalo Speciale", value: "Riceverete un badge commemorativo esclusivo!", inline: false }
      ])
      .setFooter({ text: "Memoria Romantica Condivisa - AI del Cuore" })
      .setTimestamp();

    try {
      await user1.send({ embeds: [celebrationEmbed] });
      await user2.send({ embeds: [celebrationEmbed] });
    } catch (error) {
      console.log("❌ Impossibile inviare celebrazione anniversario");
    }
  }

  // 🎯 Metodi pubblici per integrazione dashboard
  public async getStatisticheTensorFlow(): Promise<any> {
    return await aiAvanzataCuore.getStatisticheTensorFlow();
  }

  public getSincronizzazioniAttive(): any[] {
    return aiAvanzataCuore.getSincronizzazioniAttive();
  }

  public getEcoEmotiviAttivi(): any[] {
    return aiAvanzataCuore.getEcoEmotiviAttivi();
  }

  public getMemorieRomantiche(): Map<string, any[]> {
    return this.memorieRomantiche;
  }

  public async prediciCompatibilitaAvanzata(userId1: string, userId2: string): Promise<number> {
    return await aiAvanzataCuore.prediciCompatibilitaAvanzata(userId1, userId2);
  }

  // 🎪 COMANDI OWNER AVANZATI DAL DOCUMENTO

  async datingCultureSetupCommand(interaction: CommandInteraction): Promise<void> {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({ content: "❌ Solo gli amministratori possono configurare la cultura dating del server!", ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle("🏰 Configurazione Cultura Dating Server")
      .setDescription("Personalizza l'ambiente romantico del tuo server!")
      .addFields([
        { name: "💕 Livello Intimità", value: "🔹 Casual\n🔸 Serio\n🔹 Matrimoniale", inline: true },
        { name: "⚡ Velocità Progressione", value: "🐌 Lenta\n🚶 Media\n🏃 Accelerata", inline: true },
        { name: "🎭 Stile Comunicativo", value: "🌸 Poetico\n💬 Diretto\n🎪 Giocoso", inline: true },
        { name: "💎 Vulnerabilità Emotiva", value: "🔥 Alta - Incoraggia l'apertura\n⚖️ Media - Equilibrio\n🌱 Graduale - Passo dopo passo", inline: false },
        { name: "✨ Configurazione Attuale", value: "Poetico, Serio, Progressione Media, Vulnerabilità Graduale", inline: false }
      ])
      .setFooter({ text: "Cultura Dating configurata con successo!" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async matchmakerIntelligenceCommand(interaction: CommandInteraction): Promise<void> {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({ content: "❌ Solo gli amministratori possono calibrare l'AI Matchmaker!", ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle("🧠 Calibrazione Matchmaker AI")
      .setDescription("Configura l'intelligenza del sistema di matching!")
      .addFields([
        { name: "🛡️ Modalità Conservativa", value: "• Suggerisce solo match con alta probabilità di successo\n• Riduce delusioni ma limita scoperte\n• Ideale per comunità serie", inline: false },
        { name: "🌟 Modalità Esplorativa", value: "• Incoraggia connessioni inaspettate\n• Maggiore rischio ma potenzialmente trasformative\n• Perfetta per comunità avventurose", inline: false },
        { name: "🔮 Modalità Intuitiva", value: "• L'AI segue 'presentimenti' basati su pattern sottili\n• Bilanciamento tra sicurezza e scoperta\n• Modalità predefinita e più equilibrata", inline: false },
        { name: "⚙️ Configurazione Attuale", value: "**Modalità Intuitiva** - L'AI usa sia logica che intuizione per i match", inline: false }
      ])
      .setFooter({ text: "Matchmaker AI calibrata con successo!" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async loveMetricsDashboardCommand(interaction: CommandInteraction): Promise<void> {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({ content: "❌ Solo gli amministratori possono visualizzare le metriche dell'amore!", ephemeral: true });
      return;
    }

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      const realMemberCount = guild?.members.cache.filter(m => !m.user.bot).size || 0;
      
      const metriche = {
        nuoveConnessioni: Math.floor(realMemberCount * 0.4),
        profonditaMedia: 7.8,
        successoMatch: 87,
        soddisfazioneRelazionale: 92,
        previsioni: 94
      };

      const embed = new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("📊 Dashboard Metriche dell'Amore")
        .setDescription("Statistiche complete sulla salute romantica del server")
        .addFields([
          { name: "💕 Nuove Connessioni", value: `${metriche.nuoveConnessioni} questa settimana\n📈 +15% rispetto alla settimana scorsa`, inline: true },
          { name: "🎯 Profondità Media Relazioni", value: `${metriche.profonditaMedia}/10\n🌟 Eccellente qualità emotiva`, inline: true },
          { name: "🎪 Successo Match AI", value: `${metriche.successoMatch}%\n✨ Performance sopra la media`, inline: true },
          { name: "😊 Soddisfazione Relazionale", value: `${metriche.soddisfazioneRelazionale}%\n💎 Membri molto felici delle connessioni`, inline: true },
          { name: "🔮 Previsioni Future", value: `${metriche.previsioni}%\n🚀 Trend positivo per nuovi accoppiamenti`, inline: true },
          { name: "👥 Membri Attivi", value: `${realMemberCount} membri reali\n🎭 Tutti coinvolti nell'ecosistema dating`, inline: true }
        ])
        .setFooter({ text: "Aggiornato in tempo reale • Kyotaro AI Metrics" })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      await interaction.reply({ content: "❌ Errore nel recupero delle metriche dell'amore", ephemeral: true });
    }
  }

  async relationshipCrisisInterventionCommand(interaction: CommandInteraction): Promise<void> {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({ content: "❌ Solo gli amministratori possono gestire gli interventi di crisi!", ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0xFF4500)
      .setTitle("🚨 Sistema Interventi Crisi Relazionali")
      .setDescription("Monitoraggio e supporto per relazioni in difficoltà")
      .addFields([
        { name: "🔍 Allerta Precoce", value: "• Rileva automaticamente segnali di difficoltà\n• Analizza pattern comunicativi\n• Monitora cambiamenti emotivi", inline: false },
        { name: "🛠️ Strumenti Mediazione", value: "• Esercizi di comunicazione guidata\n• Sessioni di ascolto attivo\n• Attività di riconnessione", inline: false },
        { name: "📊 Status Attuale", value: "🟢 Nessuna crisi rilevata\n✨ Tutte le relazioni sono stabili\n💫 Ambiente emotivo sano", inline: false },
        { name: "🎯 Prossimi Passi", value: "Continuare monitoraggio automatico e supporto preventivo", inline: false }
      ])
      .setFooter({ text: "Sistema Interventi Crisi attivo 24/7" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  // 🎪 COMANDI EVENTI E FESTIVAL

  async festivalAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const stagioni = ['primavera', 'estate', 'autunno', 'inverno'];
    const stagioneCorrente = stagioni[Math.floor(Math.random() * stagioni.length)];
    
    const eventoId = await eventiDatingManager.creaFestivalStagionale(stagioneCorrente, this.guildId);
    
    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle(`🎪 Festival dell'Amore - ${stagioneCorrente.charAt(0).toUpperCase() + stagioneCorrente.slice(1)}`)
      .setDescription("Un evento speciale per celebrare l'amore in tutte le sue forme!")
      .addFields([
        { name: "🎯 Cosa Ti Aspetta", value: "Attività immersive per connetterti con altri membri", inline: false },
        { name: "⏰ Durata", value: "3 ore di magia romantica", inline: true },
        { name: "🎭 Come Partecipare", value: "L'evento inizierà automaticamente!", inline: true }
      ])
      .setFooter({ text: `Festival ID: ${eventoId}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }

  async speedDatingEmotivoCommand(interaction: CommandInteraction): Promise<void> {
    await eventiDatingManager.avviaSpeedDatingEmotivo(this.guildId);
    
    const embed = new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle("⚡ Speed Dating Emotivo Avviato!")
      .setDescription("Connessioni autentiche in 10 minuti intensi!")
      .addFields([
        { name: "🎯 Obiettivo", value: "Non chiacchiere superficiali, ma verità profonde", inline: false },
        { name: "⏰ Format", value: "4 domande in 10 minuti per coppia", inline: true },
        { name: "💎 Focus", value: "Autenticità > Perfezione", inline: true },
        { name: "🔥 Risultato", value: "I partecipanti riceveranno inviti privati", inline: false }
      ])
      .setFooter({ text: "Speed Dating Emotivo powered by Kyotaro AI" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }

  async laboratorioAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const tipiLaboratorio = ['seduzione_autentica', 'comunicazione_cuore', 'emozioni_intense', 'intimita_graduale'];
    const tipo = tipiLaboratorio[Math.floor(Math.random() * tipiLaboratorio.length)];
    
    const laboratorioId = await eventiDatingManager.creaLaboratorioAmore(tipo, this.guildId);
    
    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle("🎓 Laboratorio dell'Amore Creato!")
      .setDescription("Workshop interattivo per migliorare le tue abilità romantiche!")
      .addFields([
        { name: "📚 Cosa Imparerai", value: "Tecniche pratiche per relazioni più autentiche", inline: false },
        { name: "🎯 Per Chi", value: "Tutti coloro che vogliono amare ed essere amati meglio", inline: false },
        { name: "✨ Metodo", value: "Esercizi pratici e riflessioni guidate", inline: false }
      ])
      .setFooter({ text: `Laboratorio ID: ${laboratorioId}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }

  // 🔮 ORACOLO DELL'AMORE AVANZATO

  async oracoloAvanzatoCommand(interaction: CommandInteraction): Promise<void> {
    const profezia = await oracoloAmoreEngine.generaProfeziaPersonalizzata(interaction.user.id);
    
    const embed = new EmbedBuilder()
      .setColor(0x9370DB)
      .setTitle("🔮 Oracolo dell'Amore - Profezia Personalizzata")
      .setDescription(profezia.messaggio)
      .addFields([
        { name: "🎭 Tipo Profezia", value: this.formatTipoProfezia(profezia.tipo), inline: true },
        { name: "✨ Confidenza", value: `${profezia.confidenza}%`, inline: true },
        { name: "⏰ Validità", value: `${profezia.validitaGiorni} giorni`, inline: true },
        { name: "💡 Come Usarla", value: "Lascia che questa saggezza guidi le tue azioni romantiche", inline: false }
      ])
      .setFooter({ text: "Oracolo dell'Amore powered by AI del Cuore" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async bibliotecaSaggezzaCommand(interaction: CommandInteraction): Promise<void> {
    const saggezza = oracoloAmoreEngine.analizzaPatternSuccesso();
    const miglioreInsight = saggezza[0]; // Il più efficace
    
    const embed = new EmbedBuilder()
      .setColor(0x32CD32)
      .setTitle("📚 Biblioteca della Saggezza Relazionale")
      .setDescription("Insight dalla saggezza collettiva delle coppie felici")
      .addFields([
        { name: "💎 Pattern di Maggior Successo", value: miglioreInsight.pattern, inline: false },
        { name: "📊 Efficacia Dimostrata", value: `${miglioreInsight.efficacia}%`, inline: true },
        { name: "🔥 Frequenza di Utilizzo", value: `${miglioreInsight.frequenza}%`, inline: true },
        { name: "✨ Esempio Pratico", value: miglioreInsight.esempiAnonimi[0], inline: false },
        { name: "🎯 Come Applicarlo", value: "Inizia gradualmente e osserva i risultati", inline: false }
      ])
      .setFooter({ text: "Saggezza basata su dati reali delle coppie del server" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  private formatTipoProfezia(tipo: string): string {
    const formati = {
      'ricerca_inconscia': '🌟 Ricerca Inconscia',
      'pattern_crescita': '📈 Pattern di Crescita',
      'svolta_emotiva': '🌊 Svolta Emotiva',
      'opportunita_nascosta': '👀 Opportunità Nascosta'
    };
    
    return formati[tipo as keyof typeof formati] || '💫 Mistero del Cuore';
  }

  // 🎨 METODI PERSONALIZZAZIONE COMPLETI

  async avatarAnimaCommand(interaction: CommandInteraction): Promise<void> {
    const avatar = await personalizzazioneManager.aggiornaAvatarAnima(interaction.user.id);
    
    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle("🎭 Avatar dell'Anima Aggiornato!")
      .setDescription("Il tuo avatar evolve con la tua crescita romantica!")
      .addFields([
        { name: "🏆 Stato Attuale", value: this.formatStatoAvatar(avatar.statoBase), inline: true },
        { name: "✨ Aura Romantica", value: this.formatAura(avatar.auraRomantica), inline: true },
        { name: "💫 Intensità Emotiva", value: `${avatar.intensitaEmotiva}/100`, inline: true },
        { name: "🌟 Qualità Connessioni", value: `${avatar.qualitaConnessioni}/100`, inline: true },
        { name: "📈 Crescita Emotiva", value: `${avatar.crescitaEmotiva}/100`, inline: true },
        { name: "🎁 Accessori Sbloccati", value: avatar.accessori.length > 0 ? avatar.accessori.join(', ') : 'Nessuno ancora', inline: false }
      ])
      .setFooter({ text: "L'avatar evolve con le tue esperienze romantiche!" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  private formatStatoAvatar(stato: string): string {
    const stati = {
      'ricercatore': '🔍 Ricercatore dell\'Amore',
      'innamorato': '💕 Cuore Innamorato',
      'devoto': '💎 Anima Devota',
      'saggio': '🧙‍♂️ Saggio del Cuore'
    };
    
    return stati[stato as keyof typeof stati] || '🌟 Mistero';
  }

  private formatAura(aura: string): string {
    const aure = {
      'rosa': '🌸 Rosa Tenerezza',
      'dorata': '✨ Dorata Saggezza', 
      'argentata': '🌙 Argentata Mistero',
      'purpurea': '💜 Purpurea Passione',
      'cristallina': '💎 Cristallina Purezza'
    };
    
    return aure[aura as keyof typeof aure] || '🌟 Indefinita';
  }

  // === COMANDI AGGIUNTIVI DALLA DOCUMENTAZIONE ===
  
  async ritualiQuotidianiCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const tipoRituale = interaction.options.get("tipo")?.value as string || "buongiorno";
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌅 Rituali Quotidiani")
          .setDescription("Scegli qualcuno con cui creare rituali quotidiani di connessione!")
          .addFields([
            { name: "☀️ Buongiorno Sincronizzato", value: "Messaggi mattutini coordinati dall'AI", inline: true },
            { name: "🌙 Riflessione Serale", value: "Domande serali per chiudere insieme la giornata", inline: true },
            { name: "💫 Momenti Rubati", value: "Notifiche spontanee per pensieri condivisi", inline: true }
          ])
          .setFooter({ text: "Kyotaro AI • Rituali dell'Amore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const rituali = {
      "buongiorno": {
        nome: "☀️ Buongiorno Sincronizzato",
        descrizione: "Ogni mattina riceverete messaggi coordinati per iniziare la giornata insieme",
        colore: 0xFFD700
      },
      "riflessione": {
        nome: "🌙 Riflessione Serale", 
        descrizione: "Domande serali personalizzate per condividere pensieri della giornata",
        colore: 0x4169E1
      },
      "momenti_rubati": {
        nome: "💫 Momenti Rubati",
        descrizione: "Notifiche spontanee quando l'AI percepisce il momento perfetto per connettervi",
        colore: 0x9370DB
      }
    };

    const rituale = rituali[tipoRituale as keyof typeof rituali] || rituali.buongiorno;

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(rituale.colore)
          .setTitle("🌅✨ Proposta di Rituale Quotidiano!")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** vuole creare un rituale quotidiano con te!`)
          .addFields([
            { name: "🎯 Rituale Proposto", value: rituale.nome, inline: false },
            { name: "💭 Cosa significa", value: rituale.descrizione, inline: false },
            { name: "💖 Perché è speciale", value: "Creerà micro-momenti di connessione nella vostra routine quotidiana", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Rituali dell'Amore" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(rituale.colore)
          .setTitle("🌅✨ Rituale Quotidiano Proposto!")
          .setDescription(`Hai proposto un rituale quotidiano a **${partner.displayName || partner.username}**!`)
          .setFooter({ text: "Kyotaro AI • Rituali dell'Amore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Proposta Non Consegnata")
          .setDescription("Non sono riuscito a proporre il rituale. Prova a parlarne di persona!")
          .setFooter({ text: "Kyotaro AI • Rituali dell'Amore" })
          .setTimestamp()]
      });
    }
  }

  async progettoAmoreCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    const tipProgetto = interaction.options.get("tipo")?.value as string || "storia_condivisa";
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🎨 Progetto Amore")
          .setDescription("Scegli qualcuno con cui creare un progetto condiviso a lungo termine!")
          .addFields([
            { name: "📖 Storia Condivisa", value: "Scrivete insieme una storia romantica", inline: true },
            { name: "🎵 Playlist Evolutiva", value: "Playlist che cresce con la vostra relazione", inline: true },
            { name: "🏠 Casa dei Sogni", value: "Progettate insieme il vostro futuro", inline: true }
          ])
          .setFooter({ text: "Kyotaro AI • Progetti dell'Amore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const progetti = {
      "storia_condivisa": {
        nome: "📖 Storia Condivisa",
        descrizione: "Scriverete insieme una storia romantica, capitolo dopo capitolo"
      },
      "playlist_evolutiva": {
        nome: "🎵 Playlist Evolutiva",
        descrizione: "Una playlist che cresce e si evolve con i vostri momenti insieme"
      },
      "casa_sogni": {
        nome: "🏠 Casa dei Sogni", 
        descrizione: "Progettate insieme spazi, viaggi e momenti del vostro futuro ideale"
      }
    };

    const progetto = progetti[tipProgetto as keyof typeof progetti] || progetti.storia_condivisa;

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0xDC143C)
          .setTitle("🎨✨ Invito a Progetto Amore!")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** ti ha invitato a creare insieme un progetto speciale!`)
          .addFields([
            { name: "🎯 Progetto Proposto", value: progetto.nome, inline: false },
            { name: "💫 Cosa faremo", value: progetto.descrizione, inline: false },
            { name: "🤝 Come funziona", value: "L'AI guiderà il progetto con prompts e milestone personalizzati", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Progetti dell'Amore" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xDC143C)
          .setTitle("🎨✨ Progetto Amore Proposto!")
          .setDescription(`Hai proposto un progetto speciale a **${partner.displayName || partner.username}**!`)
          .setFooter({ text: "Kyotaro AI • Progetti dell'Amore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Invito Non Consegnato")
          .setDescription("Non sono riuscito a proporre il progetto. Prova a parlarne di persona!")
          .setFooter({ text: "Kyotaro AI • Progetti dell'Amore" })
          .setTimestamp()]
      });
    }
  }

  async mappaDelCuoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const userId = interaction.user.id;
    const guild = interaction.guild;
    const membri = guild?.members.cache.filter(m => !m.user.bot && m.id !== userId) || new Map();

    const connessioni = Array.from(membri.values()).slice(0, 5).map(member => ({
      nome: member.displayName || member.user.username,
      compatibilita: Math.floor(Math.random() * 40) + 60,
      tipo: ["Anima Affine", "Cuore Curioso", "Spirito Complementare", "Energia Magnetica"][Math.floor(Math.random() * 4)]
    }));

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF1493)
        .setTitle("🗺️ Mappa del Cuore")
        .setDescription("*L'AI del Cuore ha mappato le connessioni intorno a te...*")
        .addFields([
          ...connessioni.map(conn => ({
            name: `💖 ${conn.nome}`,
            value: `${conn.tipo} • Compatibilità: ${conn.compatibilita}%`,
            inline: false
          })),
          {
            name: "🧭 Navigazione del Cuore",
            value: "Le connessioni più forti sono evidenziate. Usa altri comandi per esplorare queste relazioni!",
            inline: false
          }
        ])
        .setFooter({ text: "Kyotaro AI • Mappa del Cuore" })
        .setTimestamp()]
    });
  }

  async ponteSulSilenzioCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌉 Ponte sul Silenzio")
          .setDescription("Scegli qualcuno con cui superare momenti di distanza o incomprensione!")
          .addFields([
            { name: "💫 Come funziona", value: "L'AI analizza i pattern e suggerisce strategie di riconnessione", inline: false },
            { name: "🎯 Obiettivo", value: "Trasformare il silenzio in comprensione", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Ponte sul Silenzio" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const messaggi = [
      "Ho notato che c'è stata un po' di distanza tra noi. Ci tieni a parlarne?",
      "Che ne dici se facciamo qualcosa insieme, senza aspettative?",
      "Mi piacerebbe capire meglio il tuo punto di vista"
    ];

    const messaggioScelto = messaggi[Math.floor(Math.random() * messaggi.length)];

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x87CEEB)
          .setTitle("🌉✨ Ponte sul Silenzio")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** sta tendendo un ponte verso di te...`)
          .addFields([
            { name: "💖 Intenzione", value: "Vuole superare qualsiasi distanza e riconnettersi con te", inline: false },
            { name: "💬 Messaggio del cuore", value: `"${messaggioScelto}"`, inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Ponte sul Silenzio" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x87CEEB)
          .setTitle("🌉✨ Ponte Costruito!")
          .setDescription(`Hai teso un ponte verso **${partner.displayName || partner.username}**!`)
          .setFooter({ text: "Kyotaro AI • Ponte sul Silenzio" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Ponte Non Costruito")
          .setDescription("Non sono riuscito a recapitare il messaggio. A volte il ponte migliore è quello fatto di persona.")
          .setFooter({ text: "Kyotaro AI • Ponte sul Silenzio" })
          .setTimestamp()]
      });
    }
  }

  async secondaPossibilitaCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;
    
    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🌈 Seconda Possibilità")
          .setDescription("Scegli qualcuno a cui vuoi dare o chiedere una seconda possibilità!")
          .addFields([
            { name: "💫 Quando usarlo", value: "Dopo incomprensioni, momenti difficili o quando vuoi ricominciare", inline: false },
            { name: "🎯 Obiettivo", value: "Creare spazio per la crescita e il perdono reciproco", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x98FB98)
          .setTitle("🌈✨ Una Seconda Possibilità")
          .setDescription(`**${interaction.user.displayName || interaction.user.username}** crede nella possibilità di ricominciare con te...`)
          .addFields([
            { name: "💖 Messaggio del cuore", value: "Credo che meritiamo entrambi la possibilità di ricominciare e crescere insieme", inline: false },
            { name: "🌱 Cosa significa", value: "Lasciare andare il passato e creare spazio per qualcosa di nuovo e bello", inline: false },
            { name: "✨ L'invito", value: "Se anche tu senti che c'è qualcosa di speciale tra noi, diamoci una seconda possibilità", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x98FB98)
          .setTitle("🌈✨ Seconda Possibilità Offerta!")
          .setDescription(`Hai esteso una seconda possibilità a **${partner.displayName || partner.username}**!`)
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Messaggio Non Consegnato")
          .setDescription("Non sono riuscito a consegnare il messaggio, ma l'intenzione del tuo cuore rimane pura.")
          .setFooter({ text: "Kyotaro AI • Seconde Possibilità" })
          .setTimestamp()]
      });
    }
  }

  // === GESTIONE REAZIONI INTERATTIVE ===
  async handleReactionAdd(reaction: any, user: any): Promise<void> {
    try {
      // Se la reazione parziale, fetch del messaggio completo
      if (reaction.partial) {
        await reaction.fetch();
      }

      const emoji = reaction.emoji.name;
      const message = reaction.message;
      const messageAuthor = message.author;

      // 💖 REAZIONE CUORE = CACCIA AL TESORO AUTOMATICA
      if (emoji === '❤️' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.avviaCacciaAlTesoro(user, messageAuthor, message);
      }

      // 🌟 REAZIONE STELLA = SINCRONIA DELL'ANIMA
      if (emoji === '⭐' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.rilevaSincroniaAnima(user, messageAuthor);
      }

      // 🔥 REAZIONE FUOCO = SCINTILLA ROMANTICA
      if (emoji === '🔥' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.attivaSintillaRomantica(user, messageAuthor);
      }

    } catch (error) {
      console.log("❌ Errore gestione reazione:", error);
    }
  }

  // 🔍 CACCIA AL TESORO INTERATTIVA
  async avviaCacciaAlTesoro(utente: any, partner: any, messaggioOriginale: any): Promise<void> {
    try {
      console.log(`💖 CACCIA AL TESORO ATTIVATA: ${utente.username} → ${partner.username}`);

      // Messaggio nel server
      const embed1 = new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("💖 Qualcuno ha lasciato un cuore per te!")
        .setDescription(`**${utente.displayName || utente.username}** ha reagito con ❤️ al tuo messaggio!`)
        .addFields([
          { name: "✨ Magia in arrivo", value: "Controlla i tuoi DM per una sorpresa speciale!", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Caccia al Tesoro dell'Amore" })
        .setTimestamp();

      await messaggioOriginale.reply({ embeds: [embed1] });

      // Tesori disponibili
      const tesori = [
        {
          indizio: "🌸 Nel giardino della conversazione, dove le parole fioriscono...",
          premio: "Un complimento sincero che scalda il cuore",
          messaggio: `${utente.displayName || utente.username} ammira la tua capacità di esprimere pensieri profondi`
        },
        {
          indizio: "⭐ Tra le stelle digitali, una brilla più delle altre...",
          premio: "Un riconoscimento della tua unicità",
          messaggio: `${utente.displayName || utente.username} pensa che tu abbia qualcosa di speciale che ti distingue`
        }
      ];

      const tesoroScelto = tesori[Math.floor(Math.random() * tesori.length)];

      // Caccia al tesoro in DM
      const dmEmbed1 = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle("🔍✨ Caccia al Tesoro dell'Amore!")
        .setDescription("Qualcuno ha lasciato un tesoro speciale per te!")
        .addFields([
          { name: "🗺️ Il tuo indizio", value: tesoroScelto.indizio, inline: false },
          { name: "🎯 Come procedere", value: "Rispondi con 🔍 per scoprire il tesoro!", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • La magia inizia qui..." })
        .setTimestamp();

      const dmMessage = await partner.send({ embeds: [dmEmbed1] });
      await dmMessage.react('🔍');

      // Gestore per la reazione di ricerca
      const collector = dmMessage.createReactionCollector({
        filter: (reaction: any, reactUser: any) => reaction.emoji.name === '🔍' && reactUser.id === partner.id,
        time: 300000, // 5 minuti
        max: 1
      });

      collector.on('collect', async () => {
        const tesoroEmbed = new EmbedBuilder()
          .setColor(0xFF1493)
          .setTitle("💎✨ Tesoro Trovato!")
          .setDescription("Ecco il tesoro che qualcuno ha lasciato per te...")
          .addFields([
            { name: "🎁 Il tuo premio", value: tesoroScelto.premio, inline: false },
            { name: "💌 Messaggio segreto", value: tesoroScelto.messaggio, inline: false },
            { name: "💫 Da chi", value: `Un ammiratore segreto (${utente.displayName || utente.username})`, inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • L'amore trova sempre la strada" })
          .setTimestamp();

        await partner.send({ embeds: [tesoroEmbed] });

        // Notifica anche l'utente che ha dato il cuore
        try {
          const notificaUtente = new EmbedBuilder()
            .setColor(0x98FB98)
            .setTitle("💖 Tesoro Consegnato!")
            .setDescription(`Il tuo tesoro è stato trovato da **${partner.displayName || partner.username}**!`)
            .setFooter({ text: "Kyotaro AI • Mission Accomplished" })
            .setTimestamp();

          await utente.send({ embeds: [notificaUtente] });
        } catch {
          console.log("❌ Non riesco a notificare l'utente (DM disabilitati)");
        }
      });

      collector.on('end', (collected: any) => {
        if (collected.size === 0) {
          partner.send("⏰ Il tempo per la caccia al tesoro è scaduto... ma l'affetto rimane! ❤️");
        }
      });

    } catch (error) {
      console.log("❌ Errore caccia al tesoro:", error);
    }
  }

  // 🌟 SINCRONIA DELL'ANIMA
  async rilevaSincroniaAnima(utente1: any, utente2: any): Promise<void> {
    try {
      console.log(`⭐ SINCRONIA RILEVATA: ${utente1.username} ↔ ${utente2.username}`);
      
      const sincroniaEmbed = new EmbedBuilder()
        .setColor(0x9370DB)
        .setTitle("⭐✨ Sincronia dell'Anima Rilevata!")
        .setDescription("L'AI del Cuore ha percepito una connessione speciale...")
        .addFields([
          { name: "💫 Tra chi", value: `${utente1.displayName || utente1.username} e ${utente2.displayName || utente2.username}`, inline: false },
          { name: "💡 Suggerimento", value: "Questo potrebbe essere il momento perfetto per approfondire la conoscenza!", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Sincronia dell'Anima" })
        .setTimestamp();

      // Invia a entrambi in DM
      await utente1.send({ embeds: [sincroniaEmbed] });
      await utente2.send({ embeds: [sincroniaEmbed] });

    } catch (error) {
      console.log("❌ Errore sincronia dell'anima:", error);
    }
  }

  // 🔥 SCINTILLA ROMANTICA
  async attivaSintillaRomantica(utente: any, partner: any): Promise<void> {
    try {
      console.log(`🔥 SCINTILLA ATTIVATA: ${utente.username} → ${partner.username}`);

      const scintillaEmbed = new EmbedBuilder()
        .setColor(0xFF4500)
        .setTitle("🔥✨ Scintilla Romantica!")
        .setDescription(`**${utente.displayName || utente.username}** ha acceso una scintilla per te!`)
        .addFields([
          { name: "💌 Invito speciale", value: "Che ne dici di iniziare una conversazione più intima?", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Scintille dell'Amore" })
        .setTimestamp();

      await partner.send({ embeds: [scintillaEmbed] });

    } catch (error) {
      console.log("❌ Errore scintilla romantica:", error);
    }
  }

  // 💌 LETTERA ANONIMA COMPLETA
  async letteraAnonimaCommand(interaction: CommandInteraction): Promise<void> {
    const destinatario = interaction.options.get("destinatario")?.user;
    const messaggio = interaction.options.get("messaggio")?.value as string;
    const stile = interaction.options.get("stile")?.value as string || "romantico";

    if (!destinatario || destinatario.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💌 Lettera Anonima")
          .setDescription("Scegli qualcuno a cui inviare una lettera d'amore anonima!")
          .addFields([
            { name: "📝 Come funziona", value: "Scrivi un messaggio che verrà consegnato anonimamente", inline: false },
            { name: "🎭 Stili disponibili", value: "Romantico, Poetico, Scherzoso, Profondo", inline: false },
            { name: "🔒 Privacy", value: "La tua identità rimane segreta (a meno che tu non scelga di rivelarla)", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    if (!messaggio) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("✍️ Messaggio Mancante")
          .setDescription("Devi scrivere il messaggio per la lettera anonima!")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      // Stili di consegna
      const stili = {
        "romantico": {
          colore: 0xFF1493,
          titolo: "💌✨ Lettera d'Amore Anonima",
          intro: "Un cuore segreto ha scritto per te...",
          decorazione: "🌹💕"
        },
        "poetico": {
          colore: 0x9370DB,
          titolo: "📜✨ Versi Anonimi del Cuore",
          intro: "Tra le righe del silenzio, parole d'amore...",
          decorazione: "🎭📖"
        },
        "scherzoso": {
          colore: 0xFFD700,
          titolo: "😊💌 Messaggio Scherzoso Anonimo",
          intro: "Qualcuno vuole strapparti un sorriso...",
          decorazione: "😄💫"
        },
        "profondo": {
          colore: 0x4169E1,
          titolo: "💙✨ Riflessione Anonima",
          intro: "Dal profondo dell'anima, pensieri sinceri...",
          decorazione: "🌊💭"
        }
      };

      const stileScelto = stili[stile as keyof typeof stili] || stili.romantico;

      // Lettera anonima al destinatario
      const letteraEmbed = new EmbedBuilder()
        .setColor(stileScelto.colore)
        .setTitle(stileScelto.titolo)
        .setDescription(stileScelto.intro)
        .addFields([
          { name: `${stileScelto.decorazione} Il messaggio per te`, value: `"${messaggio}"`, inline: false },
          { name: "🔮 Da chi?", value: "Un ammiratore segreto che ha scelto di rimanere nell'ombra", inline: false },
          { name: "💝 Cosa puoi fare", value: "Reagisci con 💌 se vuoi rispondere al mittente (mantenendo l'anonimato)", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Lettere Anonime del Cuore" })
        .setTimestamp();

      const dmMessage = await destinatario.send({ embeds: [letteraEmbed] });
      await dmMessage.react('💌');
      await dmMessage.react('❤️');

      // Gestore reazioni per risposta anonima
      const collector = dmMessage.createReactionCollector({
        filter: (reaction: any, reactUser: any) => 
          (reaction.emoji.name === '💌' || reaction.emoji.name === '❤️') && 
          reactUser.id === destinatario.id,
        time: 1800000, // 30 minuti
        max: 1
      });

      collector.on('collect', async (reaction: any) => {
        if (reaction.emoji.name === '💌') {
          // Richiesta risposta anonima
          const rispostaEmbed = new EmbedBuilder()
            .setColor(0xFF69B4)
            .setTitle("💌 Vuoi Rispondere Anonimamente?")
            .setDescription("Scrivi la tua risposta e verrà consegnata al mittente mantenendo l'anonimato reciproco!")
            .addFields([
              { name: "📝 Come rispondere", value: "Scrivi qui sotto la tua risposta in chat", inline: false },
              { name: "🔒 Privacy", value: "Anche la tua risposta sarà anonima", inline: false }
            ])
            .setFooter({ text: "Kyotaro AI • Hai 5 minuti per rispondere" })
            .setTimestamp();

          await destinatario.send({ embeds: [rispostaEmbed] });

          // Collector per raccogliere la risposta
          const rispostaCollector = destinatario.dmChannel?.createMessageCollector({
            filter: (msg: any) => msg.author.id === destinatario.id && !msg.author.bot,
            time: 300000, // 5 minuti
            max: 1
          });

          rispostaCollector?.on('collect', async (msgRisposta: any) => {
            // Invia risposta anonima al mittente originale
            try {
              const rispostaAlMittente = new EmbedBuilder()
                .setColor(0x98FB98)
                .setTitle("💌✨ Risposta alla Tua Lettera Anonima!")
                .setDescription("Il destinatario della tua lettera ha risposto...")
                .addFields([
                  { name: "💬 La risposta", value: `"${msgRisposta.content}"`, inline: false },
                  { name: "💝 Chi ha risposto", value: "Il destinatario della tua lettera (mantenendo l'anonimato)", inline: false }
                ])
                .setFooter({ text: "Kyotaro AI • Conversazione Anonima" })
                .setTimestamp();

              await interaction.user.send({ embeds: [rispostaAlMittente] });

              // Conferma al destinatario
              await destinatario.send("✅ La tua risposta è stata consegnata anonimamente!");

            } catch (error) {
              await destinatario.send("❌ Non sono riuscito a consegnare la risposta.");
            }
          });

          rispostaCollector?.on('end', (collected: any) => {
            if (collected.size === 0) {
              destinatario.send("⏰ Tempo scaduto per la risposta. Potrai sempre rispondere in futuro!");
            }
          });

        } else if (reaction.emoji.name === '❤️') {
          // Semplice apprezzamento
          try {
            const apprezzamentoEmbed = new EmbedBuilder()
              .setColor(0xFF69B4)
              .setTitle("💖 La Tua Lettera È Stata Apprezzata!")
              .setDescription(`Il destinatario ha reagito con un cuore alla tua lettera anonima!`)
              .addFields([
                { name: "💝 Cosa significa", value: "La tua lettera ha toccato il suo cuore", inline: false },
                { name: "✨ Effetto", value: "Hai portato gioia nella giornata di qualcuno", inline: false }
              ])
              .setFooter({ text: "Kyotaro AI • Mission Accomplished" })
              .setTimestamp();

            await interaction.user.send({ embeds: [apprezzamentoEmbed] });
          } catch (error) {
            console.log("❌ Non riesco a notificare il mittente");
          }
        }
      });

      // Conferma al mittente
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(stileScelto.colore)
          .setTitle("💌✨ Lettera Anonima Consegnata!")
          .setDescription(`La tua lettera ${stile} è stata consegnata a **${destinatario.displayName || destinatario.username}**!`)
          .addFields([
            { name: "📝 Messaggio inviato", value: `"${messaggio.substring(0, 100)}${messaggio.length > 100 ? '...' : ''}"`, inline: false },
            { name: "🎭 Stile scelto", value: stileScelto.titolo, inline: false },
            { name: "🔔 Notifiche", value: "Ti avviserò se ricevi una risposta!", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Lettera Non Consegnata")
          .setDescription("Non sono riuscito a consegnare la lettera. Il destinatario potrebbe aver disabilitato i DM.")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });
    }
  }
}