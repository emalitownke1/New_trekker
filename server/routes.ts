import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { whatsappManager } from "./lib/whatsapp";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize bots on startup
  whatsappManager.initialize().catch(console.error);

  app.get(api.bots.list.path, async (req, res) => {
    const bots = await storage.getBots();
    res.json(bots);
  });

  app.post(api.bots.create.path, async (req, res) => {
    try {
      const input = api.bots.create.input.parse(req.body);
      // Clean phone number
      input.phoneNumber = input.phoneNumber.replace(/[^0-9]/g, '');
      const bot = await storage.createBot(input);
      // Start the bot process immediately so it's ready for pairing
      await whatsappManager.startBot(bot.id, bot.phoneNumber);
      res.status(201).json(bot);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.bots.getPairingCode.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const code = await whatsappManager.requestPairingCode(id);
      res.json({ code });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to get pairing code" });
    }
  });

  app.delete(api.bots.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const bot = await storage.getBot(id);
    if (!bot) {
      return res.status(404).json({ message: "Bot not found" });
    }
    
    await whatsappManager.deleteBot(id);
    await storage.deleteBot(id);
    res.status(204).send();
  });

  // Seed data is not really relevant here as we need real phone numbers
  // But we can add a dummy bot example if list is empty
  const bots = await storage.getBots();
  if (bots.length === 0) {
    // Optional: seed logic if desired, but for this app it's better to start clean
  }

  return httpServer;
}
