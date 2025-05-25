// 🔴 Configurazione Redis Ottimizzata per Ecosistema Dating
import { createClient } from 'redis';

class RedisManager {
  private client: any = null;
  private isConnected: boolean = false;
  private hasLoggedStatus: boolean = false;

  async initialize(): Promise<void> {
    try {
      this.client = createClient({
        socket: {
          host: 'localhost',
          port: 6379,
          connectTimeout: 2000
        },
        database: 0
      });

      this.client.on('connect', () => {
        if (!this.hasLoggedStatus) {
          console.log('💾 Redis connesso - Funzionalità avanzate attive!');
          this.hasLoggedStatus = true;
        }
        this.isConnected = true;
      });

      this.client.on('error', (err: any) => {
        if (!this.hasLoggedStatus) {
          console.log('💾 Redis non disponibile - Modalità locale attivata automaticamente');
          this.hasLoggedStatus = true;
        }
        this.isConnected = false;
      });

      this.client.on('end', () => {
        this.isConnected = false;
      });

      // Connessione NON-BLOCCANTE per non fermare l'avvio del bot Discord
      this.client.connect().catch(() => {
        if (!this.hasLoggedStatus) {
          console.log('💾 Sistema operativo in modalità locale (Redis opzionale)');
          this.hasLoggedStatus = true;
        }
        this.isConnected = false;
      });
      
      // Attendi solo 500ms per Redis, poi continua con il bot Discord
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      if (!this.hasLoggedStatus) {
        console.log('💾 Sistema operativo in modalità locale');
        this.hasLoggedStatus = true;
      }
      this.isConnected = false;
    }
  }

  async set(key: string, value: any, expiry?: number): Promise<boolean> {
    try {
      if (!this.isConnected || !this.client) return false;
      
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      
      if (expiry) {
        await this.client.setEx(key, expiry, stringValue);
      } else {
        await this.client.set(key, stringValue);
      }
      
      return true;
    } catch (error) {
      return false;
    }
  }

  async get(key: string): Promise<any> {
    try {
      if (!this.isConnected || !this.client) return null;
      
      const value = await this.client.get(key);
      if (!value) return null;
      
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      return null;
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      if (!this.isConnected || !this.client) return false;
      await this.client.del(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  async keys(pattern: string): Promise<string[]> {
    try {
      if (!this.isConnected || !this.client) return [];
      return await this.client.keys(pattern);
    } catch (error) {
      return [];
    }
  }

  isReady(): boolean {
    return this.isConnected;
  }

  async cleanup(): Promise<void> {
    try {
      if (this.client) {
        await this.client.quit();
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  }
}

export const redisManager = new RedisManager();