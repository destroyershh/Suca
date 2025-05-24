# 🌸 GUIDA DEFINITIVA PER RISOLVERE I PERMESSI DEL BOT

## Il Problema
Il bot Kyotaro non riesce a bannare/kickare/timeout utenti perché **NON HA I PERMESSI NECESSARI** su Discord.

## Soluzione Garantita (Fai ESATTAMENTE questi passaggi)

### METODO 1: Permessi Manuali (RACCOMANDATO)
1. **Apri Discord** sul computer (non mobile)
2. **Vai nel tuo server** "L'angolo Segreto"
3. **Clicca sull'icona del server** in alto a sinistra
4. **Seleziona "Impostazioni Server"**
5. **Clicca su "Ruoli"** nel menu laterale
6. **Trova il ruolo "@Kyotaro"** (o qualunque sia il nome del bot)
7. **Clicca sul ruolo del bot**
8. **Scorri verso il basso** fino alla sezione "Permessi Generali"
9. **ATTIVA QUESTI PERMESSI:**
   - ✅ **Administrator** (questo risolve tutto in un colpo)
   - ✅ **Ban Members**
   - ✅ **Kick Members** 
   - ✅ **Moderate Members**
   - ✅ **Manage Messages**
   - ✅ **Manage Roles**
10. **Clicca "Salva Modifiche"**

### METODO 2: Re-invita il Bot
Usa questo link esatto:
```
https://discord.com/api/oauth2/authorize?client_id=1375518167832723476&permissions=8&scope=bot%20applications.commands&guild_id=1375524486090068048
```

## Come Verificare se Funziona
1. Torna nella dashboard staff
2. Prova a bannare uno degli utenti
3. Se funziona, vedrai il ban apparire su Discord
4. Se non funziona, ripeti i passaggi sopra

## Note Importanti
- Il bot DEVE avere il ruolo **SOPRA** i ruoli degli utenti che vuoi moderare
- Se dai "Administrator" risolvi tutti i problemi di permessi
- I permessi si aggiornano immediatamente, non serve riavviare nulla