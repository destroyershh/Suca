import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes, setBotInstance } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { KyotaroBot } from "./discord-bot-complete";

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
    
    log("💕 Avvio Kyotaro AI - Ecosistema Dating Rivoluzionario 2025...");
    log("🎯 FILOSOFIA CORE: TUTTO È DATING - Ogni interazione avvicina le anime gemelle");
    
    const { kyotaroEcosistemaDating2025 } = await import("./kyotaro-ecosistema-dating-2025");
    setBotInstance(kyotaroEcosistemaDating2025, app); // Collega l'ecosistema alle API
    
    log("🧠 AI del Cuore - Tre Motori dell'Amore:");
    log("   • Cupido Engine: Micro-segnali inconsci");
    log("   • Harmony Predictor: Compatibilità (400+ fattori)");
    log("   • Love Story Generator: Narrazioni romantiche");
    
    log("🚀 Connessione all'ecosistema dating in corso...");
    await kyotaroEcosistemaDating2025.login();
    log("✅ Kyotaro AI - Ecosistema Dating 2025 connesso!");
    
    // ✅ ATTIVA ENDPOINT CON DATI AUTENTICI DALL'ECOSISTEMA DATING
    const { setupRealDataEndpoints } = await import("./real-data-endpoints");
    setupRealDataEndpoints(app, kyotaroEcosistemaDating2025);
    
    log("💘 KYOTARO AI - ECOSISTEMA DATING RIVOLUZIONARIO 2025 OPERATIVO!");
    log("🌸 \"Dove ogni interazione è un passo verso l'amore autentico\"");
    log("🔮 Matching Quantico dell'Anima attivo");
    log("💫 Comandi romantici completi secondo documentazione:");
    log("   • /prima_scintilla - Bolle temporali romantiche");
    log("   • /lettera_anonima - Lettere elaborate dall'AI con caccia al tesoro");
    log("   • /sguardi_incrociati - Momenti sospesi con musica romantica");
    log("   • /danza_delle_anime - Connessione profonda in tre atti");
    log("   • /confessione_graduale - Intimità progressiva");
    log("   • /linguaggio_segreto_create - Linguaggi privati unici");
    log("🎭 Sistema completo di crescita relazionale e superamento difficoltà");
  } catch (error) {
    log("❌ ERRORE CRITICO nell'avvio del sistema:");
    console.error("Dettagli errore:", error);
    console.error("Stack trace:", error.stack);
  }
})();
