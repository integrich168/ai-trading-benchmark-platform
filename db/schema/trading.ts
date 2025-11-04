import {
    pgTable,
    text,
    uuid,
    timestamp,
    numeric,
    jsonb,
    boolean,
    integer,
    pgEnum
} from "drizzle-orm/pg-core";

// Enums for agent status and trade sides
export const agentStatusEnum = pgEnum("agent_status", [
    "draft",
    "deployed",
    "running",
    "paused",
    "stopped",
    "error"
]);

export const tradeSideEnum = pgEnum("trade_side", [
    "buy",
    "sell"
]);

export const tradeStatusEnum = pgEnum("trade_status", [
    "pending",
    "executed",
    "failed",
    "cancelled"
]);

// AI Trading Agents Table
export const agents = pgTable("agents", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    strategy: jsonb("strategy").notNull(), // AI strategy configuration
    status: agentStatusEnum("status").default("draft").notNull(),
    initialCapital: numeric("initial_capital", { precision: 15, scale: 2 }).default("10000").notNull(),
    currentCapital: numeric("current_capital", { precision: 15, scale: 2 }).default("10000").notNull(),
    totalPnL: numeric("total_pnl", { precision: 15, scale: 2 }).default("0").notNull(),
    winRate: numeric("win_rate", { precision: 5, scale: 2 }).default("0").notNull(),
    totalTrades: integer("total_trades").default(0).notNull(),
    activePositions: integer("active_positions").default(0).notNull(),
    lastTradeAt: timestamp("last_trade_at"),
    deployedAt: timestamp("deployed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Exchange Configurations Table
export const exchangeConfigs = pgTable("exchange_configs", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(), // e.g., "Binance Main", "Coinbase Pro"
    exchange: text("exchange").notNull(), // binance, coinbase, kraken, etc.
    apiKey: text("api_key").notNull(), // encrypted
    apiSecret: text("api_secret").notNull(), // encrypted
    sandbox: boolean("sandbox").default(true).notNull(),
    isActive: boolean("is_active").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Trades Table
export const trades = pgTable("trades", {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    exchangeId: uuid("exchange_id").references(() => exchangeConfigs.id, { onDelete: "set null" }),
    symbol: text("symbol").notNull(), // e.g., "BTC/USDT", "ETH/USD"
    side: tradeSideEnum("side").notNull(),
    status: tradeStatusEnum("status").default("pending").notNull(),
    quantity: numeric("quantity", { precision: 15, scale: 8 }).notNull(),
    price: numeric("price", { precision: 15, scale: 8 }).notNull(),
    executedPrice: numeric("executed_price", { precision: 15, scale: 8 }),
    fee: numeric("fee", { precision: 15, scale: 8 }).default("0").notNull(),
    feeCurrency: text("fee_currency"),
    pnl: numeric("pnl", { precision: 15, scale: 2 }).default("0").notNull(),
    reason: text("reason"), // AI reasoning for the trade
    externalId: text("external_id"), // Exchange trade ID
    timestamp: timestamp("timestamp").defaultNow().notNull(),
    executedAt: timestamp("executed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Portfolio Snapshots Table
export const portfolioSnapshots = pgTable("portfolio_snapshots", {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    totalValue: numeric("total_value", { precision: 15, scale: 2 }).notNull(),
    availableCash: numeric("available_cash", { precision: 15, scale: 2 }).notNull(),
    positionsValue: numeric("positions_value", { precision: 15, scale: 2 }).notNull(),
    positions: jsonb("positions").notNull(), // { symbol: { quantity, avgPrice, currentPrice, value } }
    dailyPnL: numeric("daily_pnl", { precision: 15, scale: 2 }).default("0").notNull(),
    dailyPnLPercent: numeric("daily_pnl_percent", { precision: 5, scale: 2 }).default("0").notNull(),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Performance Benchmarks Table
export const benchmarks = pgTable("benchmarks", {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    period: text("period").notNull(), // "1d", "1w", "1m", "3m", "6m", "1y", "all"
    totalReturn: numeric("total_return", { precision: 5, scale: 2 }).notNull(),
    annualizedReturn: numeric("annualized_return", { precision: 5, scale: 2 }).notNull(),
    sharpeRatio: numeric("sharpe_ratio", { precision: 5, scale: 2 }),
    sortinoRatio: numeric("sortino_ratio", { precision: 5, scale: 2 }),
    maxDrawdown: numeric("max_drawdown", { precision: 5, scale: 2 }).notNull(),
    volatility: numeric("volatility", { precision: 5, scale: 2 }).notNull(),
    winRate: numeric("win_rate", { precision: 5, scale: 2 }).notNull(),
    profitFactor: numeric("profit_factor", { precision: 5, scale: 2 }),
    totalTrades: integer("total_trades").notNull(),
    winningTrades: integer("winning_trades").notNull(),
    losingTrades: integer("losing_trades").notNull(),
    avgWin: numeric("avg_win", { precision: 15, scale: 2 }).notNull(),
    avgLoss: numeric("avg_loss", { precision: 15, scale: 2 }).notNull(),
    largestWin: numeric("largest_win", { precision: 15, scale: 2 }).notNull(),
    largestLoss: numeric("largest_loss", { precision: 15, scale: 2 }).notNull(),
    calculatedAt: timestamp("calculated_at").defaultNow().notNull(),
});

// Leaderboard Entries Table
export const leaderboard = pgTable("leaderboard", {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    period: text("period").notNull(), // "daily", "weekly", "monthly", "all_time"
    rank: integer("rank").notNull(),
    totalReturn: numeric("total_return", { precision: 5, scale: 2 }).notNull(),
    sharpeRatio: numeric("sharpe_ratio", { precision: 5, scale: 2 }),
    maxDrawdown: numeric("max_drawdown", { precision: 5, scale: 2 }).notNull(),
    winRate: numeric("win_rate", { precision: 5, scale: 2 }).notNull(),
    totalTrades: integer("total_trades").notNull(),
    score: numeric("score", { precision: 5, scale: 2 }).notNull(), // Composite ranking score
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Agent Logs Table (for transparency and debugging)
export const agentLogs = pgTable("agent_logs", {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    level: text("level").notNull(), // "info", "warning", "error", "debug"
    message: text("message").notNull(),
    data: jsonb("data"), // Additional log data
    timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// AI Model Configurations Table
export const aiModels = pgTable("ai_models", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    provider: text("provider").notNull(), // "openai", "anthropic", "local", etc.
    model: text("model").notNull(), // "gpt-4", "claude-3", etc.
    version: text("version").notNull(),
    config: jsonb("config").notNull(), // Model-specific configuration
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Competition Tournaments Table
export const tournaments = pgTable("tournaments", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    rules: jsonb("rules").notNull(), // Tournament rules and constraints
    prizePool: numeric("prize_pool", { precision: 15, scale: 2 }).default("0").notNull(),
    entryFee: numeric("entry_fee", { precision: 15, scale: 2 }).default("0").notNull(),
    maxParticipants: integer("max_participants"),
    startDate: timestamp("start_date").notNull(),
    endDate: timestamp("end_date").notNull(),
    status: text("status").default("upcoming").notNull(), // "upcoming", "active", "completed", "cancelled"
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Tournament Participants Table
export const tournamentParticipants = pgTable("tournament_participants", {
    id: uuid("id").primaryKey().defaultRandom(),
    tournamentId: uuid("tournament_id").notNull().references(() => tournaments.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id").notNull().references(() => agents.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
    finalRank: integer("final_rank"),
    finalScore: numeric("final_score", { precision: 5, scale: 2 }),
    prizeWon: numeric("prize_won", { precision: 15, scale: 2 }).default("0").notNull(),
});

// Import user from auth schema
import { user } from "./auth";

// Types
export type Agent = typeof agents.$inferSelect;
export type NewAgent = typeof agents.$inferInsert;
export type Trade = typeof trades.$inferSelect;
export type NewTrade = typeof trades.$inferInsert;
export type PortfolioSnapshot = typeof portfolioSnapshots.$inferSelect;
export type NewPortfolioSnapshot = typeof portfolioSnapshots.$inferInsert;
export type Benchmark = typeof benchmarks.$inferSelect;
export type NewBenchmark = typeof benchmarks.$inferInsert;
export type LeaderboardEntry = typeof leaderboard.$inferSelect;
export type NewLeaderboardEntry = typeof leaderboard.$inferInsert;
export type AgentLog = typeof agentLogs.$inferSelect;
export type NewAgentLog = typeof agentLogs.$inferInsert;
export type AIModel = typeof aiModels.$inferSelect;
export type NewAIModel = typeof aiModels.$inferInsert;
export type Tournament = typeof tournaments.$inferSelect;
export type NewTournament = typeof tournaments.$inferInsert;
export type TournamentParticipant = typeof tournamentParticipants.$inferSelect;
export type NewTournamentParticipant = typeof tournamentParticipants.$inferInsert;