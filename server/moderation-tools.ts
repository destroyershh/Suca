import { KyotaroBot } from "./discord-bot-clean";
import { PermissionFlagsBits, GuildMember, TextChannel } from "discord.js";

export class ModerationTools {
  private botInstance: KyotaroBot | null = null;
  private guildId = "1375524486090068048";

  setBotInstance(bot: KyotaroBot) {
    this.botInstance = bot;
  }

  // === BAN USER - REAL Discord Action ===
  async banUser(userId: string, reason: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    // Get real member
    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    // Check if bot has permission to ban (Administrator or specific BanMembers permission)
    const botMember = guild.members.me;
    if (!botMember?.permissions.has(PermissionFlagsBits.Administrator) && 
        !botMember?.permissions.has(PermissionFlagsBits.BanMembers)) {
      throw new Error("Il bot non ha i permessi per bannare utenti");
    }

    // Real Discord ban action
    await member.ban({ reason: reason || "Violazione regole server" });
    
    // Send notification to moderation log
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`🔨 **Utente Bannato**\n👤 **Utente:** ${member.displayName || member.user.username}\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "ban",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      reason,
      timestamp: new Date().toISOString()
    };
  }

  // === TIMEOUT USER - REAL Discord Action ===
  async timeoutUser(userId: string, duration: number, reason: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    // Check permissions (Administrator or specific ModerateMembers permission)
    const botMember = guild.members.me;
    if (!botMember?.permissions.has(PermissionFlagsBits.Administrator) && 
        !botMember?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      throw new Error("Il bot non ha i permessi per mettere utenti in timeout");
    }

    // Real Discord timeout action
    const timeoutDuration = duration * 60 * 1000; // Convert minutes to milliseconds
    await member.timeout(timeoutDuration, reason || "Timeout amministrativo");
    
    // Send notification
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`⏰ **Utente in Timeout**\n👤 **Utente:** ${member.displayName || member.user.username}\n🕐 **Durata:** ${duration} minuti\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "timeout",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      duration,
      reason,
      timestamp: new Date().toISOString()
    };
  }

  // === KICK USER - REAL Discord Action ===
  async kickUser(userId: string, reason: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    // Check permissions (Administrator or specific KickMembers permission)
    const botMember = guild.members.me;
    if (!botMember?.permissions.has(PermissionFlagsBits.Administrator) && 
        !botMember?.permissions.has(PermissionFlagsBits.KickMembers)) {
      throw new Error("Il bot non ha i permessi per espellere utenti");
    }

    // Real Discord kick action
    await member.kick(reason || "Violazione regole server");
    
    // Send notification
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`👢 **Utente Espulso**\n👤 **Utente:** ${member.displayName || member.user.username}\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "kick",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      reason,
      timestamp: new Date().toISOString()
    };
  }

  // === WARN USER - Discord DM + Log ===
  async warnUser(userId: string, reason: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    // Send warning DM to user
    try {
      await member.send(`⚠️ **Avvertimento dal server ${guild.name}**\n\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** Staff del server\n\nTi chiediamo di rispettare le regole del server per evitare provvedimenti più severi. Grazie per la comprensione! 🌸`);
    } catch (error) {
      console.log("Impossibile inviare DM all'utente");
    }
    
    // Send notification to moderation log
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`⚠️ **Utente Avvertito**\n👤 **Utente:** ${member.displayName || member.user.username}\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "warn",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      reason,
      timestamp: new Date().toISOString()
    };
  }

  // === MUTE USER (Remove Send Messages Permission) ===
  async muteUser(userId: string, reason: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    // Create or find muted role
    let mutedRole = guild.roles.cache.find(role => role.name === "Muted");
    if (!mutedRole) {
      mutedRole = await guild.roles.create({
        name: "Muted",
        color: 0x818181,
        permissions: []
      });

      // Set permissions for all text channels
      for (const channel of guild.channels.cache.values()) {
        if (channel.isTextBased()) {
          await channel.permissionOverwrites.create(mutedRole, {
            SendMessages: false,
            AddReactions: false
          });
        }
      }
    }

    // Add muted role to user
    await member.roles.add(mutedRole, reason || "Muted by moderator");
    
    // Send notification
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`🔇 **Utente Silenziato**\n👤 **Utente:** ${member.displayName || member.user.username}\n📝 **Motivo:** ${reason}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "mute",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      reason,
      timestamp: new Date().toISOString()
    };
  }

  // === UNMUTE USER ===
  async unmuteUser(userId: string, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    const mutedRole = guild.roles.cache.find(role => role.name === "Muted");
    if (mutedRole && member.roles.cache.has(mutedRole.id)) {
      await member.roles.remove(mutedRole, "Unmuted by moderator");
    }
    
    // Send notification
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel) {
      await modChannel.send(`🔊 **Utente Riabilitato**\n👤 **Utente:** ${member.displayName || member.user.username}\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "unmute",
      user: {
        id: member.id,
        username: member.user.username,
        displayName: member.displayName
      },
      timestamp: new Date().toISOString()
    };
  }

  // === DELETE MESSAGES IN CHANNEL ===
  async deleteMessages(channelId: string, amount: number, moderatorId?: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const channel = guild.channels.cache.get(channelId) as TextChannel;
    if (!channel || !channel.isTextBased()) throw new Error("Canale non trovato");

    // Check permissions
    const botMember = guild.members.me;
    if (!botMember?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      throw new Error("Il bot non ha i permessi per gestire messaggi");
    }

    // Delete messages (max 100 at once, max 14 days old)
    const messages = await channel.messages.fetch({ limit: Math.min(amount, 100) });
    const deletedMessages = await channel.bulkDelete(messages, true);
    
    // Send notification
    const modChannel = guild.channels.cache.find(ch => 
      ch.name.includes('mod') || ch.name.includes('log') || ch.name.includes('admin')
    ) as TextChannel;
    
    if (modChannel && modChannel.id !== channelId) {
      await modChannel.send(`🗑️ **Messaggi Eliminati**\n📺 **Canale:** <#${channelId}>\n🔢 **Quantità:** ${deletedMessages.size} messaggi\n👮 **Moderatore:** <@${moderatorId}>\n⏰ **Data:** ${new Date().toLocaleString()}`);
    }

    return {
      success: true,
      action: "delete_messages",
      channel: {
        id: channelId,
        name: channel.name
      },
      deletedCount: deletedMessages.size,
      timestamp: new Date().toISOString()
    };
  }

  // === GET USER INFO ===
  async getUserInfo(userId: string): Promise<any> {
    if (!this.botInstance) throw new Error("Bot non disponibile");
    
    const guild = this.botInstance.getClient().guilds.cache.get(this.guildId);
    if (!guild) throw new Error("Server Discord non trovato");

    const member = await guild.members.fetch(userId);
    if (!member) throw new Error("Membro non trovato nel server");

    return {
      id: member.id,
      username: member.user.username,
      displayName: member.displayName,
      avatar: member.user.displayAvatarURL({ size: 128 }),
      joinedAt: member.joinedAt,
      createdAt: member.user.createdAt,
      roles: member.roles.cache.map(role => ({
        id: role.id,
        name: role.name,
        color: role.hexColor
      })).filter(role => role.name !== "@everyone"),
      permissions: member.permissions.toArray(),
      status: member.presence?.status || "offline",
      isBot: member.user.bot,
      nickname: member.nickname
    };
  }
}

export const moderationTools = new ModerationTools();