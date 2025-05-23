import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { insertUserSchema, insertConfessionSchema, insertSuggestionSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Errore nel recupero delle statistiche" });
    }
  });

  // Get affinities
  app.get("/api/affinities", async (req, res) => {
    try {
      const affinities = await storage.getAffinities();
      res.json(affinities);
    } catch (error) {
      console.error("Error fetching affinities:", error);
      res.status(500).json({ error: "Errore nel recupero delle affinità" });
    }
  });

  // Get confessions
  app.get("/api/confessions", async (req, res) => {
    try {
      const confessions = await storage.getConfessions();
      res.json(confessions);
    } catch (error) {
      console.error("Error fetching confessions:", error);
      res.status(500).json({ error: "Errore nel recupero delle confessioni" });
    }
  });

  // Create confession
  app.post("/api/confessions", async (req, res) => {
    try {
      const confessionData = insertConfessionSchema.parse(req.body);
      const confession = await storage.createConfession(confessionData);
      res.json(confession);
    } catch (error) {
      console.error("Error creating confession:", error);
      res.status(500).json({ error: "Errore nella creazione della confessione" });
    }
  });

  // Get suggestions
  app.get("/api/suggestions", async (req, res) => {
    try {
      const suggestions = await storage.getSuggestions();
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ error: "Errore nel recupero dei suggerimenti" });
    }
  });

  // Accept suggestion
  app.post("/api/suggestions/:id/accept", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.acceptSuggestion(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error accepting suggestion:", error);
      res.status(500).json({ error: "Errore nell'accettazione del suggerimento" });
    }
  });

  // Dismiss suggestion
  app.post("/api/suggestions/:id/dismiss", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.dismissSuggestion(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error dismissing suggestion:", error);
      res.status(500).json({ error: "Errore nel rifiuto del suggerimento" });
    }
  });

  // Get private channels
  app.get("/api/channels/private", async (req, res) => {
    try {
      const channels = await storage.getPrivateChannels();
      res.json(channels);
    } catch (error) {
      console.error("Error fetching private channels:", error);
      res.status(500).json({ error: "Errore nel recupero dei canali privati" });
    }
  });

  // Create private channel
  app.post("/api/channels/private", async (req, res) => {
    try {
      console.log("🔧 Debug - Richiesta ricevuta:", JSON.stringify(req.body, null, 2));
      const { user1Id, user2Id, type } = req.body;
      
      // Genera un nome romantico per la stanza
      const roomNames = [
        "🌸 Giardino Segreto",
        "💕 Angolo Romantico", 
        "✨ Rifugio Intimo",
        "🌙 Sussurri Notturni",
        "💖 Cuori Connessi",
        "🌺 Petali di Rosa"
      ];
      
      const channelName = roomNames[Math.floor(Math.random() * roomNames.length)];
      
      // Crea il canale con dati completi
      const channelData = {
        name: channelName,
        description: `Spazio privato creato da Kyotaro per connessioni autentiche 💕`,
        type: type || "temporary",
        isActive: true,
        createdBy: user1Id || 1,
        expiresAt: type === "permanent" ? null : new Date(Date.now() + 3 * 60 * 60 * 1000) // 3 ore
      };
      
      console.log("🔧 Debug - Dati canale creati:", JSON.stringify(channelData, null, 2));
      const channel = await storage.createPrivateChannel(channelData);
      
      // Tenta di creare anche il canale Discord reale
      try {
        const discordChannel = await storage.createDiscordPrivateChannel(channel.id, channelName, [user1Id, user2Id]);
        channel.discordChannelId = discordChannel?.id;
      } catch (discordError: any) {
        console.log("Canale Discord non creato (normale se bot non è online):", discordError?.message || discordError);
      }
      
      res.json(channel);
    } catch (error) {
      console.error("Error creating private channel:", error);
      res.status(500).json({ error: "Errore nella creazione del canale privato" });
    }
  });

  // Extend private channel
  app.post("/api/channels/private/:id/extend", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.extendPrivateChannel(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error extending private channel:", error);
      res.status(500).json({ error: "Errore nell'estensione del canale privato" });
    }
  });

  // Close private channel
  app.post("/api/channels/private/:id/close", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.closePrivateChannel(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error closing private channel:", error);
      res.status(500).json({ error: "Errore nella chiusura del canale privato" });
    }
  });

  // Get role distribution
  app.get("/api/roles", async (req, res) => {
    try {
      const roles = await storage.getRoleDistribution();
      res.json(roles);
    } catch (error) {
      console.error("Error fetching role distribution:", error);
      res.status(500).json({ error: "Errore nel recupero della distribuzione dei ruoli" });
    }
  });

  // Trigger affinity analysis
  app.post("/api/analyze/affinities", async (req, res) => {
    try {
      await storage.analyzeAffinities();
      res.json({ success: true, message: "Analisi delle affinità avviata" });
    } catch (error) {
      console.error("Error triggering affinity analysis:", error);
      res.status(500).json({ error: "Errore nell'avvio dell'analisi delle affinità" });
    }
  });

  // Trigger AI matching
  app.post("/api/trigger/matching", async (req, res) => {
    try {
      const newSuggestions = await storage.triggerAIMatching();
      res.json({ success: true, suggestions: newSuggestions });
    } catch (error) {
      console.error("Error triggering AI matching:", error);
      res.status(500).json({ error: "Errore nell'attivazione del matching AI" });
    }
  });

  // Send heartbeat
  app.post("/api/heartbeat", async (req, res) => {
    try {
      const { targetUserId, type } = req.body;
      await storage.sendHeartbeat(targetUserId, type);
      res.json({ success: true, message: "Battito del cuore inviato" });
    } catch (error) {
      console.error("Error sending heartbeat:", error);
      res.status(500).json({ error: "Errore nell'invio del battito" });
    }
  });

  // Create event
  app.post("/api/events", async (req, res) => {
    try {
      const eventData = req.body;
      const event = await storage.createEvent(eventData);
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ error: "Errore nella creazione dell'evento" });
    }
  });

  // Get events
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Errore nel recupero degli eventi" });
    }
  });

  // Configure private channel
  app.post("/api/channels/private/:id/configure", async (req, res) => {
    try {
      const channelId = parseInt(req.params.id);
      await storage.configurePrivateChannel(channelId);
      res.json({ success: true, message: "Configurazione canale aggiornata" });
    } catch (error) {
      console.error("Error configuring channel:", error);
      res.status(500).json({ error: "Errore nella configurazione del canale" });
    }
  });

  // Close private channel
  app.delete("/api/channels/private/:id", async (req, res) => {
    try {
      const channelId = parseInt(req.params.id);
      await storage.closeDashboardChannel(channelId);
      res.json({ success: true, message: "Canale chiuso con successo" });
    } catch (error) {
      console.error("Error closing channel:", error);
      res.status(500).json({ error: "Errore nella chiusura del canale" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
