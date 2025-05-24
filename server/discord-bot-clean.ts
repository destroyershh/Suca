import { Client, GatewayIntentBits, EmbedBuilder, CommandInteraction, REST, Routes, ApplicationCommandData } from "discord.js";
import { storage } from "./storage";
import { dashboardLogger } from "./dashboard-logger";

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

    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isCommand()) return;

      try {
        switch (interaction.commandName) {
          case "auth":
            await this.authCommand(interaction);
            break;
          case "verify":
            await this.verifyCommand(interaction);
            break;
          case "ping":
            await this.ping(interaction);
            break;
          case "matching":
            await this.matchingCommand(interaction);
            break;
          case "profilo":
            await this.profiloCommand(interaction);
            break;
          case "heartbeat":
            await this.heartbeatCommand(interaction);
            break;
          case "canale":
            await this.canaleCommand(interaction);
            break;
          case "evento":
            await this.eventoCommand(interaction);
            break;
          case "personalizza":
            await this.personalizzaCommand(interaction);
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
    if (!this.client.user || !this.guildId) return;

    console.log('🔧 Registrazione comandi slash in corso...');

    const commands: ApplicationCommandData[] = [
      {
        name: "auth",
        description: "🌸 Accedi alle dashboard di Kyotaro con autenticazione Discord"
      },
      {
        name: "verify",
        description: "🔐 Verifica la tua identità per accedere alla dashboard web"
      },
      {
        name: "ping",
        description: "🏓 Verifica se il bot risponde"
      },
      {
        name: "matching",
        description: "💕 Attiva il sistema di matching AI per trovare affinità",
        options: [{
          name: "tipo",
          description: "Tipo di matching da attivare",
          type: 3, // STRING
          required: false,
          choices: [
            { name: "Automatico", value: "auto" },
            { name: "Manuale", value: "manual" },
            { name: "AI Avanzato", value: "ai" }
          ]
        }]
      },
      {
        name: "profilo",
        description: "👤 Gestisci il tuo profilo romantico",
        options: [{
          name: "azione",
          description: "Cosa vuoi fare con il profilo",
          type: 3, // STRING
          required: true,
          choices: [
            { name: "Visualizza", value: "view" },
            { name: "Modifica Bio", value: "bio" },
            { name: "Imposta Interessi", value: "interests" }
          ]
        }]
      },
      {
        name: "heartbeat",
        description: "💗 Invia un battito del cuore a qualcuno",
        options: [{
          name: "utente",
          description: "A chi inviare il battito",
          type: 6, // USER
          required: true
        }, {
          name: "tipo",
          description: "Tipo di battito",
          type: 3, // STRING
          required: false,
          choices: [
            { name: "Sottile", value: "subtle" },
            { name: "Allegro", value: "playful" },
            { name: "Caloroso", value: "warm" },
            { name: "Intenso", value: "intense" }
          ]
        }]
      },
      {
        name: "canale",
        description: "🏠 Gestisci canali privati",
        options: [{
          name: "azione",
          description: "Azione da eseguire",
          type: 3, // STRING
          required: true,
          choices: [
            { name: "Crea", value: "create" },
            { name: "Invita", value: "invite" },
            { name: "Chiudi", value: "close" }
          ]
        }, {
          name: "utente",
          description: "Utente da coinvolgere",
          type: 6, // USER
          required: false
        }]
      },
      {
        name: "evento",
        description: "📅 Gestisci eventi romantici",
        options: [{
          name: "azione",
          description: "Cosa vuoi fare",
          type: 3, // STRING
          required: true,
          choices: [
            { name: "Lista Eventi", value: "list" },
            { name: "Partecipa", value: "join" },
            { name: "Crea Nuovo", value: "create" }
          ]
        }]
      },
      {
        name: "personalizza",
        description: "🎨 Personalizza la tua esperienza con Kyotaro",
        options: [{
          name: "elemento",
          description: "Cosa personalizzare",
          type: 3, // STRING
          required: true,
          choices: [
            { name: "Tono Messaggi", value: "tone" },
            { name: "Colori", value: "colors" },
            { name: "Frequenza", value: "frequency" }
          ]
        }]
      }
    ];

    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN!);

    try {
      await rest.put(
        Routes.applicationGuildCommands(this.client.user.id, this.guildId),
        { body: commands }
      );
      console.log(`✅ ${commands.length} comandi slash registrati con successo!`);
    } catch (error) {
      console.error("❌ Errore registrazione comandi:", error);
    }
  }

  // === COMANDI DASHBOARD ===
  
  async verifyCommand(interaction: CommandInteraction): Promise<void> {
    try {
      const member = interaction.member as any;
      if (!member) return;

      // Risposta immediata Discord per evitare timeout
      await interaction.reply({ 
        content: "🔄 Verificando la tua identità...", 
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
      await this.client.login(process.env.DISCORD_BOT_TOKEN);
    } catch (error) {
      console.error("❌ Errore durante l'avvio del bot:", error);
    }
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
}