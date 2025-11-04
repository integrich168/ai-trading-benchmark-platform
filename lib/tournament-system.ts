/**
 * Tournament and Competition System
 * Inspired by Nof1.ai's competitive nature and ValueCell's multi-agent capabilities
 */

export interface Tournament {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'seasonal' | 'special';
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  startTime: Date;
  endTime: Date;
  entryFee: number;
  prizePool: number;
  prizeDistribution: {
    1st: number;
    2nd: number;
    3rd: number;
    4th_10th: number;
    11th_50th: number;
    participation: number;
  };
  rules: TournamentRules;
  participants: string[]; // Agent IDs
  maxParticipants: number;
  isActive: boolean;
  metadata: {
    createdBy: string;
    sponsor?: string;
    specialConditions?: string[];
  };
}

export interface TournamentRules {
  allowedPairs: string[];
  initialCapital: number;
  maxLeverage: number;
  positionLimits: {
    maxPositionSize: number;
    maxPositions: number;
  };
  riskLimits: {
    maxDrawdown: number;
    stopLossRequired: boolean;
  };
  tradingRestrictions: {
    minTradeInterval: number; // seconds
    bannedStrategies?: string[];
  };
  scoring: {
    metrics: ('return' | 'sharpe' | 'sortino' | 'max_drawdown' | 'win_rate' | 'consistency')[];
    weights: Record<string, number>;
  };
}

export interface TournamentParticipant {
  agentId: string;
  tournamentId: string;
  joinedAt: Date;
  status: 'registered' | 'active' | 'disqualified' | 'withdrawn';
  currentRank?: number;
  currentScore: number;
  metrics: TournamentMetrics;
  lastUpdated: Date;
}

export interface TournamentMetrics {
  return: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  winRate: number;
  consistency: number; // Standard deviation of daily returns
  totalTrades: number;
  volume: number;
  avgHoldTime: number; // hours
  volatility: number;
}

export interface TournamentLeaderboard {
  tournamentId: string;
  lastUpdated: Date;
  participants: TournamentParticipant[];
  snapshot: {
    timestamp: Date;
    top10: TournamentParticipant[];
  }[];
}

export class TournamentSystem {
  private tournaments: Map<string, Tournament> = new Map();
  private participants: Map<string, TournamentParticipant[]> = new Map(); // tournamentId -> participants
  private leaderboards: Map<string, TournamentLeaderboard> = new Map();
  private subscribers: Map<string, ((update: TournamentUpdate) => void)[]> = new Map();

  /**
   * Create a new tournament
   */
  createTournament(config: Omit<Tournament, 'id' | 'participants' | 'isActive'>): string {
    const tournament: Tournament = {
      ...config,
      id: this.generateId(),
      participants: [],
      isActive: false,
    };

    this.tournaments.set(tournament.id, tournament);
    this.participants.set(tournament.id, []);

    console.log(`Tournament created: ${tournament.name} (${tournament.id})`);
    return tournament.id;
  }

  /**
   * Register an agent for a tournament
   */
  registerAgent(tournamentId: string, agentId: string): boolean {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) {
      throw new Error(`Tournament ${tournamentId} not found`);
    }

    if (tournament.status !== 'upcoming') {
      throw new Error('Tournament is not accepting new participants');
    }

    if (tournament.participants.length >= tournament.maxParticipants) {
      throw new Error('Tournament is full');
    }

    if (tournament.participants.includes(agentId)) {
      throw new Error('Agent already registered');
    }

    // Add agent to tournament
    tournament.participants.push(agentId);

    // Create participant record
    const participant: TournamentParticipant = {
      agentId,
      tournamentId,
      joinedAt: new Date(),
      status: 'registered',
      currentScore: 0,
      metrics: this.initializeMetrics(),
      lastUpdated: new Date(),
    };

    const participants = this.participants.get(tournamentId) || [];
    participants.push(participant);
    this.participants.set(tournamentId, participants);

    // Notify subscribers
    this.notifySubscribers(tournamentId, {
      type: 'agent_registered',
      tournamentId,
      agentId,
      timestamp: new Date(),
    });

    console.log(`Agent ${agentId} registered for tournament ${tournamentId}`);
    return true;
  }

  /**
   * Start a tournament
   */
  startTournament(tournamentId: string): boolean {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) {
      throw new Error(`Tournament ${tournamentId} not found`);
    }

    if (tournament.status !== 'upcoming') {
      throw new Error('Tournament cannot be started');
    }

    if (tournament.participants.length < 2) {
      throw new Error('Tournament needs at least 2 participants');
    }

    tournament.status = 'active';
    tournament.isActive = true;

    // Initialize leaderboard
    const leaderboard: TournamentLeaderboard = {
      tournamentId,
      lastUpdated: new Date(),
      participants: this.participants.get(tournamentId) || [],
      snapshot: [],
    };

    this.leaderboards.set(tournamentId, leaderboard);

    // Update all participant statuses
    const participants = this.participants.get(tournamentId) || [];
    participants.forEach(p => {
      p.status = 'active';
    });

    // Notify subscribers
    this.notifySubscribers(tournamentId, {
      type: 'tournament_started',
      tournamentId,
      participantCount: participants.length,
      timestamp: new Date(),
    });

    console.log(`Tournament ${tournamentId} started with ${participants.length} participants`);
    return true;
  }

  /**
   * Update participant metrics (called by trading engine)
   */
  updateParticipantMetrics(tournamentId: string, agentId: string, newMetrics: Partial<TournamentMetrics>) {
    const participants = this.participants.get(tournamentId);
    if (!participants) return;

    const participant = participants.find(p => p.agentId === agentId);
    if (!participant) return;

    // Update metrics
    participant.metrics = { ...participant.metrics, ...newMetrics };
    participant.lastUpdated = new Date();

    // Calculate new score
    participant.currentScore = this.calculateScore(participant.metrics, this.tournaments.get(tournamentId)?.rules);

    // Update leaderboard
    this.updateLeaderboard(tournamentId);

    // Notify subscribers
    this.notifySubscribers(tournamentId, {
      type: 'metrics_updated',
      tournamentId,
      agentId,
      newMetrics: participant.metrics,
      newScore: participant.currentScore,
      timestamp: new Date(),
    });
  }

  /**
   * Get tournament leaderboard
   */
  getLeaderboard(tournamentId: string): TournamentLeaderboard | null {
    return this.leaderboards.get(tournamentId) || null;
  }

  /**
   * Get active tournaments
   */
  getActiveTournaments(): Tournament[] {
    return Array.from(this.tournaments.values()).filter(t => t.status === 'active');
  }

  /**
   * Get upcoming tournaments
   */
  getUpcomingTournaments(): Tournament[] {
    return Array.from(this.tournaments.values()).filter(t => t.status === 'upcoming');
  }

  /**
   * Get tournament details
   */
  getTournament(tournamentId: string): Tournament | null {
    return this.tournaments.get(tournamentId) || null;
  }

  /**
   * Get tournament participants
   */
  getTournamentParticipants(tournamentId: string): TournamentParticipant[] {
    return this.participants.get(tournamentId) || [];
  }

  /**
   * Subscribe to tournament updates
   */
  subscribe(tournamentId: string, callback: (update: TournamentUpdate) => void) {
    if (!this.subscribers.has(tournamentId)) {
      this.subscribers.set(tournamentId, []);
    }
    this.subscribers.get(tournamentId)!.push(callback);
  }

  /**
   * End tournament and calculate prizes
   */
  endTournament(tournamentId: string): TournamentResult | null {
    const tournament = this.tournaments.get(tournamentId);
    if (!tournament) return null;

    const leaderboard = this.leaderboards.get(tournamentId);
    if (!leaderboard) return null;

    // Sort participants by score
    const sortedParticipants = [...leaderboard.participants]
      .sort((a, b) => b.currentScore - a.currentScore)
      .map((p, index) => ({ ...p, currentRank: index + 1 }));

    // Calculate prizes
    const prizes = this.calculatePrizes(sortedParticipants, tournament.prizeDistribution, tournament.prizePool);

    // Update tournament status
    tournament.status = 'completed';
    tournament.isActive = false;

    const result: TournamentResult = {
      tournamentId,
      tournamentName: tournament.name,
      completedAt: new Date(),
      totalParticipants: sortedParticipants.length,
      finalRankings: sortedParticipants,
      prizes,
    };

    // Notify subscribers
    this.notifySubscribers(tournamentId, {
      type: 'tournament_ended',
      tournamentId,
      result,
      timestamp: new Date(),
    });

    console.log(`Tournament ${tournamentId} completed. Winner: ${sortedParticipants[0]?.agentId}`);
    return result;
  }

  // Private helper methods

  private updateLeaderboard(tournamentId: string) {
    const participants = this.participants.get(tournamentId);
    if (!participants) return;

    const leaderboard = this.leaderboards.get(tournamentId);
    if (!leaderboard) return;

    // Sort participants by score
    const sortedParticipants = [...participants]
      .sort((a, b) => b.currentScore - a.currentScore)
      .map((p, index) => ({ ...p, currentRank: index + 1 }));

    leaderboard.participants = sortedParticipants;
    leaderboard.lastUpdated = new Date();

    // Create snapshot of top 10 every hour
    if (!leaderboard.snapshot.length ||
        Date.now() - leaderboard.snapshot[leaderboard.snapshot.length - 1].timestamp.getTime() > 3600000) {
      leaderboard.snapshot.push({
        timestamp: new Date(),
        top10: sortedParticipants.slice(0, 10),
      });

      // Keep only last 24 snapshots
      if (leaderboard.snapshot.length > 24) {
        leaderboard.snapshot = leaderboard.snapshot.slice(-24);
      }
    }
  }

  private calculateScore(metrics: TournamentMetrics, rules?: TournamentRules): number {
    if (!rules) return 0;

    let score = 0;
    const { weights } = rules.scoring;

    for (const [metric, weight] of Object.entries(weights)) {
      let value = 0;

      switch (metric) {
        case 'return':
          value = Math.max(-100, Math.min(1000, metrics.return)); // Cap extreme values
          break;
        case 'sharpe':
          value = Math.max(-10, Math.min(50, metrics.sharpeRatio || 0)) * 10;
          break;
        case 'sortino':
          value = Math.max(-10, Math.min(50, metrics.sortinoRatio || 0)) * 10;
          break;
        case 'max_drawdown':
          value = Math.max(-100, Math.min(0, -metrics.maxDrawdown)) * 2; // Negative drawdown is good
          break;
        case 'win_rate':
          value = metrics.winRate;
          break;
        case 'consistency':
          value = Math.max(0, 100 - metrics.consistency); // Lower volatility is better
          break;
      }

      score += value * weight;
    }

    return Math.round(score * 100) / 100; // Round to 2 decimal places
  }

  private calculatePrizes(participants: TournamentParticipant[], distribution: any, prizePool: number): PrizeDistribution[] {
    const prizes: PrizeDistribution[] = [];

    participants.forEach((participant, index) => {
      let prizeAmount = 0;
      const rank = index + 1;

      if (rank === 1) prizeAmount = prizePool * (distribution['1st'] / 100);
      else if (rank === 2) prizeAmount = prizePool * (distribution['2nd'] / 100);
      else if (rank === 3) prizeAmount = prizePool * (distribution['3rd'] / 100);
      else if (rank >= 4 && rank <= 10) prizeAmount = prizePool * (distribution['4th_10th'] / 100) / 7;
      else if (rank >= 11 && rank <= 50) prizeAmount = prizePool * (distribution['11th_50th'] / 100) / 40;
      else prizeAmount = prizePool * (distribution['participation'] / 100) / Math.max(1, participants.length - 50);

      if (prizeAmount > 0) {
        prizes.push({
          agentId: participant.agentId,
          rank,
          prizeAmount,
          score: participant.currentScore,
        });
      }
    });

    return prizes;
  }

  private initializeMetrics(): TournamentMetrics {
    return {
      return: 0,
      sharpeRatio: 0,
      sortinoRatio: 0,
      maxDrawdown: 0,
      winRate: 0,
      consistency: 0,
      totalTrades: 0,
      volume: 0,
      avgHoldTime: 0,
      volatility: 0,
    };
  }

  private notifySubscribers(tournamentId: string, update: TournamentUpdate) {
    const subscribers = this.subscribers.get(tournamentId) || [];
    subscribers.forEach(callback => callback(update));
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// Type definitions
export interface TournamentUpdate {
  type: 'agent_registered' | 'tournament_started' | 'metrics_updated' | 'tournament_ended';
  tournamentId: string;
  agentId?: string;
  participantCount?: number;
  newMetrics?: TournamentMetrics;
  newScore?: number;
  result?: TournamentResult;
  timestamp: Date;
}

export interface TournamentResult {
  tournamentId: string;
  tournamentName: string;
  completedAt: Date;
  totalParticipants: number;
  finalRankings: TournamentParticipant[];
  prizes: PrizeDistribution[];
}

export interface PrizeDistribution {
  agentId: string;
  rank: number;
  prizeAmount: number;
  score: number;
}

// Singleton instance for the application
export const tournamentSystem = new TournamentSystem();