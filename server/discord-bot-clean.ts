import { Client, GatewayIntentBits, EmbedBuilder, CommandInteraction, REST, Routes, ApplicationCommandData } from "discord.js";
import { storage } from "./storage";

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
          case "dashboard_user":
            await this.dashboardUser(interaction);
            break;
          case "dashboard_staff":
            await this.dashboardStaff(interaction);
            break;
          case "dashboard_accesso":
            await this.dashboardAccesso(interaction);
            break;
          case "ping":
            await this.ping(interaction);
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

    const commands: ApplicationCommandData[] = [
      {
        name: "dashboard_user",
        description: "🌸 Accedi alla tua dashboard personale di Kyotaro"
      },
      {
        name: "dashboard_staff",
        description: "🛡️ Accedi al pannello di controllo staff (solo per moderatori)"
      },
      {
        name: "dashboard_accesso",
        description: "🔍 Verifica i tuoi livelli di accesso alle dashboard"
      },
      {
        name: "ping",
        description: "🏓 Verifica se il bot risponde"
      }
    ];

    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN!);

    try {
      await rest.put(
        Routes.applicationGuildCommands(this.client.user.id, this.guildId),
        { body: commands }
      );
    } catch (error) {
      console.error("❌ Errore registrazione comandi:", error);
    }
  }

  // === COMANDI DASHBOARD ===
  
  async dashboardUser(interaction: CommandInteraction): Promise<void> {
    const userId = interaction.user.id;
    const guildId = interaction.guildId;
    
    // Registra l'utente se non esiste
    let user = await storage.getUserByDiscordId(userId);
    if (!user) {
      user = await storage.createUser({
        discordId: userId,
        username: interaction.user.username,
        guildId: guildId || "",
        affinityLevel: 0,
        emotionalState: "neutrale",
        interests: [],
        personality: "equilibrato",
        lastActive: new Date(),
        isStaff: false
      });
    }

    const embed = new EmbedBuilder()
      .setColor(0xFF6B9D)
      .setTitle("🌸 Dashboard Personale di Kyotaro")
      .setDescription(`Ciao ${interaction.user.username}! Accedi alla tua dashboard personale per esplorare tutte le funzionalità di Kyotaro.`)
      .addFields(
        {
          name: "🔗 Link Dashboard",
          value: `[Clicca qui per accedere](${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:3000'}/user?userId=${userId})`,
          inline: false
        },
        {
          name: "📊 Le tue sezioni",
          value: "• **Panoramica** - Il tuo stato generale\n• **Profilo** - Personalizza la tua esperienza\n• **Spettro Emozionale** - Analisi AI delle tue emozioni\n• **Match** - Scopri le affinità\n• **Momenti Condivisi** - I tuoi ricordi speciali\n• **Obiettivi** - Traguardi e progressi",
          inline: false
        }
      )
      .setFooter({ text: "🌸 Kyotaro Dashboard • La tua esperienza romantica personalizzata" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async dashboardStaff(interaction: CommandInteraction): Promise<void> {
    const member = interaction.guild?.members.cache.get(interaction.user.id);
    if (!member) {
      await interaction.reply({ content: "❌ Errore nel rilevare i tuoi ruoli", ephemeral: true });
      return;
    }

    const roles = member.roles.cache.map(role => role.name.toLowerCase());
    const isStaff = roles.some(role => 
      ['owner', 'admin', 'administrator', 'moderatore', 'mod'].includes(role)
    ) || member.permissions.has("ManageMessages") || 
       member.permissions.has("Administrator") ||
       member.id === interaction.guild?.ownerId;

    if (!isStaff) {
      const embed = new EmbedBuilder()
        .setColor(0xFF4444)
        .setTitle("🚫 Accesso Negato")
        .setDescription("Non hai i permessi necessari per accedere alla dashboard staff.")
        .addFields({
          name: "Ruoli Richiesti",
          value: "• @Owner\n• @Admin\n• @Moderatore\n• Permesso `Gestisci Messaggi`",
          inline: false
        })
        .setFooter({ text: "🛡️ Sistema di Sicurezza Kyotaro" })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x4A90E2)
      .setTitle("🛡️ Dashboard Staff di Kyotaro")
      .setDescription(`Benvenuto ${interaction.user.username}! Accedi al pannello di controllo per la gestione del server.`)
      .addFields(
        {
          name: "🔗 Link Dashboard Staff",
          value: `[Clicca qui per accedere](${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:3000'}/staff?userId=${interaction.user.id})`,
          inline: false
        },
        {
          name: "⚙️ Sezioni Disponibili",
          value: "• **Analytics** - Statistiche e metriche del server\n• **Moderazione** - Strumenti di gestione utenti\n• **Affinità** - Gestione match e relazioni\n• **Permessi** - Configurazione accessi (Owner)\n• **Funzioni Avanzate** - Strumenti avanzati (Owner)",
          inline: false
        }
      )
      .setFooter({ text: "🛡️ Kyotaro Staff Panel • Gestione professionale del server" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }

  async dashboardAccesso(interaction: CommandInteraction): Promise<void> {
    const member = interaction.guild?.members.cache.get(interaction.user.id);
    const isOwner = member?.permissions.has("Administrator");
    const isStaff = member?.permissions.has("ManageMessages") || 
                   member?.roles.cache.some(role => 
                     ["admin", "moderator", "mod", "staff"].some(name => 
                       role.name.toLowerCase().includes(name)
                     )
                   );

    const embed = new EmbedBuilder()
      .setColor(0x7B68EE)
      .setTitle("🔍 Verifica Livelli di Accesso")
      .setDescription(`Ecco i tuoi livelli di accesso alle dashboard di Kyotaro:`)
      .addFields(
        {
          name: "🌸 Dashboard Utente",
          value: "✅ **Accesso Consentito**\nDisponibile per tutti gli utenti",
          inline: true
        },
        {
          name: "🛡️ Dashboard Staff",
          value: isStaff ? "✅ **Accesso Consentito**\nHai i permessi staff" : "❌ **Accesso Negato**\nPermessi staff richiesti",
          inline: true
        },
        {
          name: "👑 Funzioni Owner",
          value: isOwner ? "✅ **Accesso Consentito**\nHai permessi di amministratore" : "❌ **Accesso Limitato**\nSolo per amministratori",
          inline: true
        }
      )
      .addFields({
        name: "📋 I tuoi ruoli",
        value: member?.roles.cache.map(role => role.name).join(", ") || "Nessun ruolo specifico",
        inline: false
      })
      .setFooter({ text: "🔍 Sistema di Verifica Accessi Kyotaro" })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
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