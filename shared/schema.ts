import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  status: text("status").notNull().default("offline"), // offline, pairing, connected
  platform: text("platform").default("whatsapp"),
  sessionData: jsonb("session_data"), // To store session state if needed, or just rely on file/folder isolation
  createdAt: timestamp("created_at").defaultNow(),
});

// === BASE SCHEMAS ===
export const insertBotSchema = createInsertSchema(bots).omit({ 
  id: true, 
  createdAt: true, 
  status: true,
  sessionData: true 
});

// === EXPLICIT API CONTRACT TYPES ===
export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;

export type CreateBotRequest = InsertBot;
export type BotResponse = Bot;
export type BotsListResponse = Bot[];

export type PairingCodeResponse = {
  code: string;
};

// WebSocket/Status Types
export type BotStatus = "offline" | "pairing" | "connected" | "disconnected";
