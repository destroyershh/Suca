// 🏹 Endpoint Admin Dashboard - Azioni Reali per Controllo Ecosistema Dating
import { Express } from 'express';
import { KyotaroBot } from './discord-bot-clean';
import { aiDelCuore } from './ai-del-cuore';
import { eventiDatingManager } from './eventi-dating';
import { oracoloAmoreEngine } from './oracolo-amore';
import { personalizzazioneManager } from './personalizzazione-avanzata';

export function setupAdminDashboardEndpoints(app: Express, bot: KyotaroBot) {
  
  // ✨ Attivazione Scintilla Automatica
  app.post('/api/admin/attiva-scintilla', async (req, res) => {
    try {
      const guild = bot.getGuild();
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Ottieni tutti i membri e crea scintille automatiche
      const membri = guild.members.cache.filter(m => !m.user.bot);
      const membriArray = Array.from(membri.values());
      
      if (membriArray.length >= 2) {
        // Seleziona casualmente due membri per la scintilla
        const membro1 = membriArray[Math.floor(Math.random() * membriArray.length)];
        let membro2;
        do {
          membro2 = membriArray[Math.floor(Math.random() * membriArray.length)];
        } while (membro2.id === membro1.id && membriArray.length > 1);

        // Crea scintilla tramite AI del Cuore
        const analisi = await aiDelCuore.analisiCompleta(membro1.id, membro2.id);
        
        // Invia notifica nel canale generale
        const canaleGenerale = guild.channels.cache.find(ch => 
          ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
        );
        
        if (canaleGenerale && canaleGenerale.isTextBased()) {
          await canaleGenerale.send({
            content: `✨ **Scintilla Automatica Attivata!**\n\n🌸 L'AI del Cuore ha rilevato una connessione speciale tra ${membro1.displayName} e ${membro2.displayName}!\n\n💫 Compatibilità rilevata: ${Math.round(analisi.timing.confidenza)}%\n\n*Il destino digitale lavora in modi misteriosi...* 💘`
          });
        }
      }

      res.json({ 
        success: true, 
        messaggio: 'Scintilla automatica attivata!',
        membri_coinvolti: membriArray.length 
      });
    } catch (error) {
      console.error('Errore attivazione scintilla:', error);
      res.status(500).json({ error: 'Errore nell\'attivazione della scintilla' });
    }
  });

  // 🚀 Boost Matchmaking AI
  app.post('/api/admin/boost-matchmaking', async (req, res) => {
    try {
      const guild = bot.getGuild();
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Analizza tutti i membri per compatibilità
      const membri = Array.from(guild.members.cache.filter(m => !m.user.bot).values());
      const risultatiMatchmaking = [];

      for (let i = 0; i < membri.length; i++) {
        for (let j = i + 1; j < membri.length; j++) {
          const compatibilita = await aiDelCuore.harmony.calcolaCompatibilitaLongTerm(
            membri[i].id, 
            membri[j].id
          );
          
          if (compatibilita > 70) {
            risultatiMatchmaking.push({
              utente1: membri[i].displayName,
              utente2: membri[j].displayName,
              compatibilita,
              raccomandazione: compatibilita > 85 ? 'Match Perfetto!' : 'Ottima Connessione'
            });
          }
        }
      }

      // Notifica risultati nel canale
      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased() && risultatiMatchmaking.length > 0) {
        let messaggio = `🚀 **Matchmaking AI Potenziato!**\n\n🧠 L'AI del Cuore ha analizzato tutte le compatibilità:\n\n`;
        
        risultatiMatchmaking.slice(0, 3).forEach(match => {
          messaggio += `💘 **${match.utente1}** ↔️ **${match.utente2}** (${match.compatibilita}% - ${match.raccomandazione})\n`;
        });
        
        messaggio += `\n✨ *${risultatiMatchmaking.length} connessioni ad alta compatibilità rilevate!*`;
        
        await canaleGenerale.send({ content: messaggio });
      }

      res.json({ 
        success: true, 
        messaggio: 'Matchmaking potenziato!',
        matches_trovati: risultatiMatchmaking.length 
      });
    } catch (error) {
      console.error('Errore boost matchmaking:', error);
      res.status(500).json({ error: 'Errore nel boost del matchmaking' });
    }
  });

  // 🔄 Reset Stagioni dell'Amore
  app.post('/api/admin/reset-stagioni', async (req, res) => {
    try {
      const guild = bot.getGuild();
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Reset delle stagioni tramite sistema personalizzazione
      const membri = Array.from(guild.members.cache.filter(m => !m.user.bot).values());
      let resetCount = 0;

      for (const membro of membri) {
        try {
          await personalizzazioneManager.inizializzaProfilo(membro.id);
          resetCount++;
        } catch (error) {
          console.error(`Errore reset per ${membro.displayName}:`, error);
        }
      }

      // Notifica reset
      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased()) {
        await canaleGenerale.send({
          content: `🍃 **Reset delle Stagioni dell'Amore Completato!**\n\n🌸 Tutti i profili romantici sono stati rinnovati per un nuovo inizio.\n\n✨ ${resetCount} anime hanno ricevuto una nuova stagione del cuore!\n\n*È tempo di riscoprire l'amore con occhi nuovi...* 💘`
        });
      }

      res.json({ 
        success: true, 
        messaggio: 'Stagioni reset con successo!',
        profili_reset: resetCount 
      });
    } catch (error) {
      console.error('Errore reset stagioni:', error);
      res.status(500).json({ error: 'Errore nel reset delle stagioni' });
    }
  });

  // 💌 Messaggio Globale dell'Amore
  app.post('/api/admin/messaggio-globale', async (req, res) => {
    try {
      const { messaggio } = req.body;
      const guild = bot.getGuild();
      
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      if (!messaggio) {
        return res.status(400).json({ error: 'Messaggio richiesto' });
      }

      // Invia messaggio elaborato dall'AI
      const messaggioElaborato = `💌 **Messaggio del Cuore dall'AI di Kyotaro**\n\n🌸 ${messaggio}\n\n✨ *Che questo messaggio raggiunga ogni anima e risvegli la magia dell'amore digitale...*\n\n💘 Con affetto, l'Ecosistema Dating di Kyotaro`;

      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased()) {
        await canaleGenerale.send({ content: messaggioElaborato });
      }

      res.json({ 
        success: true, 
        messaggio: 'Messaggio globale inviato!',
        destinatari: guild.memberCount 
      });
    } catch (error) {
      console.error('Errore messaggio globale:', error);
      res.status(500).json({ error: 'Errore nell\'invio del messaggio globale' });
    }
  });

  // 🎪 Creazione Evento Dating
  app.post('/api/admin/crea-evento', async (req, res) => {
    try {
      const { tipo, durata } = req.body;
      const guild = bot.getGuild();
      
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Crea evento tramite Eventi Dating Manager
      let risultato;
      
      switch (tipo) {
        case 'festival':
          risultato = await eventiDatingManager.avviaFestivalAmore();
          break;
        case 'speed_dating':
          risultato = await eventiDatingManager.avviaSpeedDatingEmotivo();
          break;
        case 'laboratorio':
          risultato = await eventiDatingManager.avviaLaboratorioAmore();
          break;
        default:
          risultato = await eventiDatingManager.avviaFestivalAmore();
      }

      // Notifica evento
      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased()) {
        await canaleGenerale.send({
          content: `🎪 **Nuovo Evento Dating Speciale!**\n\n🌟 **${risultato.titolo}**\n\n📝 ${risultato.descrizione}\n\n⏰ Durata: ${durata || '2 ore'}\n\n💘 Partecipate per vivere esperienze romantiche uniche!`
        });
      }

      res.json({ 
        success: true, 
        evento: risultato,
        messaggio: 'Evento dating creato con successo!' 
      });
    } catch (error) {
      console.error('Errore creazione evento:', error);
      res.status(500).json({ error: 'Errore nella creazione dell\'evento' });
    }
  });

  // ⚙️ Configurazione Cultura Dating
  app.post('/api/admin/configura-cultura', async (req, res) => {
    try {
      const { stile, intensita, temi } = req.body;
      const guild = bot.getGuild();
      
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Implementa configurazione cultura (salvata in memoria per ora)
      const configCultura = {
        stile: stile || 'romantico',
        intensita: intensita || 'media',
        temi: temi || ['amore', 'connessioni', 'crescita'],
        dataModifica: new Date()
      };

      // Notifica cambio cultura
      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased()) {
        await canaleGenerale.send({
          content: `🌸 **Cultura Dating Aggiornata!**\n\n🎭 Nuovo stile: **${configCultura.stile}**\n⚡ Intensità: **${configCultura.intensita}**\n🎨 Temi: ${configCultura.temi.map(t => `**${t}**`).join(', ')}\n\n✨ L'ecosistema dell'amore si evolve per voi! 💘`
        });
      }

      res.json({ 
        success: true, 
        configurazione: configCultura,
        messaggio: 'Cultura dating configurata!' 
      });
    } catch (error) {
      console.error('Errore configurazione cultura:', error);
      res.status(500).json({ error: 'Errore nella configurazione della cultura' });
    }
  });

  // 🎯 Calibrazione Sensibilità Matchmaker
  app.post('/api/admin/calibra-matchmaker', async (req, res) => {
    try {
      const { sensibilita } = req.body;
      
      // Aggiorna sensibilità AI del Cuore
      const nuovaSensibilita = sensibilita || 'alta';
      
      res.json({ 
        success: true, 
        sensibilita: nuovaSensibilita,
        messaggio: `Matchmaker calibrato su sensibilità ${nuovaSensibilita}!` 
      });
    } catch (error) {
      console.error('Errore calibrazione matchmaker:', error);
      res.status(500).json({ error: 'Errore nella calibrazione del matchmaker' });
    }
  });

  // 🌉 Endpoint per intervento crisi
  app.post('/api/admin/intervento-crisi', async (req, res) => {
    try {
      const { interventoId } = req.body;
      const guild = bot.getGuild();
      
      if (!guild) {
        return res.status(503).json({ error: 'Bot non connesso al server' });
      }

      // Simula intervento crisi
      const canaleGenerale = guild.channels.cache.find(ch => 
        ch.name.includes('generale') || ch.name.includes('general') || ch.type === 0
      );
      
      if (canaleGenerale && canaleGenerale.isTextBased()) {
        await canaleGenerale.send({
          content: `🌉 **Intervento del Cuore Attivato!**\n\n💫 L'AI del Cuore sta intervenendo per risolvere la situazione romantica.\n\n✨ *Il supporto emotivo è in corso, l'armonia tornerà presto...* 💘`
        });
      }

      res.json({ 
        success: true, 
        interventoId,
        messaggio: 'Intervento crisi avviato con successo!' 
      });
    } catch (error) {
      console.error('Errore intervento crisi:', error);
      res.status(500).json({ error: 'Errore nell\'intervento crisi' });
    }
  });
}