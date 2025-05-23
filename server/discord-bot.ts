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
    this.client.on("ready", () => {
      console.log(`🌸 Kyotaro Bot è online come ${this.client.user?.tag}!`);
      this.startPeriodicTasks();
    });

    this.client.on("guildCreate", async (guild) => {
      console.log(`🎌 Aggiunto al server: ${guild.name}`);
      await this.setupServer(guild.id);
    });

    this.client.on("messageCreate", async (message) => {
      if (message.author.bot) return;
      await this.trackInteraction(message.author.id, "message", {
        channelId: message.channel.id,
        content: message.content,
      });
    });

    this.client.on("messageReactionAdd", async (reaction, user) => {
      if (user.bot) return;
      await this.trackInteraction(user.id, "reaction", {
        channelId: reaction.message.channel.id,
        targetUserId: reaction.message.author?.id,
        reactionType: reaction.emoji.name,
      });
    });

    this.client.on("voiceStateUpdate", async (oldState, newState) => {
      if (newState.member?.user.bot) return;
      
      if (oldState.channelId !== newState.channelId) {
        if (newState.channelId) {
          await this.trackInteraction(newState.member?.user.id || "", "voice_join", {
            channelId: newState.channelId,
          });
        }
      }
    });
  }

  private async setupServer(guildId: string) {
    this.guildId = guildId;
    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    // Store server info
    await storage.createServer({
      discordId: guildId,
      name: guild.name,
      ownerId: guild.ownerId,
    });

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
