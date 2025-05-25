import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes, setBotInstance } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { KyotaroBot } from "./discord-bot-clean";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });

  // Avvia sistemi ottimizzati e bot Discord
  try {
    log("🔄 Inizializzazione sistemi avanzati...");
    
    // Inizializza Redis e TensorFlow.js ottimizzati
    log("🔄 Importazione moduli Redis e TensorFlow...");
    const { redisManager } = await import("./redis-config");
    const { tensorFlowOptimized } = await import("./tensorflow-optimized");
    log("✅ Moduli importati con successo!");
    
    log("🔄 Inizializzazione Redis...");
    await redisManager.initialize();
    log("✅ Redis inizializzato!");
    
    log("🔄 Inizializzazione TensorFlow.js...");
    await tensorFlowOptimized.initialize();
    log("✅ Sistemi Redis e TensorFlow.js inizializzati!");
    
    log("🔄 Avvio Kyotaro Bot Discord...");
    const kyotaroBot = new KyotaroBot();
    setBotInstance(kyotaroBot, app); // Collega il bot alle API e registra gli endpoint admin
    
    log("🔄 Connessione a Discord in corso...");
    await kyotaroBot.start();
    log("✅ Kyotaro Bot connesso a Discord!");
    
    // ✅ ATTIVA ENDPOINT CON DATI AUTENTICI DAL BOT DISCORD
    const { setupRealDataEndpoints } = await import("./real-data-endpoints");
    setupRealDataEndpoints(app, kyotaroBot);
    
    // 🏹 ATTIVA ENDPOINT ADMIN PER DASHBOARD FUNZIONALE
    const { setupAdminDashboardEndpoints } = await import("./dashboard-admin-endpoints");
    setupAdminDashboardEndpoints(app, kyotaroBot);
    
    log("🌸 SISTEMA COMPLETAMENTE OPERATIVO!");
    log("🔧 Dashboard collegata con DATI AUTENTICI dal bot Discord!");
    log("💘 Tutti i comandi romantici ora disponibili!");
  } catch (error) {
    log("❌ ERRORE CRITICO nell'avvio del sistema:");
    console.error("Dettagli errore:", error);
    console.error("Stack trace:", error.stack);
  }
})();
