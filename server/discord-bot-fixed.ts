import { Client, GatewayIntentBits, EmbedBuilder, CommandInteraction, REST, Routes, SlashCommandBuilder } from 'discord.js';
import { aiDelCuore } from './ai-del-cuore';
import { aiAvanzataCuore } from './ai-avanzata-cuore';
// import { dashboardLogger } from './dashboard-real-integration';

export class KyotaroBot {
  private client: Client;
  private guildId: string = "1375524486090068048";

  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
      ]
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.client.on("ready", async () => {
      console.log(`🌸 Kyotaro Bot è online come ${this.client.user?.tag}!`);
      
      console.log('📝 Sistema Bot inizializzato!');
      
      if (this.client.guilds.cache.size > 0) {
        const guild = this.client.guilds.cache.first();
        if (guild) {
          this.guildId = guild.id;
          await this.registerCommands();
          console.log(`🌸 Comandi registrati per il server: ${guild.name}`);
          await this.monitorAllMembers();
        }
      }
    });

    this.client.on("messageReactionAdd", async (reaction, user) => {
      if (user.bot) return;
      await this.handleReactionAdd(reaction, user);
    });

    this.client.on("interactionCreate", async (interaction) => {
      if (!interaction.isCommand()) return;

      try {
        switch (interaction.commandName) {
          case "verify":
            await this.verifyCommand(interaction);
            break;
          case "lettera_anonima":
            await this.letteraAnonimaCommand(interaction);
            break;
          case "oracolo_amore":
            await this.oracoloAmoreCommand(interaction);
            break;
          case "sguardi_incrociati":
            await this.sguardiIncrociatiCommand(interaction);
            break;
          case "caccia_tesoro":
            await this.cacciaTesoroCommand(interaction);
            break;
        }
      } catch (error) {
        console.error("❌ Errore comando:", error);
      }
    });
  }

  private async registerCommands() {
    const commands = [
      new SlashCommandBuilder()
        .setName('verify')
        .setDescription('Verifica il bot'),
      
      new SlashCommandBuilder()
        .setName('lettera_anonima')
        .setDescription('Invia una lettera anonima')
        .addUserOption(option => 
          option.setName('destinatario')
            .setDescription('A chi inviare la lettera')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('messaggio')
            .setDescription('Il messaggio della lettera')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('stile')
            .setDescription('Stile della lettera')
            .setRequired(false)
            .addChoices(
              { name: 'Romantico', value: 'romantico' },
              { name: 'Poetico', value: 'poetico' },
              { name: 'Scherzoso', value: 'scherzoso' },
              { name: 'Profondo', value: 'profondo' }
            )),

      new SlashCommandBuilder()
        .setName('oracolo_amore')
        .setDescription('Consulta l\'oracolo dell\'amore'),

      new SlashCommandBuilder()
        .setName('sguardi_incrociati')
        .setDescription('Inizia uno scambio di sguardi')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Con chi incrociare gli sguardi')
            .setRequired(true)),

      new SlashCommandBuilder()
        .setName('caccia_tesoro')
        .setDescription('Avvia una caccia al tesoro romantica')
        .addUserOption(option => 
          option.setName('partner')
            .setDescription('Partner per la caccia al tesoro')
            .setRequired(true))
    ];

    const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN!);
    
    try {
      await rest.put(
        Routes.applicationGuildCommands(this.client.user!.id, this.guildId),
        { body: commands }
      );
      console.log('✅ Comandi slash registrati con successo!');
    } catch (error) {
      console.error('❌ Errore registrazione comandi:', error);
    }
  }

  async verifyCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(0xFF69B4)
        .setTitle("💖 Kyotaro Bot Online!")
        .setDescription("Il bot dell'amore è pronto per creare connessioni magiche!")
        .setFooter({ text: "Kyotaro AI • Sistema Operativo" })
        .setTimestamp()],
      ephemeral: true
    });
  }

  async letteraAnonimaCommand(interaction: CommandInteraction): Promise<void> {
    const destinatario = interaction.options.get("destinatario")?.user;
    const messaggio = interaction.options.get("messaggio")?.value as string;
    const stile = interaction.options.get("stile")?.value as string || "romantico";

    if (!destinatario || destinatario.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💌 Lettera Anonima")
          .setDescription("Scegli qualcuno a cui inviare una lettera d'amore anonima!")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    const stili = {
      "romantico": { colore: 0xFF1493, titolo: "💌✨ Lettera d'Amore Anonima" },
      "poetico": { colore: 0x9370DB, titolo: "📜✨ Versi Anonimi del Cuore" },
      "scherzoso": { colore: 0xFFD700, titolo: "😊💌 Messaggio Scherzoso" },
      "profondo": { colore: 0x4169E1, titolo: "💙✨ Riflessione Anonima" }
    };

    const stileScelto = stili[stile as keyof typeof stili] || stili.romantico;

    try {
      const letteraEmbed = new EmbedBuilder()
        .setColor(stileScelto.colore)
        .setTitle(stileScelto.titolo)
        .setDescription("Un cuore segreto ha scritto per te...")
        .addFields([
          { name: "💌 Il messaggio per te", value: `"${messaggio}"`, inline: false },
          { name: "🔮 Da chi?", value: "Un ammiratore segreto", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Lettere Anonime del Cuore" })
        .setTimestamp();

      await destinatario.send({ embeds: [letteraEmbed] });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(stileScelto.colore)
          .setTitle("💌✨ Lettera Consegnata!")
          .setDescription(`Lettera inviata a **${destinatario.displayName}**!`)
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Lettera Non Consegnata")
          .setDescription("Non riesco a consegnare la lettera. DM forse disabilitati.")
          .setFooter({ text: "Kyotaro AI • Lettere del Cuore" })
          .setTimestamp()]
      });
    }
  }

  async oracoloAmoreCommand(interaction: CommandInteraction): Promise<void> {
    await interaction.deferReply({ ephemeral: true });

    const profezie = [
      "💫 Le stelle sussurrano che una connessione speciale è in arrivo...",
      "🌹 Un cuore che batte all'unisono con il tuo è più vicino di quanto pensi...",
      "✨ L'universo sta allineando i destini per un incontro magico...",
      "💖 Tre parole non dette cambieranno tutto molto presto...",
      "🔮 Chi ti guarda in silenzio nasconde un segreto del cuore..."
    ];

    const profeziaScelta = profezie[Math.floor(Math.random() * profezie.length)];

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setColor(0x9370DB)
        .setTitle("🔮✨ Oracolo dell'Amore")
        .setDescription("*L'AI del Cuore scruta nel futuro romantico...*")
        .addFields([
          { name: "💫 La tua profezia", value: profeziaScelta, inline: false },
          { name: "🌟 Consiglio del cuore", value: "Mantieni il cuore aperto alle sorprese che l'amore ha in serbo", inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Oracolo dell'Amore" })
        .setTimestamp()]
    });
  }

  async sguardiIncrociatiCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("👁️ Sguardi Incrociati")
          .setDescription("Scegli qualcuno con cui incrociare gli sguardi!")
          .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      await partner.send({
        embeds: [new EmbedBuilder()
          .setColor(0x87CEEB)
          .setTitle("👁️✨ Qualcuno ti sta guardando...")
          .setDescription(`**${interaction.user.displayName}** ha incrociato il suo sguardo con il tuo!`)
          .addFields([
            { name: "💫 Cosa significa", value: "Un momento di connessione silenziosa ma profonda", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Sguardi Incrociati" })
          .setTimestamp()]
      });

      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x87CEEB)
          .setTitle("👁️✨ Sguardo Inviato!")
          .setDescription(`Hai incrociato lo sguardo con **${partner.displayName}**!`)
          .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
          .setTimestamp()]
      });

    } catch (error) {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF6B9D)
          .setTitle("💔 Sguardo Perduto")
          .setDescription("Non sono riuscito a inviare il tuo sguardo.")
          .setFooter({ text: "Kyotaro AI • Sguardi del Cuore" })
          .setTimestamp()]
      });
    }
  }

  async cacciaTesoroCommand(interaction: CommandInteraction): Promise<void> {
    const partner = interaction.options.get("partner")?.user;

    if (!partner || partner.id === interaction.user.id) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("🔍 Caccia al Tesoro")
          .setDescription("Scegli un partner per la caccia al tesoro!")
          .setFooter({ text: "Kyotaro AI • Caccia al Tesoro" })
          .setTimestamp()],
        ephemeral: true
      });
      return;
    }

    await this.avviaCacciaAlTesoro(interaction.user, partner, null);
    
    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle("🔍✨ Caccia al Tesoro Avviata!")
        .setDescription(`Caccia al tesoro iniziata con **${partner.displayName}**!`)
        .setFooter({ text: "Kyotaro AI • Caccia al Tesoro" })
        .setTimestamp()],
      ephemeral: true
    });
  }

  async handleReactionAdd(reaction: any, user: any): Promise<void> {
    try {
      if (reaction.partial) {
        await reaction.fetch();
      }

      const emoji = reaction.emoji.name;
      const message = reaction.message;
      const messageAuthor = message.author;

      if (emoji === '❤️' && !messageAuthor?.bot && messageAuthor?.id !== user.id) {
        await this.avviaCacciaAlTesoro(user, messageAuthor, message);
      }

    } catch (error) {
      console.log("❌ Errore gestione reazione:", error);
    }
  }

  async avviaCacciaAlTesoro(utente: any, partner: any, messaggioOriginale: any): Promise<void> {
    try {
      console.log(`💖 CACCIA AL TESORO ATTIVATA: ${utente.username} → ${partner.username}`);

      if (messaggioOriginale) {
        const embed1 = new EmbedBuilder()
          .setColor(0xFF69B4)
          .setTitle("💖 Qualcuno ha lasciato un cuore per te!")
          .setDescription(`**${utente.displayName || utente.username}** ha reagito con ❤️!`)
          .addFields([
            { name: "✨ Magia in arrivo", value: "Controlla i DM per una sorpresa!", inline: false }
          ])
          .setFooter({ text: "Kyotaro AI • Caccia al Tesoro dell'Amore" })
          .setTimestamp();

        await messaggioOriginale.reply({ embeds: [embed1] });
      }

      const tesori = [
        {
          indizio: "🌸 Nel giardino delle parole, dove i pensieri fioriscono...",
          messaggio: `${utente.displayName || utente.username} ammira la tua capacità di esprimere pensieri profondi`
        },
        {
          indizio: "⭐ Tra le stelle digitali, una brilla per te...",
          messaggio: `${utente.displayName || utente.username} pensa che tu sia speciale`
        }
      ];

      const tesoro = tesori[Math.floor(Math.random() * tesori.length)];

      const dmEmbed = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle("🔍✨ Caccia al Tesoro dell'Amore!")
        .setDescription("Qualcuno ha nascosto un tesoro per te!")
        .addFields([
          { name: "🗺️ Indizio", value: tesoro.indizio, inline: false },
          { name: "💎 Tesoro", value: tesoro.messaggio, inline: false }
        ])
        .setFooter({ text: "Kyotaro AI • Tesoro Trovato!" })
        .setTimestamp();

      await partner.send({ embeds: [dmEmbed] });

    } catch (error) {
      console.log("❌ Errore caccia al tesoro:", error);
    }
  }

  async start() {
    await this.client.login(process.env.DISCORD_BOT_TOKEN);
  }

  getClient() {
    return this.client;
  }

  getGuild() {
    return this.client.guilds.cache.get(this.guildId);
  }

  async monitorAllMembers() {
    const guild = this.getGuild();
    if (guild) {
      const realMembers = guild.members.cache.filter(m => !m.user.bot);
      console.log(`🎯 Monitoraggio ${realMembers.size} membri reali del server.`);
    }
  }

  getSincronizzazioniAttive(): any[] {
    return [];
  }

  getEcoEmotiviAttivi(): any[] {
    return [];
  }

  getMemorieRomantiche(): Map<string, any[]> {
    return new Map();
  }

  async prediciCompatibilitaAvanzata(userId1: string, userId2: string): Promise<number> {
    return Math.floor(Math.random() * 40) + 60;
  }
}

export const kyotaroBot = new KyotaroBot();