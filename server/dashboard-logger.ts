import { Client, TextChannel, EmbedBuilder, ChannelType, PermissionFlagsBits } from 'discord.js';

export interface DashboardLogEntry {
  type: 'staff' | 'user';
  action: string;
  userId: string;
  userDisplayName: string;
  timestamp: Date;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
}

export class DashboardLogger {
  private client: Client | null = null;
  private guildId = "1375524486090068048";
  private staffLogsChannelName = "staff-logs-dashboard";
  private userLogsChannelName = "users-logs-dashboard";
  private logQueue: DashboardLogEntry[] = [];
  private isProcessing = false;

  setClient(client: Client) {
    this.client = client;
    this.initializeLogChannels();
  }

  async forceInitializeChannels() {
    if (!this.client) {
      throw new Error("Client Discord non disponibile");
    }
    await this.initializeLogChannels();
  }

  private async initializeLogChannels() {
    if (!this.client) return;

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) {
        console.error("❌ Guild non trovato per inizializzare i canali log");
        return;
      }

      // Cerca i canali esistenti
      let staffLogsChannel = guild.channels.cache.find(
        channel => channel.name === this.staffLogsChannelName && channel.type === ChannelType.GuildText
      ) as TextChannel;

      let userLogsChannel = guild.channels.cache.find(
        channel => channel.name === this.userLogsChannelName && channel.type === ChannelType.GuildText
      ) as TextChannel;

      // Crea canale staff logs se non esiste
      if (!staffLogsChannel) {
        staffLogsChannel = await guild.channels.create({
          name: this.staffLogsChannelName,
          type: ChannelType.GuildText,
          topic: "📊 Log automatici delle azioni Dashboard Staff - Solo per amministratori",
          permissionOverwrites: [
            {
              id: guild.roles.everyone.id,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            // Permetti solo agli admin di vedere
            ...guild.roles.cache
              .filter(role => role.name.toLowerCase().includes('admin') || 
                            role.name.toLowerCase().includes('owner') || 
                            role.name.toLowerCase().includes('moderatore'))
              .map(role => ({
                id: role.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
              }))
          ]
        });

        console.log(`✅ Canale ${this.staffLogsChannelName} creato con successo`);
      }

      // Crea canale user logs se non esiste
      if (!userLogsChannel) {
        userLogsChannel = await guild.channels.create({
          name: this.userLogsChannelName,
          type: ChannelType.GuildText,
          topic: "👥 Log automatici delle azioni Dashboard Utenti - Solo per staff",
          permissionOverwrites: [
            {
              id: guild.roles.everyone.id,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            // Permetti solo agli staff di vedere
            ...guild.roles.cache
              .filter(role => role.name.toLowerCase().includes('admin') || 
                            role.name.toLowerCase().includes('owner') || 
                            role.name.toLowerCase().includes('moderatore') ||
                            role.name.toLowerCase().includes('staff'))
              .map(role => ({
                id: role.id,
                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
              }))
          ]
        });

        console.log(`✅ Canale ${this.userLogsChannelName} creato con successo`);
      }

      // Invia messaggio di inizializzazione
      const initEmbed = new EmbedBuilder()
        .setTitle("🚀 Sistema Dashboard Logger Inizializzato")
        .setDescription("I log automatici delle dashboard sono ora attivi!")
        .setColor(0x00FF00)
        .setTimestamp()
        .addFields([
          {
            name: "📊 Funzionalità",
            value: "• Tracking automatico di tutte le azioni\n• Log dettagliati con timestamp\n• Separazione staff/utenti\n• Informazioni di sicurezza",
            inline: false
          }
        ]);

      await staffLogsChannel.send({ embeds: [initEmbed] });
      await userLogsChannel.send({ embeds: [initEmbed] });

    } catch (error) {
      console.error("❌ Errore nell'inizializzazione canali log:", error);
    }
  }

  async logAction(entry: DashboardLogEntry) {
    this.logQueue.push(entry);
    this.processQueue();
  }

  private async processQueue() {
    if (this.isProcessing || this.logQueue.length === 0) return;
    
    this.isProcessing = true;

    while (this.logQueue.length > 0) {
      const entry = this.logQueue.shift();
      if (entry) {
        await this.sendLogMessage(entry);
      }
    }

    this.isProcessing = false;
  }

  private async sendLogMessage(entry: DashboardLogEntry) {
    if (!this.client) return;

    try {
      const guild = this.client.guilds.cache.get(this.guildId);
      if (!guild) return;

      const targetChannelName = entry.type === 'staff' ? this.staffLogsChannelName : this.userLogsChannelName;
      const targetChannel = guild.channels.cache.find(
        channel => channel.name === targetChannelName && channel.type === ChannelType.GuildText
      ) as TextChannel;

      if (!targetChannel) {
        console.error(`❌ Canale ${targetChannelName} non trovato`);
        return;
      }

      // Crea embed personalizzato basato sul tipo di azione
      const embed = this.createLogEmbed(entry);
      
      await targetChannel.send({ embeds: [embed] });
      console.log(`📝 Log inviato a ${targetChannelName}: ${entry.action}`);

    } catch (error) {
      console.error("❌ Errore nell'invio log:", error);
    }
  }

  private createLogEmbed(entry: DashboardLogEntry): EmbedBuilder {
    const iconMap = {
      'staff': '👨‍💼',
      'user': '👤'
    };

    const colorMap = {
      'staff': 0x3B82F6, // Blue
      'user': 0x10B981   // Green
    };

    const embed = new EmbedBuilder()
      .setTitle(`${iconMap[entry.type]} Dashboard ${entry.type === 'staff' ? 'Staff' : 'Utente'} - ${entry.action}`)
      .setColor(colorMap[entry.type])
      .setTimestamp(entry.timestamp)
      .addFields([
        {
          name: "👤 Utente",
          value: `${entry.userDisplayName} (ID: ${entry.userId})`,
          inline: true
        },
        {
          name: "⏰ Timestamp",
          value: entry.timestamp.toLocaleString('it-IT'),
          inline: true
        }
      ]);

    // Aggiungi dettagli specifici se presenti
    if (entry.details) {
      embed.addFields([
        {
          name: "📋 Dettagli",
          value: this.formatDetails(entry.details),
          inline: false
        }
      ]);
    }

    // Aggiungi informazioni di sicurezza se presenti
    if (entry.ipAddress || entry.userAgent) {
      embed.addFields([
        {
          name: "🔒 Info Sicurezza",
          value: `${entry.ipAddress ? `IP: ${entry.ipAddress}` : ''}\n${entry.userAgent ? `User Agent: ${entry.userAgent.substring(0, 100)}...` : ''}`,
          inline: false
        }
      ]);
    }

    return embed;
  }

  private formatDetails(details: any): string {
    if (typeof details === 'string') return details;
    
    try {
      const formatted = Object.entries(details)
        .map(([key, value]) => `**${key}**: ${value}`)
        .join('\n');
      
      return formatted.length > 1000 ? formatted.substring(0, 1000) + '...' : formatted;
    } catch {
      return JSON.stringify(details).substring(0, 1000);
    }
  }

  // Metodi helper per diversi tipi di azioni
  async logStaffAction(action: string, userId: string, userDisplayName: string, details?: any, req?: any) {
    await this.logAction({
      type: 'staff',
      action,
      userId,
      userDisplayName,
      timestamp: new Date(),
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get('User-Agent')
    });
  }

  async logUserAction(action: string, userId: string, userDisplayName: string, details?: any, req?: any) {
    await this.logAction({
      type: 'user',
      action,
      userId,
      userDisplayName,
      timestamp: new Date(),
      details,
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get('User-Agent')
    });
  }

  // Metodi per azioni specifiche
  async logModerationAction(moderatorId: string, moderatorName: string, targetUserId: string, action: string, reason?: string) {
    await this.logStaffAction(
      `Azione Moderazione: ${action}`,
      moderatorId,
      moderatorName,
      {
        'Utente Target': targetUserId,
        'Azione': action,
        'Motivo': reason || 'Non specificato'
      }
    );
  }

  async logPermissionChange(adminId: string, adminName: string, targetUserId: string, permissionType: string, newValue: string) {
    await this.logStaffAction(
      'Modifica Permessi',
      adminId,
      adminName,
      {
        'Utente Target': targetUserId,
        'Tipo Permesso': permissionType,
        'Nuovo Valore': newValue
      }
    );
  }

  async logDashboardAccess(userId: string, userDisplayName: string, dashboardType: 'staff' | 'user', req?: any) {
    const logType = dashboardType;
    await this.logAction({
      type: logType,
      action: 'Accesso Dashboard',
      userId,
      userDisplayName,
      timestamp: new Date(),
      details: { 'Tipo Dashboard': dashboardType },
      ipAddress: req?.ip || req?.connection?.remoteAddress,
      userAgent: req?.get('User-Agent')
    });
  }
}

export const dashboardLogger = new DashboardLogger();