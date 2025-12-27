import makeWASocket, { 
  useMultiFileAuthState, 
  DisconnectReason, 
  makeCacheableSignalKeyStore,
  type WASocket,
  type ConnectionState
} from '@whiskeysockets/baileys';
import { storage } from '../storage';
import pino from 'pino';
import fs from 'fs';
import path from 'path';

// Store active sockets in memory
const sessions = new Map<number, WASocket>();

export class WhatsAppManager {
  
  // Initialize all bots from DB on startup
  async initialize() {
    const bots = await storage.getBots();
    for (const bot of bots) {
      if (bot.status === 'connected' || bot.status === 'pairing') {
        this.startBot(bot.id, bot.phoneNumber);
      }
    }
  }

  async startBot(botId: number, phoneNumber: string) {
    // If already running, return existing
    if (sessions.has(botId)) return sessions.get(botId);

    const sessionDir = path.join(process.cwd(), 'server', 'sessions', `bot-${botId}`);
    
    // Ensure session directory exists
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

    const sock = makeWASocket({
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })),
      },
      printQRInTerminal: false,
      logger: pino({ level: 'silent' }) as any,
      browser: ["Chrome (Linux)", "Chrome", "110.0.5481.177"],
      generateHighQualityLinkPreview: true,
      syncFullHistory: true,
      markOnlineOnConnect: true,
      defaultQueryTimeoutMs: 60000,
      connectTimeoutMs: 60000,
    });

    sessions.set(botId, sock);

    sock.ev.on('creds.update', async () => {
      await saveCreds();
      // Ensure we mark as connected once registered
      if (sock.authState.creds.registered) {
        const bot = await storage.getBot(botId);
        if (bot && bot.status !== 'connected') {
          await storage.updateBotStatus(botId, 'connected');
        }
      }
    });

    sock.ev.on('connection.update', async (update: ConnectionState) => {
      const { connection, lastDisconnect, qr } = update;

      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as any)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log(`Bot ${botId} connection closed due to ${lastDisconnect?.error}, reconnecting: ${shouldReconnect}`);
        
        if (shouldReconnect) {
          this.startBot(botId, phoneNumber);
        } else {
          // Logged out
          await storage.updateBotStatus(botId, 'offline');
          sessions.delete(botId);
          // Optional: clear session files
          // fs.rmSync(sessionDir, { recursive: true, force: true });
        }
      } else if (connection === 'open') {
        console.log(`Bot ${botId} connected`);
        await storage.updateBotStatus(botId, 'connected');
        
        // Send a start message to the bot's own number to verify connection
        try {
          const selfId = sock.user?.id.split(':')[0] + '@s.whatsapp.net';
          await sock.sendMessage(selfId, { text: 'Bot successfully connected and initialized!' });
        } catch (err) {
          console.error("Failed to send start message:", err);
        }
      }
    });

    sock.ev.on('messages.upsert', async (m) => {
      if (m.type === 'notify') {
        for (const msg of m.messages) {
          if (!msg.key.fromMe && msg.message) {
            await this.handleMessage(sock, msg);
          }
        }
      }
    });

    return sock;
  }

  async requestPairingCode(botId: number): Promise<string> {
    const bot = await storage.getBot(botId);
    if (!bot) throw new Error("Bot not found");

    let sock = sessions.get(botId);
    if (!sock) {
      sock = await this.startBot(botId, bot.phoneNumber);
    }

    // If connected, no code needed
    if (bot.status === 'connected') {
      throw new Error("Bot is already connected");
    }

    // Wait a moment for socket to be ready to accept pairing request if just started
    // Ideally we check state, but Baileys requestPairingCode usually handles it
    if (!sock) throw new Error("Failed to start bot socket");

    // Remove special chars from phone
    const phone = bot.phoneNumber.replace(/[^0-9]/g, '');
    
    try {
      await storage.updateBotStatus(botId, 'pairing');
      
      // Give the socket a moment to initialize connection before requesting code
      if (!sock.authState.creds.registered) {
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      const code = await sock.requestPairingCode(phone);
      return code;
    } catch (error) {
      console.error("Pairing error:", error);
      throw error;
    }
  }

  async deleteBot(botId: number) {
    const sock = sessions.get(botId);
    if (sock) {
      sock.end(undefined);
      sessions.delete(botId);
    }
    
    // Cleanup session files
    const sessionDir = path.join(process.cwd(), 'server', 'sessions', `bot-${botId}`);
    if (fs.existsSync(sessionDir)) {
      fs.rmSync(sessionDir, { recursive: true, force: true });
    }
  }

  async handleMessage(sock: WASocket, msg: any) {
    try {
      const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
      if (!text.startsWith('.')) return;

      const [command, ...args] = text.slice(1).trim().split(' ');
      const chatId = msg.key.remoteJid;

      switch (command.toLowerCase()) {
        case 'ping':
          await sock.sendMessage(chatId, { text: 'Pong!' }, { quoted: msg });
          break;
        case 'menu':
          await sock.sendMessage(chatId, { text: 'Commands:\n.ping - Check status\n.menu - Show this menu\n.text <message> - Echo message' }, { quoted: msg });
          break;
        case 'text':
          const echoText = args.join(' ');
          if (echoText) {
             await sock.sendMessage(chatId, { text: echoText }, { quoted: msg });
          } else {
             await sock.sendMessage(chatId, { text: 'Please provide text to echo.' }, { quoted: msg });
          }
          break;
      }
    } catch (err) {
      console.error("Error handling message:", err);
    }
  }
}

export const whatsappManager = new WhatsAppManager();
