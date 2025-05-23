import { Client, GatewayIntentBits, EmbedBuilder, ChannelType, PermissionFlagsBits } from "discord.js";
import { storage } from "./storage";

export class KyotaroBot {
  private client: Client;
  private guildId: string | null = null;

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
      ],
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.client.on("ready", async () => {
      console.log(`🌸 Kyotaro Bot è online come ${this.client.user?.tag}!`);
      
      // Configura comandi per tutti i server esistenti
      const guilds = Array.from(this.client.guilds.cache.values());
      for (const guild of guilds) {
        this.guildId = guild.id;
        console.log(`🎌 Configurando server esistente: ${guild.name}`);
        await this.setupServer(guild.id);
        await this.setupSlashCommands();
      }
      
      this.startPeriodicTasks();
    });

    this.client.on("guildCreate", async (guild) => {
      console.log(`🎌 Aggiunto al server: ${guild.name}`);
      await this.setupServer(guild.id);
      await this.setupSlashCommands();
    });

    this.client.on("messageCreate", async (message) => {
      if (message.author.bot) return;
      
      // Analisi comportamentale avanzata
      await this.trackAdvancedInteraction(message.author.id, "message", {
        channelId: message.channel.id,
        content: message.content,
        wordCount: message.content.split(" ").length,
        timeOfDay: new Date().getHours(),
        mentions: message.mentions.users.size,
        hasLinks: message.content.includes("http"),
        sentiment: this.analyzeSentiment(message.content)
      });
    });

    this.client.on("messageReactionAdd", async (reaction, user) => {
      if (user.bot) return;
      
      const targetUserId = reaction.message.author?.id;
      const reactionType = reaction.emoji.name;
      
      // Traccia affinità tramite reazioni
      await this.trackAdvancedInteraction(user.id, "reaction", {
        channelId: reaction.message.channel.id,
        targetUserId,
        reactionType,
        messageAge: Date.now() - (reaction.message.createdTimestamp || 0),
        isPositiveReaction: this.isPositiveReaction(reactionType || "")
      });
      
      // Aggiorna affinità in tempo reale
      if (targetUserId && targetUserId !== user.id) {
        await this.updateAffinityScore(user.id, targetUserId, "reaction");
      }
    });

    this.client.on("voiceStateUpdate", async (oldState, newState) => {
      if (newState.member?.user.bot) return;
      
      if (oldState.channelId !== newState.channelId) {
        if (newState.channelId) {
          await this.trackAdvancedInteraction(newState.member?.user.id || "", "voice_join", {
            channelId: newState.channelId,
            timeOfDay: new Date().getHours(),
            channelMemberCount: newState.channel?.members.size || 0
          });
        }
      }
    });

    // Gestione comandi slash
    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isChatInputCommand()) return;
      
      try {
        await this.handleSlashCommand(interaction);
      } catch (error) {
        console.error("Errore comando slash:", error);
        await interaction.reply({ 
          content: "Ops! Qualcosa è andato storto... 😅", 
          ephemeral: true 
        });
      }
    });
  }

  private async setupServer(guildId: string) {
    this.guildId = guildId;
    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    // Store server info (only if not exists)
    const existingServer = await storage.getServerByDiscordId(guildId);
    if (!existingServer) {
      await storage.createServer({
        discordId: guildId,
        name: guild.name,
        ownerId: guild.ownerId,
      });
    }

    // Create main channels if they don't exist
    await this.createMainChannels(guild);
    
    // Setup roles
    await this.setupRoles(guild);
  }

  private async createMainChannels(guild: any) {
    const channels = [
      { name: "confessioni-silenti", emoji: "💕" },
      { name: "l-angolo-dello-sguardo", emoji: "👀" },
      { name: "scambio-di-libri", emoji: "📚" },
      { name: "sfide-quotidiane", emoji: "🎯" },
    ];

    for (const channelInfo of channels) {
      const existingChannel = guild.channels.cache.find((ch: any) => 
        ch.name === channelInfo.name
      );

      if (!existingChannel) {
        await guild.channels.create({
          name: channelInfo.name,
          type: ChannelType.GuildText,
          topic: `Canale gestito da Kyotaro Bot ${channelInfo.emoji}`,
        });
      }
    }
  }

  private async setupRoles(guild: any) {
    const roles = [
      { name: "Osservatore Silente", color: "#99AAB5" },
      { name: "Amico Inatteso", color: "#FFA500" },
      { name: "Connessione Profonda", color: "#FF7B7B" },
    ];

    for (const roleInfo of roles) {
      const existingRole = guild.roles.cache.find((role: any) => 
        role.name === roleInfo.name
      );

      if (!existingRole) {
        await guild.roles.create({
          name: roleInfo.name,
          color: roleInfo.color,
          reason: "Ruoli dinamici di Kyotaro Bot",
        });
      }
    }
  }

  private async trackInteraction(userId: string, type: string, metadata: any) {
    if (!this.guildId) return;

    try {
      // Get or create user
      let user = await storage.getUserByDiscordId(userId);
      if (!user) {
        const discordUser = await this.client.users.fetch(userId);
        user = await storage.createUser({
          discordId: userId,
          username: discordUser.username,
          displayName: discordUser.displayName || discordUser.username,
          avatar: discordUser.avatar,
        });
      }

      // Get server
      const server = await storage.getServerByDiscordId(this.guildId);
      if (!server) return;

      // Track interaction
      await storage.createInteraction({
        userId: user.id,
        serverId: server.id,
        type,
        channelId: metadata.channelId,
        targetUserId: metadata.targetUserId ? await this.getUserIdByDiscord(metadata.targetUserId) : undefined,
        content: metadata.content,
        metadata,
      });

      // Update user role based on activity
      await this.updateUserRole(user.id);
    } catch (error) {
      console.error("Errore nel tracciamento interazione:", error);
    }
  }

  private async getUserIdByDiscord(discordId: string): Promise<number | undefined> {
    const user = await storage.getUserByDiscordId(discordId);
    return user?.id;
  }

  private async updateUserRole(userId: number) {
    const interactionCount = await storage.getUserInteractionCount(userId);
    const affinityCount = await storage.getUserAffinityCount(userId);

    let newRole = "Osservatore Silente";
    
    if (affinityCount >= 3) {
      newRole = "Connessione Profonda";
    } else if (interactionCount >= 20) {
      newRole = "Amico Inatteso";
    }

    await storage.updateUserRole(userId, newRole);

    // Update Discord role
    if (this.guildId) {
      await this.updateDiscordRole(userId, newRole);
    }
  }

  private async updateDiscordRole(userId: number, roleName: string) {
    try {
      const user = await storage.getUser(userId);
      if (!user) return;

      const guild = this.client.guilds.cache.get(this.guildId!);
      if (!guild) return;

      const member = await guild.members.fetch(user.discordId);
      const role = guild.roles.cache.find(r => r.name === roleName);

      if (member && role) {
        // Remove old roles
        const oldRoles = member.roles.cache.filter(r => 
          ["Osservatore Silente", "Amico Inatteso", "Connessione Profonda"].includes(r.name)
        );
        
        if (oldRoles.size > 0) {
          await member.roles.remove(oldRoles);
        }

        // Add new role
        await member.roles.add(role);
      }
    } catch (error) {
      console.error("Errore nell'aggiornamento ruolo Discord:", error);
    }
  }

  public async createPrivateChannel(user1Id: number, user2Id: number, type: "temporary" | "permanent") {
    if (!this.guildId) return null;

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) return null;

      const user1 = await storage.getUser(user1Id);
      const user2 = await storage.getUser(user2Id);
      
      if (!user1 || !user2) return null;

      const channelNames = [
        "momento-speciale",
        "connessione-dolce",
        "sussurri-notturni",
        "angolo-letterario",
        "spazio-condiviso"
      ];

      const baseName = channelNames[Math.floor(Math.random() * channelNames.length)];
      const channelName = `🌸-${baseName}-${Date.now().toString().slice(-4)}`;

      // Create Discord channel
      const channel = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        topic: `Canale privato per ${user1.username} e ${user2.username}`,
        permissionOverwrites: [
          {
            id: guild.id,
            deny: [PermissionFlagsBits.ViewChannel],
          },
          {
            id: user1.discordId,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
          },
          {
            id: user2.discordId,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
          },
        ],
      });

      // Store in database
      const server = await storage.getServerByDiscordId(this.guildId);
      if (!server) return null;

      const privateChannel = await storage.createPrivateChannel({
        discordChannelId: channel.id,
        name: channelName,
        type,
        serverId: server.id,
        createdBy: user1Id,
        expiresAt: type === "temporary" ? new Date(Date.now() + 3 * 60 * 60 * 1000) : null,
      });

      // Add participants
      await storage.addChannelParticipant({ channelId: privateChannel.id, userId: user1Id });
      await storage.addChannelParticipant({ channelId: privateChannel.id, userId: user2Id });

      // Send welcome message
      const embed = new EmbedBuilder()
        .setColor(0xFF7B7B)
        .setTitle("🌸 Benvenuti nel vostro Angolo Segreto!")
        .setDescription(`Ciao ${user1.username} e ${user2.username}! Ho notato una speciale affinità tra voi due. Questo è il vostro spazio privato per conoscervi meglio.`)
        .addFields(
          { name: "Tipo", value: type === "temporary" ? "Temporaneo (3 ore)" : "Permanente", inline: true },
          { name: "Creato da", value: "Kyotaro Bot 🤖", inline: true }
        )
        .setFooter({ text: "Buona conversazione! 💕" });

      await channel.send({ embeds: [embed] });

      return privateChannel;
    } catch (error) {
      console.error("Errore nella creazione canale privato:", error);
      return null;
    }
  }

  public async sendAnonymousConfession(content: string, tags: string[]) {
    if (!this.guildId) return null;

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) return null;

      const confessionChannel = guild.channels.cache.find(ch => 
        ch.name === "confessioni-silenti"
      );

      if (!confessionChannel || !confessionChannel.isTextBased()) return null;

      const embed = new EmbedBuilder()
        .setColor(0xFF7B7B)
        .setTitle("💕 Confessione Anonima")
        .setDescription(content)
        .addFields({
          name: "Tags",
          value: tags.map(tag => `#${tag}`).join(" "),
          inline: false
        })
        .setFooter({ text: "Inviato tramite Kyotaro Bot • Anonimo" })
        .setTimestamp();

      const message = await confessionChannel.send({ embeds: [embed] });

      // Add reaction buttons
      await message.react("💕");
      await message.react("🫂");
      await message.react("✨");

      // Store in database
      const server = await storage.getServerByDiscordId(this.guildId);
      if (!server) return null;

      return await storage.createConfession({
        content,
        tags,
        serverId: server.id,
        discordMessageId: message.id,
      });
    } catch (error) {
      console.error("Errore nell'invio confessione anonima:", error);
      return null;
    }
  }

  private startPeriodicTasks() {
    // Analyze affinities every 30 minutes
    setInterval(async () => {
      try {
        await storage.analyzeAffinities();
        console.log("✨ Analisi delle affinità completata");
      } catch (error) {
        console.error("Errore nell'analisi delle affinità:", error);
      }
    }, 30 * 60 * 1000);

    // Generate suggestions every hour
    setInterval(async () => {
      try {
        await this.generateSuggestions();
        console.log("💡 Suggerimenti generati");
      } catch (error) {
        console.error("Errore nella generazione suggerimenti:", error);
      }
    }, 60 * 60 * 1000);

    // Clean up expired channels every 15 minutes
    setInterval(async () => {
      try {
        await this.cleanupExpiredChannels();
        console.log("🧹 Pulizia canali scaduti completata");
      } catch (error) {
        console.error("Errore nella pulizia canali:", error);
      }
    }, 15 * 60 * 1000);
  }

  private async generateSuggestions() {
    const affinities = await storage.getHighAffinities();
    
    for (const affinity of affinities) {
      if (affinity.status === "detected") {
        // Create suggestion for interaction
        await storage.createSuggestion({
          type: "interaction",
          title: "Nuova Connessione Rilevata",
          content: `Ho notato un'affinità speciale tra te e un altro membro. Che ne dici di iniziare una conversazione?`,
          targetUserId: affinity.user1Id,
          relatedUserId: affinity.user2Id,
          serverId: affinity.user1?.interactions?.[0]?.serverId || 1,
          metadata: { affinityId: affinity.id, score: affinity.score },
        });
      }
    }
  }

  private async cleanupExpiredChannels() {
    if (!this.guildId) return;

    const expiredChannels = await storage.getExpiredChannels();
    const guild = this.client.guilds.cache.get(this.guildId);
    
    if (!guild) return;

    for (const channel of expiredChannels) {
      try {
        const discordChannel = guild.channels.cache.get(channel.discordChannelId!);
        if (discordChannel) {
          await discordChannel.delete("Canale temporaneo scaduto");
        }
        await storage.closePrivateChannel(channel.id);
      } catch (error) {
        console.error(`Errore nella rimozione canale ${channel.name}:`, error);
      }
    }
  }

  // === NUOVE FUNZIONALITÀ AVANZATE ===

  private async setupSlashCommands() {
    if (!this.guildId) {
      console.log("❌ Non posso configurare i comandi: guildId non disponibile");
      return;
    }

    console.log(`🔧 Configurando comandi slash per il server: ${this.guildId}`);

    const commands = [
      {
        name: 'diario',
        description: '📔 Apri il tuo Diario dei Pensieri privato per riflessioni personali',
      },
      {
        name: 'postino_silenzioso',
        description: '💌 Invia un pensiero anonimo a qualcuno',
        options: [
          {
            name: 'utente',
            description: 'A chi vuoi inviare il messaggio',
            type: 6, // USER
            required: true
          },
          {
            name: 'messaggio',
            description: 'Il tuo pensiero anonimo (max 500 caratteri)',
            type: 3, // STRING
            required: true
          }
        ]
      },
      {
        name: 'confessione_anonima',
        description: '💕 Condividi una confessione anonima nel server',
        options: [
          {
            name: 'contenuto',
            description: 'La tua confessione (max 1000 caratteri)',
            type: 3, // STRING
            required: true
          },
          {
            name: 'tags',
            description: 'Tag separati da virgole (es: amore,timidezza,scuola)',
            type: 3, // STRING
            required: false
          }
        ]
      },
      {
        name: 'la_mia_evoluzione',
        description: '🌸 Vedi il tuo progresso e i tuoi badge nel server',
      }
    ];

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (guild) {
        await guild.commands.set(commands);
        console.log("✨ Comandi slash di Kyotaro configurati con successo!");
      }
    } catch (error) {
      console.error("Errore nella configurazione comandi slash:", error);
    }
  }

  private async handleSlashCommand(interaction: any) {
    const { commandName, user, options } = interaction;

    switch (commandName) {
      case 'diario':
        await this.handleDiarioCommand(interaction);
        break;
      case 'postino_silenzioso':
        await this.handlePostinoSilenziosoCommand(interaction);
        break;
      case 'confessione_anonima':
        await this.handleConfessioneAnonimaCommand(interaction);
        break;
      case 'la_mia_evoluzione':
        await this.handleEvoluzioneCommand(interaction);
        break;
      default:
        await interaction.reply({ 
          content: "Comando non riconosciuto... 🤔", 
          ephemeral: true 
        });
    }
  }

  private async handleDiarioCommand(interaction: any) {
    const embed = new EmbedBuilder()
      .setColor(0xFF7B7B)
      .setTitle("📔 Il Tuo Diario dei Pensieri Segreto")
      .setDescription(`Ciao ${interaction.user.username}! Questo è il tuo spazio privato per riflettere.\n\nQuando hai dei pensieri o osservazioni che vuoi tenere per te, scrivimi qui in DM. Tutto quello che condividerai rimarrà completamente privato e mi aiuterà a conoscerti meglio per suggerirti connessioni autentiche.`)
      .addFields(
        { 
          name: "🤫 Cosa puoi condividere:", 
          value: "• Pensieri su altri membri del server\n• Riflessioni sui tuoi sentimenti\n• Osservazioni sui tuoi interessi\n• Qualsiasi cosa ti passa per la mente", 
          inline: false 
        },
        { 
          name: "🔒 Privacy garantita:", 
          value: "Solo tu e Kyotaro potete vedere questi messaggi. Userò queste informazioni solo per migliorare i suggerimenti di connessioni.", 
          inline: false 
        }
      )
      .setFooter({ text: "Inizia a scrivere i tuoi pensieri qui nei DM! 💭" });

    try {
      await interaction.user.send({ embeds: [embed] });
      await interaction.reply({ 
        content: "📔 Ti ho aperto il Diario dei Pensieri nei messaggi privati! Vai a vedere... ✨", 
        ephemeral: true 
      });
    } catch (error) {
      await interaction.reply({ 
        content: "Non riesco ad inviarti un messaggio privato! Assicurati che i DM siano abilitati. 😅", 
        ephemeral: true 
      });
    }
  }

  private async handlePostinoSilenziosoCommand(interaction: any) {
    const targetUser = interaction.options.getUser('utente');
    const message = interaction.options.getString('messaggio');

    if (!targetUser || !message) {
      await interaction.reply({ 
        content: "Per favore specifica sia l'utente che il messaggio! 📝", 
        ephemeral: true 
      });
      return;
    }

    if (targetUser.id === interaction.user.id) {
      await interaction.reply({ 
        content: "Non puoi inviare un messaggio anonimo a te stesso! 😅", 
        ephemeral: true 
      });
      return;
    }

    if (message.length > 500) {
      await interaction.reply({ 
        content: "Il messaggio è troppo lungo! Massimo 500 caratteri. 📏", 
        ephemeral: true 
      });
      return;
    }

    // Filtro contenuti inappropriati
    if (this.containsInappropriateContent(message)) {
      await interaction.reply({ 
        content: "Il messaggio contiene contenuti inappropriati. Ricorda di essere sempre rispettoso! 🌸", 
        ephemeral: true 
      });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0xFF7B7B)
      .setTitle("💌 Hai ricevuto un Pensiero Anonimo!")
      .setDescription(message)
      .addFields({
        name: "📮 Il Postino Silenzioso di Kyotaro",
        value: "Qualcuno nel server ha voluto condividere questo pensiero con te in modo anonimo. Se il messaggio ti mette a disagio, puoi segnalarlo ai moderatori.",
        inline: false
      })
      .setFooter({ text: "Messaggio completamente anonimo • Kyotaro Bot" })
      .setTimestamp();

    try {
      await targetUser.send({ embeds: [embed] });
      await interaction.reply({ 
        content: `💌 Il tuo pensiero anonimo è stato consegnato a ${targetUser.username}! ✨`, 
        ephemeral: true 
      });
    } catch (error) {
      await interaction.reply({ 
        content: `Non riesco a inviare il messaggio a ${targetUser.username}. Forse ha i DM disabilitati. 😔`, 
        ephemeral: true 
      });
    }
  }

  private async handleConfessioneAnonimaCommand(interaction: any) {
    const content = interaction.options.getString('contenuto');
    const tagsString = interaction.options.getString('tags') || "";

    if (!content) {
      await interaction.reply({ 
        content: "Per favore scrivi il contenuto della confessione! 📝", 
        ephemeral: true 
      });
      return;
    }

    if (content.length > 1000) {
      await interaction.reply({ 
        content: "La confessione è troppo lunga! Massimo 1000 caratteri. 📏", 
        ephemeral: true 
      });
      return;
    }

    if (this.containsInappropriateContent(content)) {
      await interaction.reply({ 
        content: "La confessione contiene contenuti inappropriati. Mantieni tutto rispettoso! 🌸", 
        ephemeral: true 
      });
      return;
    }

    const tags = tagsString.split(",").map((tag: string) => tag.trim()).filter((tag: string) => tag.length > 0);

    try {
      await this.sendAnonymousConfession(content, tags);
      await interaction.reply({ 
        content: "💕 La tua confessione anonima è stata pubblicata! Vai a vedere nel canale confessioni-silenti. ✨", 
        ephemeral: true 
      });
    } catch (error) {
      await interaction.reply({ 
        content: "Ops! Non sono riuscito a pubblicare la confessione. 😅", 
        ephemeral: true 
      });
    }
  }

  private async handleEvoluzioneCommand(interaction: any) {
    try {
      const userFromDb = await storage.getUserByDiscordId(interaction.user.id);
      if (!userFromDb) {
        await interaction.reply({ 
          content: "Non ho ancora informazioni su di te! Inizia a interagire nel server. 🌱", 
          ephemeral: true 
        });
        return;
      }

      const interactionCount = await storage.getUserInteractionCount(userFromDb.id);
      const affinityCount = await storage.getUserAffinityCount(userFromDb.id);
      
      const badges = this.calculateUserBadges(interactionCount, affinityCount, userFromDb.role || "");
      const evolution = this.calculateUserEvolution(interactionCount, affinityCount);

      const embed = new EmbedBuilder()
        .setColor(0xFF7B7B)
        .setTitle(`🌸 Evoluzione del Cuore di ${interaction.user.username}`)
        .setDescription(`La tua crescita personale in questo server speciale...`)
        .addFields(
          { name: "💖 Ruolo Attuale", value: userFromDb.role || "Osservatore Silente", inline: true },
          { name: "🎯 Livello Evoluzione", value: evolution, inline: true },
          { name: "📊 Interazioni Totali", value: interactionCount.toString(), inline: true },
          { name: "🤝 Connessioni Forti", value: affinityCount.toString(), inline: true },
          { name: "🏆 Badge Conquistati", value: badges.length > 0 ? badges.join("\n") : "Nessun badge ancora...", inline: false }
        )
        .setFooter({ text: "Continua a interagire per sbloccare nuovi livelli! 💕" })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], ephemeral: true });
    } catch (error) {
      console.error("Errore comando evoluzione:", error);
      await interaction.reply({ 
        content: "Non riesco a recuperare le tue informazioni al momento. 😅", 
        ephemeral: true 
      });
    }
  }

  // Metodi di analisi avanzata
  private async trackAdvancedInteraction(userId: string, type: string, metadata: any) {
    if (!this.guildId) return;

    try {
      let user = await storage.getUserByDiscordId(userId);
      if (!user) {
        const discordUser = await this.client.users.fetch(userId);
        user = await storage.createUser({
          discordId: userId,
          username: discordUser.username,
          displayName: discordUser.displayName || discordUser.username,
          avatar: discordUser.avatar,
        });
      }

      const server = await storage.getServerByDiscordId(this.guildId);
      if (!server) return;

      await storage.createInteraction({
        userId: user.id,
        serverId: server.id,
        type,
        channelId: metadata.channelId,
        targetUserId: metadata.targetUserId ? await this.getUserIdByDiscord(metadata.targetUserId) : undefined,
        content: metadata.content,
        metadata,
      });

      await this.updateUserRole(user.id);
    } catch (error) {
      console.error("Errore nel tracciamento interazione avanzata:", error);
    }
  }

  private analyzeSentiment(text: string): string {
    const positiveWords = ["felice", "contento", "bello", "fantastico", "grazie", "amore", "adorabile", "💕", "❤️", "😊", "😍"];
    const negativeWords = ["triste", "male", "odio", "terribile", "brutto", "arrabbiato", "😢", "😡", "💔"];
    
    const lowerText = text.toLowerCase();
    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    
    if (positiveCount > negativeCount) return "positive";
    if (negativeCount > positiveCount) return "negative";
    return "neutral";
  }

  private isPositiveReaction(reactionType: string): boolean {
    const positiveReactions = ["❤️", "💕", "😍", "😊", "👍", "🥰", "✨", "🌸", "💖"];
    return positiveReactions.includes(reactionType);
  }

  private async updateAffinityScore(userId1: string, userId2: string, interactionType: string) {
    try {
      const user1 = await storage.getUserByDiscordId(userId1);
      const user2 = await storage.getUserByDiscordId(userId2);
      
      if (!user1 || !user2) return;

      // Logica semplificata per aggiornare il punteggio di affinità
      // In una implementazione completa, questo sarebbe molto più sofisticato
      const scoreIncrement = interactionType === "reaction" ? 5 : 2;
      
      // Trova o crea l'affinità
      let existingAffinity = await storage.getAffinityBetweenUsers(user1.id, user2.id);
      
      if (!existingAffinity) {
        await storage.createAffinity({
          user1Id: user1.id,
          user2Id: user2.id,
          score: scoreIncrement,
          factors: [interactionType],
          status: "detected"
        });
      } else {
        const newScore = Math.min(100, existingAffinity.score + scoreIncrement);
        await storage.updateAffinityScore(existingAffinity.id, newScore);
        
        // Se raggiunge una soglia alta, crea canale privato
        if (newScore >= 75 && existingAffinity.score < 75) {
          await this.createPrivateChannel(user1.id, user2.id, "temporary");
        }
      }
    } catch (error) {
      console.error("Errore aggiornamento affinità:", error);
    }
  }

  private containsInappropriateContent(text: string): boolean {
    const inappropriateWords = ["spam", "insulto", "odio"]; // Lista semplificata
    const lowerText = text.toLowerCase();
    return inappropriateWords.some(word => lowerText.includes(word));
  }

  private calculateUserBadges(interactions: number, affinities: number, role: string): string[] {
    const badges = [];
    
    if (interactions >= 1) badges.push("🌱 Primo Passo");
    if (interactions >= 10) badges.push("💬 Iniziato Timido");
    if (interactions >= 50) badges.push("🗣️ Aprirsi un Po'");
    if (affinities >= 1) badges.push("💕 Prima Connessione");
    if (affinities >= 3) badges.push("❤️ Cuore Esposto");
    if (role === "Connessione Profonda") badges.push("🌸 Legame Autentico");
    
    return badges;
  }

  private calculateUserEvolution(interactions: number, affinities: number): string {
    if (affinities >= 5) return "🌸 Cuore Sbocciato";
    if (affinities >= 3) return "💕 In Fioritura";
    if (interactions >= 50) return "🌿 In Crescita";
    if (interactions >= 20) return "🌱 Germoglio";
    return "🥚 Seme";
  }

  public async login() {
    const token = process.env.DISCORD_BOT_TOKEN;
    if (!token) {
      throw new Error("DISCORD_BOT_TOKEN non configurato");
    }
    await this.client.login(token);
  }

  public getClient() {
    return this.client;
  }
}

// Export singleton instance
export const kyotaroBot = new KyotaroBot();
