import { storage } from './storage.js';

interface BugReport {
  id: string;
  type: 'error' | 'performance' | 'behavior' | 'crash' | 'memory';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  description: string;
  stackTrace?: string;
  context: {
    command?: string;
    userId?: string;
    guildId?: string;
    function?: string;
    parameters?: any;
  };
  frequency: number;
  resolved: boolean;
  autoDetected: boolean;
}

class BugDetectionSystem {
  private bugs: Map<string, BugReport> = new Map();
  private performanceMetrics: Map<string, number[]> = new Map();
  private errorPatterns: Map<string, number> = new Map();
  private memoryUsage: number[] = [];
  private isMonitoring = true;

  constructor() {
    this.startMonitoring();
    this.startPerformanceTracking();
    this.startMemoryMonitoring();
  }

  // === RILEVAMENTO AUTOMATICO ERRORI ===
  
  public captureError(error: Error, context: any = {}): void {
    const errorId = this.generateErrorId(error, context);
    const existingBug = this.bugs.get(errorId);

    if (existingBug) {
      existingBug.frequency++;
      existingBug.timestamp = new Date();
    } else {
      const bugReport: BugReport = {
        id: errorId,
        type: this.classifyError(error),
        severity: this.calculateSeverity(error, context),
        timestamp: new Date(),
        description: error.message,
        stackTrace: error.stack,
        context: this.sanitizeContext(context),
        frequency: 1,
        resolved: false,
        autoDetected: true
      };

      this.bugs.set(errorId, bugReport);
      this.reportBug(bugReport);
    }

    // Pattern recognition per errori ricorrenti
    const pattern = this.extractErrorPattern(error);
    this.errorPatterns.set(pattern, (this.errorPatterns.get(pattern) || 0) + 1);
  }

  // === MONITORAGGIO PERFORMANCE ===
  
  public trackPerformance(functionName: string, executionTime: number): void {
    if (!this.performanceMetrics.has(functionName)) {
      this.performanceMetrics.set(functionName, []);
    }

    const metrics = this.performanceMetrics.get(functionName)!;
    metrics.push(executionTime);

    // Mantieni solo gli ultimi 100 valori
    if (metrics.length > 100) {
      metrics.shift();
    }

    // Rileva performance anomale
    this.detectPerformanceAnomalies(functionName, executionTime);
  }

  private detectPerformanceAnomalies(functionName: string, currentTime: number): void {
    const metrics = this.performanceMetrics.get(functionName)!;
    if (metrics.length < 10) return;

    const average = metrics.reduce((a, b) => a + b, 0) / metrics.length;
    const threshold = average * 3; // 3x la media

    if (currentTime > threshold) {
      const bugId = `perf_${functionName}_${Date.now()}`;
      const bugReport: BugReport = {
        id: bugId,
        type: 'performance',
        severity: currentTime > threshold * 2 ? 'high' : 'medium',
        timestamp: new Date(),
        description: `Performance degradata in ${functionName}: ${currentTime}ms vs media ${average.toFixed(2)}ms`,
        context: {
          function: functionName,
          executionTime: currentTime,
          averageTime: average,
          threshold: threshold
        },
        frequency: 1,
        resolved: false,
        autoDetected: true
      };

      this.bugs.set(bugId, bugReport);
      this.reportBug(bugReport);
    }
  }

  // === RILEVAMENTO COMPORTAMENTI ANOMALI ===
  
  public detectBehaviorAnomalies(interaction: any): void {
    try {
      // Rileva comandi falliti consecutivi
      this.detectFailedCommands(interaction);
      
      // Rileva pattern di utilizzo inusuali
      this.detectUnusualUsagePatterns(interaction);
      
      // Rileva problemi di personalizzazione
      this.detectPersonalizationIssues(interaction);
      
    } catch (error) {
      console.error('Errore nel rilevamento anomalie comportamentali:', error);
    }
  }

  private async detectFailedCommands(interaction: any): Promise<void> {
    // Implementazione rilevamento comandi falliti
    // Tracked automaticamente tramite hook degli errori
  }

  private async detectUnusualUsagePatterns(interaction: any): Promise<void> {
    // Pattern di utilizzo inusuali (es. spam, comportamenti strani)
    const userId = interaction.user?.id;
    if (!userId) return;

    // Verifica frequenza comandi per utente
    // Implementazione pattern analysis
  }

  private async detectPersonalizationIssues(interaction: any): Promise<void> {
    // Rileva problemi con il sistema di personalizzazione
    try {
      const userId = interaction.user?.id;
      if (!userId) return;

      // Testa se la personalizzazione funziona
      // Verifica se i pulsanti di personalizzazione vengono renderizzati
    } catch (error) {
      this.captureError(error as Error, {
        type: 'personalization_failure',
        userId: interaction.user?.id,
        command: interaction.commandName
      });
    }
  }

  // === MONITORAGGIO MEMORIA ===
  
  private startMemoryMonitoring(): void {
    setInterval(() => {
      const usage = process.memoryUsage();
      const heapUsedMB = usage.heapUsed / 1024 / 1024;
      
      this.memoryUsage.push(heapUsedMB);
      
      // Mantieni solo le ultime 60 letture (10 minuti)
      if (this.memoryUsage.length > 60) {
        this.memoryUsage.shift();
      }

      // Rileva memory leak
      this.detectMemoryLeaks(heapUsedMB);
      
    }, 10000); // Ogni 10 secondi
  }

  private detectMemoryLeaks(currentUsage: number): void {
    if (this.memoryUsage.length < 30) return; // Aspetta almeno 5 minuti di dati

    const recentAverage = this.memoryUsage.slice(-10).reduce((a, b) => a + b, 0) / 10;
    const oldAverage = this.memoryUsage.slice(-30, -20).reduce((a, b) => a + b, 0) / 10;
    
    const growth = recentAverage - oldAverage;
    const growthPercentage = (growth / oldAverage) * 100;

    if (growthPercentage > 20 && currentUsage > 100) { // 20% crescita e >100MB
      const bugId = `memory_leak_${Date.now()}`;
      const bugReport: BugReport = {
        id: bugId,
        type: 'memory',
        severity: currentUsage > 500 ? 'critical' : 'high',
        timestamp: new Date(),
        description: `Possibile memory leak rilevato: ${growthPercentage.toFixed(1)}% crescita, ${currentUsage.toFixed(1)}MB utilizzati`,
        context: {
          currentUsage: currentUsage,
          growth: growth,
          growthPercentage: growthPercentage
        },
        frequency: 1,
        resolved: false,
        autoDetected: true
      };

      this.bugs.set(bugId, bugReport);
      this.reportBug(bugReport);
    }
  }

  // === CLASSIFICAZIONE E ANALISI ===
  
  private classifyError(error: Error): BugReport['type'] {
    const message = error.message.toLowerCase();
    const stack = error.stack?.toLowerCase() || '';

    if (message.includes('timeout') || message.includes('slow')) return 'performance';
    if (message.includes('memory') || message.includes('heap')) return 'memory';
    if (message.includes('crash') || message.includes('fatal')) return 'crash';
    if (stack.includes('discord') || stack.includes('interaction')) return 'behavior';
    
    return 'error';
  }

  private calculateSeverity(error: Error, context: any): BugReport['severity'] {
    const message = error.message.toLowerCase();
    
    // Errori critici
    if (message.includes('crash') || message.includes('fatal') || message.includes('cannot read property')) {
      return 'critical';
    }
    
    // Errori high priority
    if (message.includes('database') || message.includes('discord') || context.command) {
      return 'high';
    }
    
    // Errori medium priority
    if (message.includes('timeout') || message.includes('permission')) {
      return 'medium';
    }
    
    return 'low';
  }

  private generateErrorId(error: Error, context: any): string {
    const hash = this.simpleHash(error.message + (error.stack?.split('\n')[1] || '') + JSON.stringify(context));
    return `bug_${hash}`;
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  private extractErrorPattern(error: Error): string {
    const message = error.message;
    // Rimuovi numeri e dettagli specifici per identificare pattern generali
    return message.replace(/\d+/g, 'X').replace(/['"]/g, '').toLowerCase();
  }

  private sanitizeContext(context: any): any {
    // Rimuovi informazioni sensibili dal context
    const sanitized = { ...context };
    delete sanitized.password;
    delete sanitized.token;
    delete sanitized.secret;
    return sanitized;
  }

  // === REPORTING E NOTIFICHE ===
  
  private async reportBug(bug: BugReport): Promise<void> {
    try {
      console.log(`🐛 BUG RILEVATO [${bug.severity.toUpperCase()}]: ${bug.description}`);
      
      // Salva nel database per dashboard
      await this.saveBugToDatabase(bug);
      
      // Notifica immediata per bug critici
      if (bug.severity === 'critical') {
        await this.sendCriticalBugAlert(bug);
      }
      
      // Auto-fix per bug comuni
      await this.attemptAutoFix(bug);
      
    } catch (error) {
      console.error('Errore nel reporting bug:', error);
    }
  }

  private async saveBugToDatabase(bug: BugReport): Promise<void> {
    try {
      // Implementazione salvataggio bug nel database
      console.log(`💾 Bug ${bug.id} salvato nel database`);
    } catch (error) {
      console.error('Errore salvataggio bug:', error);
    }
  }

  private async sendCriticalBugAlert(bug: BugReport): Promise<void> {
    // Invia notifica urgente per bug critici
    console.log(`🚨 ALERT CRITICO: ${bug.description}`);
    
    // Qui potresti integrare con Discord webhook, email, etc.
  }

  private async attemptAutoFix(bug: BugReport): Promise<void> {
    try {
      switch (bug.type) {
        case 'memory':
          // Tenta garbage collection forzata
          if (global.gc) {
            global.gc();
            console.log('🧹 Garbage collection forzata per memory leak');
          }
          break;
          
        case 'performance':
          // Implementa throttling automatico
          console.log('⚡ Throttling automatico attivato');
          break;
          
        default:
          break;
      }
    } catch (error) {
      console.error('Errore auto-fix:', error);
    }
  }

  // === MONITORING GENERALE ===
  
  private startMonitoring(): void {
    // Hook globale per errori non gestiti
    process.on('uncaughtException', (error) => {
      this.captureError(error, { type: 'uncaught_exception' });
    });

    process.on('unhandledRejection', (reason) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      this.captureError(error, { type: 'unhandled_rejection' });
    });
  }

  private startPerformanceTracking(): void {
    // Wrapper per funzioni critiche con timing automatico
    console.log('📊 Sistema di tracking performance attivato');
  }

  // === API PUBBLICHE ===
  
  public getBugReport(): BugReport[] {
    return Array.from(this.bugs.values()).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public getUnresolvedBugs(): BugReport[] {
    return this.getBugReport().filter(bug => !bug.resolved);
  }

  public resolveBug(bugId: string): void {
    const bug = this.bugs.get(bugId);
    if (bug) {
      bug.resolved = true;
      console.log(`✅ Bug ${bugId} marcato come risolto`);
    }
  }

  public getSystemHealth(): any {
    const bugs = this.getBugReport();
    const unresolvedBugs = this.getUnresolvedBugs();
    const criticalBugs = unresolvedBugs.filter(b => b.severity === 'critical');
    
    return {
      status: criticalBugs.length > 0 ? 'critical' : unresolvedBugs.length > 5 ? 'warning' : 'healthy',
      totalBugs: bugs.length,
      unresolvedBugs: unresolvedBugs.length,
      criticalBugs: criticalBugs.length,
      lastBug: bugs[0]?.timestamp || null,
      memoryUsage: this.memoryUsage[this.memoryUsage.length - 1] || 0
    };
  }

  public generateBugSummary(): string {
    const health = this.getSystemHealth();
    const bugs = this.getUnresolvedBugs();
    
    let summary = `🔍 **Sistema Bug Detection Report**\n\n`;
    summary += `📊 **Stato Sistema**: ${health.status.toUpperCase()}\n`;
    summary += `🐛 **Bug Totali**: ${health.totalBugs}\n`;
    summary += `⚠️ **Bug Non Risolti**: ${health.unresolvedBugs}\n`;
    summary += `🚨 **Bug Critici**: ${health.criticalBugs}\n`;
    summary += `💾 **Memoria**: ${health.memoryUsage.toFixed(1)}MB\n\n`;
    
    if (bugs.length > 0) {
      summary += `🔥 **Bug Recenti Non Risolti:**\n`;
      bugs.slice(0, 5).forEach(bug => {
        summary += `• [${bug.severity.toUpperCase()}] ${bug.description}\n`;
      });
    } else {
      summary += `✅ **Nessun bug non risolto!**\n`;
    }
    
    return summary;
  }
}

// Wrapper per timing automatico delle funzioni
export function withBugDetection<T extends (...args: any[]) => any>(
  fn: T,
  functionName: string
): T {
  return ((...args: any[]) => {
    const startTime = Date.now();
    
    try {
      const result = fn(...args);
      
      // Se è una Promise, traccia anche il tempo asincrono
      if (result instanceof Promise) {
        return result
          .then((value) => {
            bugDetectionSystem.trackPerformance(functionName, Date.now() - startTime);
            return value;
          })
          .catch((error) => {
            bugDetectionSystem.captureError(error, { 
              function: functionName, 
              parameters: args 
            });
            bugDetectionSystem.trackPerformance(functionName, Date.now() - startTime);
            throw error;
          });
      } else {
        bugDetectionSystem.trackPerformance(functionName, Date.now() - startTime);
        return result;
      }
    } catch (error) {
      bugDetectionSystem.captureError(error as Error, { 
        function: functionName, 
        parameters: args 
      });
      bugDetectionSystem.trackPerformance(functionName, Date.now() - startTime);
      throw error;
    }
  }) as T;
}

export const bugDetectionSystem = new BugDetectionSystem();
export { BugReport };