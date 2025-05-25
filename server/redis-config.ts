// 🔴 Configurazione Redis Ottimizzata per Ecosistema Dating
import { createClient } from 'redis';

class RedisManager {
  private client: any = null;
  private isConnected: boolean = false;

  async initialize(): Promise<void> {
    try {
      this.client = createClient({
        socket: {
          host: 'localhost',
          port: 6379,
          connectTimeout: 5000,
          lazyConnect: true
        },
        database: 0
      });

      this.client.on('connect', () => {
        console.log('🔴 Redis connesso con successo!');
        this.isConnected = true;
      });

      this.client.on('error', (err: any) => {
        console.log(`🔴 Redis errore: ${err.message} (modalità locale attiva)`);
        this.isConnected = false;
      });

      this.client.on('end', () => {
        console.log('🔴 Redis disconnesso');
        this.isConnected = false;
      });

      await this.client.connect();
    } catch (error) {
      console.log('🔴 Redis non disponibile, continuando in modalità locale');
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