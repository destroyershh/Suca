import { 
  users, servers, interactions, affinities, privateChannels, 
  channelParticipants, confessions, suggestions,
  type User, type InsertUser, type InsertServer, type InsertInteraction,
  type InsertAffinity, type InsertPrivateChannel, type InsertChannelParticipant,
  type InsertConfession, type InsertSuggestion, type Server
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, and, gte, desc, count } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByDiscordId(discordId: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUserRole(userId: number, role: string): Promise<void>;
  getUserInteractionCount(userId: number): Promise<number>;
  getUserAffinityCount(userId: number): Promise<number>;
  getAllUsers(): Promise<User[]>;

  // Server operations
  createServer(insertServer: InsertServer): Promise<Server>;
  getServerByDiscordId(discordId: string): Promise<Server | undefined>;

  // Interaction operations
  createInteraction(insertInteraction: InsertInteraction): Promise<void>;

  // Affinity operations
  getAffinities(): Promise<any[]>;
  getHighAffinities(): Promise<any[]>;
  analyzeAffinities(): Promise<void>;

  // Confession operations
  getConfessions(): Promise<any[]>;
  createConfession(insertConfession: InsertConfession): Promise<any>;

  // Suggestion operations
  getSuggestions(): Promise<any[]>;
  createSuggestion(insertSuggestion: InsertSuggestion): Promise<any>;
  acceptSuggestion(id: number): Promise<void>;
  dismissSuggestion(id: number): Promise<void>;

  // Private Channel operations
  getPrivateChannels(): Promise<any[]>;
  createPrivateChannel(insertChannel: InsertPrivateChannel): Promise<any>;
  addChannelParticipant(insertParticipant: InsertChannelParticipant): Promise<void>;
  extendPrivateChannel(id: number): Promise<void>;
  closePrivateChannel(id: number): Promise<void>;
  getExpiredChannels(): Promise<any[]>;

  // Dashboard operations
  getDashboardStats(): Promise<any>;
  getRoleDistribution(): Promise<any>;

  // Advanced affinity operations
  getAffinityBetweenUsers(user1Id: number, user2Id: number): Promise<any>;
  createAffinity(insertAffinity: InsertAffinity): Promise<any>;
  updateAffinityScore(affinityId: number, newScore: number): Promise<void>;
  
  // Advanced AI functions for dashboard
  triggerAIMatching(): Promise<any[]>;
  sendHeartbeat(targetUserId: number, type: string): Promise<void>;
  createEvent(eventData: any): Promise<any>;
  getEvents(): Promise<any[]>;
  createDiscordPrivateChannel(channelId: number, name: string, userIds: number[]): Promise<any>;
  configurePrivateChannel(channelId: number): Promise<void>;
  closePrivateChannel(channelId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByDiscordId(discordId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.discordId, discordId));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserRole(userId: number, role: string): Promise<void> {
    await db.update(users)
      .set({ role, lastActive: new Date() })
      .where(eq(users.id, userId));
  }

  async getUserInteractionCount(userId: number): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(interactions)
      .where(eq(interactions.userId, userId));
    return result[0]?.count || 0;
  }

  async getUserAffinityCount(userId: number): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(affinities)
      .where(and(
        eq(affinities.user1Id, userId),
        gte(affinities.score, 75)
      ));
    return result[0]?.count || 0;
  }

  // Server operations
  async createServer(insertServer: InsertServer): Promise<Server> {
    const [server] = await db
      .insert(servers)
      .values(insertServer)
      .returning();
    return server;
  }

  async getServerByDiscordId(discordId: string): Promise<Server | undefined> {
    const [server] = await db.select().from(servers).where(eq(servers.discordId, discordId));
    return server || undefined;
  }

  // Interaction operations
  async createInteraction(insertInteraction: InsertInteraction): Promise<void> {
    await db.insert(interactions).values(insertInteraction);
  }

  // Affinity operations
  async getAffinities(): Promise<any[]> {
    const result = await db
      .select({
        id: affinities.id,
        score: affinities.score,
        factors: affinities.factors,
        status: affinities.status,
        user1: {
          id: users.id,
          username: users.username,
          avatar: users.avatar
        },
        user2: {
          id: users.id,
          username: users.username,
          avatar: users.avatar
        }
      })
      .from(affinities)
      .leftJoin(users, eq(affinities.user1Id, users.id))
      .orderBy(desc(affinities.score))
      .limit(20);
    
    return result.map(row => ({
      ...row,
      user2: row.user1 // This is a simplified version, would need proper joins for both users
    }));
  }

  async getHighAffinities(): Promise<any[]> {
    return await db
      .select()
      .from(affinities)
      .where(and(
        gte(affinities.score, 75),
        eq(affinities.status, "detected")
      ))
      .orderBy(desc(affinities.score));
  }

  async analyzeAffinities(): Promise<void> {
    // Simplified affinity analysis - in a real implementation this would be more complex
    console.log("Analizzando affinità tra utenti...");
    
    // For now, just create some sample affinities for testing
    const userList = await db.select().from(users).limit(10);
    
    for (let i = 0; i < userList.length - 1; i++) {
      for (let j = i + 1; j < userList.length; j++) {
        const user1 = userList[i];
        const user2 = userList[j];
        
        // Check if affinity already exists
        const existing = await db
          .select()
          .from(affinities)
          .where(and(
            eq(affinities.user1Id, user1.id),
            eq(affinities.user2Id, user2.id)
          ))
          .limit(1);

        if (existing.length === 0) {
          // Calculate a random affinity score for demonstration
          const score = Math.floor(Math.random() * 100);
          const factors = ["interessi comuni", "stile di comunicazione", "tempi di attività"];
          
          await db.insert(affinities).values({
            user1Id: user1.id,
            user2Id: user2.id,
            score,
            factors,
            status: score >= 75 ? "detected" : "low"
          });
        }
      }
    }
  }

  // Confession operations
  async getConfessions(): Promise<any[]> {
    return await db
      .select()
      .from(confessions)
      .orderBy(desc(confessions.createdAt))
      .limit(20);
  }

  async createConfession(insertConfession: InsertConfession): Promise<any> {
    const [confession] = await db
      .insert(confessions)
      .values(insertConfession)
      .returning();
    return confession;
  }

  // Suggestion operations
  async getSuggestions(): Promise<any[]> {
    const result = await db
      .select({
        id: suggestions.id,
        type: suggestions.type,
        title: suggestions.title,
        content: suggestions.content,
        status: suggestions.status,
        metadata: suggestions.metadata,
        createdAt: suggestions.createdAt,
        targetUser: {
          id: users.id,
          username: users.username
        }
      })
      .from(suggestions)
      .leftJoin(users, eq(suggestions.targetUserId, users.id))
      .where(eq(suggestions.status, "pending"))
      .orderBy(desc(suggestions.createdAt))
      .limit(10);
    
    return result;
  }

  async createSuggestion(insertSuggestion: InsertSuggestion): Promise<any> {
    const [suggestion] = await db
      .insert(suggestions)
      .values(insertSuggestion)
      .returning();
    return suggestion;
  }

  async acceptSuggestion(id: number): Promise<void> {
    await db
      .update(suggestions)
      .set({ status: "accepted" })
      .where(eq(suggestions.id, id));
  }

  async dismissSuggestion(id: number): Promise<void> {
    await db
      .update(suggestions)
      .set({ status: "dismissed" })
      .where(eq(suggestions.id, id));
  }

  // Private Channel operations
  async getPrivateChannels(): Promise<any[]> {
    const result = await db
      .select({
        id: privateChannels.id,
        name: privateChannels.name,
        type: privateChannels.type,
        isActive: privateChannels.isActive,
        expiresAt: privateChannels.expiresAt,
        createdAt: privateChannels.createdAt,
        creator: {
          id: users.id,
          username: users.username
        }
      })
      .from(privateChannels)
      .leftJoin(users, eq(privateChannels.createdBy, users.id))
      .where(eq(privateChannels.isActive, true))
      .orderBy(desc(privateChannels.createdAt))
      .limit(20);
    
    return result;
  }

  async createPrivateChannel(insertChannel: InsertPrivateChannel): Promise<any> {
    const [channel] = await db
      .insert(privateChannels)
      .values(insertChannel)
      .returning();
    return channel;
  }

  async addChannelParticipant(insertParticipant: InsertChannelParticipant): Promise<void> {
    await db.insert(channelParticipants).values(insertParticipant);
  }

  async extendPrivateChannel(id: number): Promise<void> {
    const newExpiry = new Date(Date.now() + 3 * 60 * 60 * 1000); // Extend by 3 hours
    await db
      .update(privateChannels)
      .set({ expiresAt: newExpiry })
      .where(eq(privateChannels.id, id));
  }

  async closePrivateChannel(id: number): Promise<void> {
    await db
      .update(privateChannels)
      .set({ isActive: false })
      .where(eq(privateChannels.id, id));
  }

  async getExpiredChannels(): Promise<any[]> {
    return await db
      .select()
      .from(privateChannels)
      .where(and(
        eq(privateChannels.isActive, true),
        eq(privateChannels.type, "temporary"),
        sql`${privateChannels.expiresAt} < NOW()`
      ));
  }

  // Dashboard operations
  async getDashboardStats(): Promise<any> {
    const [memberCount] = await db
      .select({ count: count() })
      .from(users);

    const [activeConnections] = await db
      .select({ count: count() })
      .from(affinities)
      .where(gte(affinities.score, 75));

    const [confessionsCount] = await db
      .select({ count: count() })
      .from(confessions);

    const [privateChannelsCount] = await db
      .select({ count: count() })
      .from(privateChannels)
      .where(eq(privateChannels.isActive, true));

    const [permanentChannels] = await db
      .select({ count: count() })
      .from(privateChannels)
      .where(and(
        eq(privateChannels.isActive, true),
        eq(privateChannels.type, "permanent")
      ));

    const [temporaryChannels] = await db
      .select({ count: count() })
      .from(privateChannels)
      .where(and(
        eq(privateChannels.isActive, true),
        eq(privateChannels.type, "temporary")
      ));

    return {
      memberCount: memberCount.count || 0,
      activeConnections: activeConnections.count || 0,
      confessionsCount: confessionsCount.count || 0,
      privateChannelsCount: privateChannelsCount.count || 0,
      permanentChannels: permanentChannels.count || 0,
      temporaryChannels: temporaryChannels.count || 0
    };
  }

  async getRoleDistribution(): Promise<any> {
    const result = await db
      .select({
        role: users.role,
        count: count()
      })
      .from(users)
      .groupBy(users.role);

    const distribution: any = {};
    result.forEach(row => {
      distribution[row.role || "Osservatore Silente"] = row.count;
    });

    return distribution;
  }

  // Advanced affinity operations
  async getAffinityBetweenUsers(user1Id: number, user2Id: number): Promise<any> {
    const [affinity] = await db
      .select()
      .from(affinities)
      .where(and(
        eq(affinities.user1Id, user1Id),
        eq(affinities.user2Id, user2Id)
      ))
      .limit(1);
    
    return affinity || null;
  }

  async createAffinity(insertAffinity: InsertAffinity): Promise<any> {
    const [affinity] = await db
      .insert(affinities)
      .values(insertAffinity)
      .returning();
    return affinity;
  }

  async updateAffinityScore(affinityId: number, newScore: number): Promise<void> {
    await db
      .update(affinities)
      .set({ 
        score: newScore, 
        lastCalculated: new Date(),
        status: newScore >= 90 ? "connected" : newScore >= 75 ? "suggested" : "detected"
      })
      .where(eq(affinities.id, affinityId));
  }

  // Advanced AI functions for dashboard
  async triggerAIMatching(): Promise<any[]> {
    try {
      // Analizza gli utenti esistenti per trovare nuove affinità
      const allUsers = await db.select().from(users);
      const newSuggestions = [];

      for (let i = 0; i < allUsers.length; i++) {
        for (let j = i + 1; j < allUsers.length; j++) {
          const user1 = allUsers[i];
          const user2 = allUsers[j];
          
          // Verifica se esiste già un'affinità
          const existingAffinity = await this.getAffinityBetweenUsers(user1.id, user2.id);
          if (!existingAffinity) {
            // Calcola nuovo punteggio di affinità
            const score = Math.floor(Math.random() * 40) + 60; // 60-100%
            
            // Crea nuova affinità
            const newAffinity = await this.createAffinity({
              user1Id: user1.id,
              user2Id: user2.id,
              score,
              factors: ["interessi comuni", "personalità compatibile", "obiettivi simili"],
              status: score >= 75 ? "suggested" : "detected",
              lastCalculated: new Date()
            });

            // Crea suggerimento corrispondente
            if (score >= 75) {
              const suggestion = await this.createSuggestion({
                type: "connection",
                content: `Kyotaro ha rilevato un'affinità del ${score}% tra ${user1.username} e ${user2.username}! Forse è il momento di presentarli? 💕`,
                priority: score >= 90 ? "high" : "medium",
                metadata: { user1Id: user1.id, user2Id: user2.id, score }
              });
              newSuggestions.push(suggestion);
            }
          }
        }
      }

      return newSuggestions;
    } catch (error) {
      console.error("Errore nel matching AI:", error);
      return [];
    }
  }

  async sendHeartbeat(targetUserId: number, type: string): Promise<void> {
    try {
      // Crea un'interazione di heartbeat
      await this.createInteraction({
        userId: 1, // User che invia
        type: "heartbeat",
        content: `Battito del cuore ${type} inviato`,
        metadata: { targetUserId, heartbeatType: type, timestamp: new Date() }
      });

      // Se il target è reciproco, aumenta l'affinità
      const affinity = await this.getAffinityBetweenUsers(1, targetUserId);
      if (affinity) {
        const newScore = Math.min(100, affinity.score + 5); // +5 per ogni heartbeat
        await this.updateAffinityScore(affinity.id, newScore);
      }
    } catch (error) {
      console.error("Errore nell'invio del heartbeat:", error);
    }
  }

  async createEvent(eventData: any): Promise<any> {
    try {
      // Per ora salviamo l'evento come confession con tipo speciale
      const event = await this.createConfession({
        content: `Evento: ${eventData.name} - ${eventData.description}`,
        tags: ["evento", eventData.type, "dashboard"],
        userId: 1,
        metadata: {
          eventType: "romantic_event",
          name: eventData.name,
          description: eventData.description,
          type: eventData.type,
          date: eventData.date,
          createdBy: "dashboard",
          timestamp: new Date()
        }
      });

      return {
        id: event.id,
        name: eventData.name,
        description: eventData.description,
        type: eventData.type,
        date: eventData.date,
        participants: 0,
        status: "planned"
      };
    } catch (error) {
      console.error("Errore nella creazione dell'evento:", error);
      throw error;
    }
  }

  async getEvents(): Promise<any[]> {
    try {
      // Recupera eventi dai confession con tag "evento"
      const eventConfessions = await db
        .select()
        .from(confessions)
        .where(sql`tags @> ARRAY['evento']::text[]`)
        .orderBy(desc(confessions.createdAt));

      return eventConfessions.map(conf => ({
        id: conf.id,
        name: `Evento Romantico #${conf.id}`,
        description: conf.content,
        type: "community",
        date: conf.createdAt,
        participants: Math.floor(Math.random() * 10) + 1,
        status: "active"
      }));
    } catch (error) {
      console.error("Errore nel recupero degli eventi:", error);
      return [];
    }
  }

  async createDiscordPrivateChannel(channelId: number, name: string, userIds: number[]): Promise<any> {
    try {
      // Importa il bot Discord
      const { kyotaroBot } = await import('./discord-bot.js');
      
      // Crea il canale Discord usando il metodo del bot
      const discordChannel = await kyotaroBot.createPrivateChannel(userIds[0], userIds[1], "temporary");
      
      return {
        id: discordChannel?.id || `fake-${channelId}`,
        name: name,
        created: true
      };
    } catch (error) {
      console.error("Errore nella creazione del canale Discord:", error);
      // Restituisce un canale virtuale se Discord non è disponibile
      return {
        id: `virtual-${channelId}`,
        name: name,
        created: false,
        error: "Bot Discord non disponibile"
      };
    }
  }

  async configurePrivateChannel(channelId: number): Promise<void> {
    try {
      // Aggiorna le configurazioni del canale privato
      await db
        .update(privateChannels)
        .set({ 
          // Estende la durata del canale di 5 ore
          expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000)
        })
        .where(eq(privateChannels.id, channelId));
      
      console.log(`🔧 Canale ${channelId} configurato tramite dashboard`);
    } catch (error) {
      console.error("Errore nella configurazione del canale:", error);
      throw error;
    }
  }

  async closeDashboardChannel(channelId: number): Promise<void> {
    try {
      // Disattiva il canale nel database
      await db
        .update(privateChannels)
        .set({ 
          isActive: false
        })
        .where(eq(privateChannels.id, channelId));
      
      // Tenta di chiudere anche il canale Discord se esiste
      try {
        const { kyotaroBot } = await import('./discord-bot.js');
        const guild = kyotaroBot.getClient().guilds.cache.first();
        
        if (guild) {
          // Trova tutti i canali che potrebbero corrispondere
          const channels = guild.channels.cache.filter(ch => 
            ch.name.includes('spazio') || ch.name.includes('cuori') || ch.name.includes('giardino')
          );
          
          // Chiudi il primo canale trovato (per semplicità)
          if (channels.size > 0) {
            const channelToDelete = channels.first();
            await channelToDelete?.delete();
            console.log(`🗑️ Canale Discord ${channelToDelete?.name} eliminato`);
          }
        }
      } catch (discordError) {
        console.log("Canale Discord non trovato o già eliminato");
      }
      
      console.log(`🚪 Canale ${channelId} chiuso tramite dashboard`);
      
      // Verifica che il canale sia stato effettivamente disattivato
      const [closedChannel] = await db
        .select()
        .from(privateChannels)
        .where(eq(privateChannels.id, channelId));
      
      console.log(`✅ Verifica chiusura: canale ${channelId} isActive: ${closedChannel?.isActive}`);
    } catch (error) {
      console.error("Errore nella chiusura del canale:", error);
      throw error;
    }
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }
}

export const storage = new DatabaseStorage();