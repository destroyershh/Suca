import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for Discord members
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  discordId: text("discord_id").notNull().unique(),
  username: text("username").notNull(),
  displayName: text("display_name"),
  avatar: text("avatar"),
  role: text("role").default("Osservatore Silente"), // Dynamic role
  joinedAt: timestamp("joined_at").defaultNow(),
  lastActive: timestamp("last_active").defaultNow(),
});

// Servers table for Discord guilds
export const servers = pgTable("servers", {
  id: serial("id").primaryKey(),
  discordId: text("discord_id").notNull().unique(),
  name: text("name").notNull(),
  ownerId: text("owner_id").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Interactions table for tracking user behaviors
export const interactions = pgTable("interactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  serverId: integer("server_id").references(() => servers.id),
  type: text("type").notNull(), // 'message', 'reaction', 'voice_join', etc.
  channelId: text("channel_id"),
  targetUserId: integer("target_user_id").references(() => users.id),
  content: text("content"),
  metadata: jsonb("metadata"), // Additional data like reaction type, etc.
  timestamp: timestamp("timestamp").defaultNow(),
});

// Affinities table for storing calculated user compatibility
export const affinities = pgTable("affinities", {
  id: serial("id").primaryKey(),
  user1Id: integer("user1_id").references(() => users.id),
  user2Id: integer("user2_id").references(() => users.id),
  score: integer("score").notNull(), // 0-100 compatibility score
  factors: jsonb("factors"), // Array of affinity factors
  status: text("status").default("detected"), // 'detected', 'suggested', 'connected'
  lastCalculated: timestamp("last_calculated").defaultNow(),
});

// Private channels table
export const privateChannels = pgTable("private_channels", {
  id: serial("id").primaryKey(),
  discordChannelId: text("discord_channel_id").unique(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'temporary', 'permanent'
  serverId: integer("server_id").references(() => servers.id),
  createdBy: integer("created_by").references(() => users.id),
  expiresAt: timestamp("expires_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Channel participants table
export const channelParticipants = pgTable("channel_participants", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => privateChannels.id),
  userId: integer("user_id").references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Confessions table for anonymous posts
export const confessions = pgTable("confessions", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  tags: jsonb("tags"), // Array of tags
  serverId: integer("server_id").references(() => servers.id),
  discordMessageId: text("discord_message_id"),
  reactions: integer("reactions").default(0),
  responses: integer("responses").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Suggestions table for bot recommendations
export const suggestions = pgTable("suggestions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'interaction', 'challenge', 'activity'
  title: text("title").notNull(),
  content: text("content").notNull(),
  targetUserId: integer("target_user_id").references(() => users.id),
  relatedUserId: integer("related_user_id").references(() => users.id),
  serverId: integer("server_id").references(() => servers.id),
  status: text("status").default("pending"), // 'pending', 'accepted', 'dismissed'
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  interactions: many(interactions),
  affinities1: many(affinities, { relationName: "user1" }),
  affinities2: many(affinities, { relationName: "user2" }),
  channelParticipants: many(channelParticipants),
  suggestions: many(suggestions),
}));

export const serversRelations = relations(servers, ({ many }) => ({
  interactions: many(interactions),
  privateChannels: many(privateChannels),
  confessions: many(confessions),
  suggestions: many(suggestions),
}));

export const interactionsRelations = relations(interactions, ({ one }) => ({
  user: one(users, {
    fields: [interactions.userId],
    references: [users.id],
  }),
  targetUser: one(users, {
    fields: [interactions.targetUserId],
    references: [users.id],
  }),
  server: one(servers, {
    fields: [interactions.serverId],
    references: [servers.id],
  }),
}));

export const affinitiesRelations = relations(affinities, ({ one }) => ({
  user1: one(users, {
    fields: [affinities.user1Id],
    references: [users.id],
    relationName: "user1",
  }),
  user2: one(users, {
    fields: [affinities.user2Id],
    references: [users.id],
    relationName: "user2",
  }),
}));

export const privateChannelsRelations = relations(privateChannels, ({ one, many }) => ({
  server: one(servers, {
    fields: [privateChannels.serverId],
    references: [servers.id],
  }),
  creator: one(users, {
    fields: [privateChannels.createdBy],
    references: [users.id],
  }),
  participants: many(channelParticipants),
}));

export const channelParticipantsRelations = relations(channelParticipants, ({ one }) => ({
  channel: one(privateChannels, {
    fields: [channelParticipants.channelId],
    references: [privateChannels.id],
  }),
  user: one(users, {
    fields: [channelParticipants.userId],
    references: [users.id],
  }),
}));

export const confessionsRelations = relations(confessions, ({ one }) => ({
  server: one(servers, {
    fields: [confessions.serverId],
    references: [servers.id],
  }),
}));

export const suggestionsRelations = relations(suggestions, ({ one }) => ({
  targetUser: one(users, {
    fields: [suggestions.targetUserId],
    references: [users.id],
  }),
  relatedUser: one(users, {
    fields: [suggestions.relatedUserId],
    references: [users.id],
  }),
  server: one(servers, {
    fields: [suggestions.serverId],
    references: [servers.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  joinedAt: true,
  lastActive: true,
});

export const insertServerSchema = createInsertSchema(servers).omit({
  id: true,
  createdAt: true,
});

export const insertInteractionSchema = createInsertSchema(interactions).omit({
  id: true,
  timestamp: true,
});

export const insertAffinitySchema = createInsertSchema(affinities).omit({
  id: true,
  lastCalculated: true,
});

export const insertPrivateChannelSchema = createInsertSchema(privateChannels).omit({
  id: true,
  createdAt: true,
});

export const insertChannelParticipantSchema = createInsertSchema(channelParticipants).omit({
  id: true,
  joinedAt: true,
});

export const insertConfessionSchema = createInsertSchema(confessions).omit({
  id: true,
  createdAt: true,
});

export const insertSuggestionSchema = createInsertSchema(suggestions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Server = typeof servers.$inferSelect;
export type InsertServer = z.infer<typeof insertServerSchema>;
export type Interaction = typeof interactions.$inferSelect;
export type InsertInteraction = z.infer<typeof insertInteractionSchema>;
export type Affinity = typeof affinities.$inferSelect;
export type InsertAffinity = z.infer<typeof insertAffinitySchema>;
export type PrivateChannel = typeof privateChannels.$inferSelect;
export type InsertPrivateChannel = z.infer<typeof insertPrivateChannelSchema>;
export type ChannelParticipant = typeof channelParticipants.$inferSelect;
export type InsertChannelParticipant = z.infer<typeof insertChannelParticipantSchema>;
export type Confession = typeof confessions.$inferSelect;
export type InsertConfession = z.infer<typeof insertConfessionSchema>;
export type Suggestion = typeof suggestions.$inferSelect;
export type InsertSuggestion = z.infer<typeof insertSuggestionSchema>;
