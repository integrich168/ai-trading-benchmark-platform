/**
 * Transparency System for AI Trading Agents
 * Inspired by Nof1.ai's emphasis on transparency and ValueCell's monitoring capabilities
 */

import { AgentDecision, MarketData } from './agent-engine';

export interface TransparencyRecord {
  id: string;
  agentId: string;
  timestamp: Date;
  type: 'decision' | 'trade' | 'portfolio_update' | 'error' | 'reasoning';
  data: any;
  metadata?: {
    modelUsed?: string;
    confidence?: number;
    processingTime?: number;
    inputTokens?: number;
    outputTokens?: number;
  };
}

export interface AuditTrail {
  agentId: string;
  totalDecisions: number;
  executedTrades: number;
  rejectedTrades: number;
  avgConfidence: number;
  totalVolume: number;
  pnl: number;
  reasoningSummary: Record<string, number>; // Count of different reasoning types
  lastUpdated: Date;
}

export interface PublicMetrics {
  agentId: string;
  isPublic: boolean;
  publicData: {
    strategy: string; // High-level strategy description
    riskLevel: 'conservative' | 'moderate' | 'aggressive';
    avgHoldTime: number; // in hours
    tradeFrequency: number; // trades per day
    successRate: number;
    maxDrawdown: number;
    sharpeRatio: number;
    totalReturn: number;
  };
  privateData: {
    exactParameters: boolean;
    realTimePositions: boolean;
    detailedReasoning: boolean;
  };
}

export class TransparencySystem {
  private records: Map<string, TransparencyRecord[]> = new Map();
  private auditTrails: Map<string, AuditTrail> = new Map();
  private publicMetrics: Map<string, PublicMetrics> = new Map();
  private subscribers: Map<string, ((record: TransparencyRecord) => void)[]> = new Map();

  /**
   * Record an agent decision with full transparency
   */
  recordDecision(agentId: string, decision: AgentDecision, metadata?: any) {
    const record: TransparencyRecord = {
      id: this.generateId(),
      agentId,
      timestamp: new Date(),
      type: 'decision',
      data: {
        action: decision.action,
        symbol: decision.symbol,
        quantity: decision.quantity,
        price: decision.price,
        reasoning: decision.reasoning,
        confidence: decision.confidence,
        marketContext: this.getMarketContext(decision.symbol),
      },
      metadata,
    };

    this.addRecord(agentId, record);
    this.updateAuditTrail(agentId, record);
  }

  /**
   * Record a trade execution
   */
  recordTrade(agentId: string, trade: any, originalDecision: AgentDecision) {
    const record: TransparencyRecord = {
      id: this.generateId(),
      agentId,
      timestamp: new Date(),
      type: 'trade',
      data: {
        trade,
        originalDecision,
        execution: {
          price: trade.executedPrice || trade.price,
          quantity: trade.quantity,
          timestamp: trade.executedAt || new Date(),
          fees: trade.fees || 0,
        },
        slippage: trade.executedPrice ?
          Math.abs((trade.executedPrice - originalDecision.price!) / originalDecision.price!) * 100 : 0,
      },
    };

    this.addRecord(agentId, record);
    this.updateAuditTrail(agentId, record);
  }

  /**
   * Record portfolio snapshot
   */
  recordPortfolioUpdate(agentId: string, portfolio: any) {
    const record: TransparencyRecord = {
      id: this.generateId(),
      agentId,
      timestamp: new Date(),
      type: 'portfolio_update',
      data: {
        totalValue: portfolio.totalValue,
        cash: portfolio.cash,
        positionsValue: portfolio.totalValue - portfolio.cash,
        positions: portfolio.positions,
        pnl: this.calculatePnL(portfolio),
      },
    };

    this.addRecord(agentId, record);
  }

  /**
   * Record AI reasoning process (for full transparency)
   */
  recordAIReasoning(agentId: string, reasoning: {
    prompt: string;
    response: string;
    model: string;
    tokens: { input: number; output: number };
    processingTime: number;
    confidence: number;
  }) {
    const record: TransparencyRecord = {
      id: this.generateId(),
      agentId,
      timestamp: new Date(),
      type: 'reasoning',
      data: {
        reasoning: reasoning.response,
        model: reasoning.model,
        confidence: reasoning.confidence,
        promptSummary: this.summarizePrompt(reasoning.prompt),
        tokenUsage: reasoning.tokens,
        processingTime: reasoning.processingTime,
      },
      metadata: {
        modelUsed: reasoning.model,
        confidence: reasoning.confidence,
        processingTime: reasoning.processingTime,
        inputTokens: reasoning.tokens.input,
        outputTokens: reasoning.tokens.output,
      },
    };

    this.addRecord(agentId, record);
  }

  /**
   * Get transparency records for an agent
   */
  getAgentRecords(agentId: string, limit = 100, offset = 0): TransparencyRecord[] {
    const records = this.records.get(agentId) || [];
    return records
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(offset, offset + limit);
  }

  /**
   * Get audit trail for an agent
   */
  getAuditTrail(agentId: string): AuditTrail | null {
    return this.auditTrails.get(agentId) || null;
  }

  /**
   * Get public metrics for an agent
   */
  getPublicMetrics(agentId: string): PublicMetrics | null {
    return this.publicMetrics.get(agentId) || null;
  }

  /**
   * Set public metrics for an agent
   */
  setPublicMetrics(agentId: string, metrics: Omit<PublicMetrics, 'agentId'>) {
    this.publicMetrics.set(agentId, { agentId, ...metrics });
  }

  /**
   * Subscribe to transparency updates for an agent
   */
  subscribe(agentId: string, callback: (record: TransparencyRecord) => void) {
    if (!this.subscribers.has(agentId)) {
      this.subscribers.set(agentId, []);
    }
    this.subscribers.get(agentId)!.push(callback);
  }

  /**
   * Generate transparency report for an agent
   */
  generateTransparencyReport(agentId: string, timeRange?: { start: Date; end: Date }) {
    const records = this.records.get(agentId) || [];
    const auditTrail = this.auditTrails.get(agentId);
    const publicMetrics = this.publicMetrics.get(agentId);

    let filteredRecords = records;
    if (timeRange) {
      filteredRecords = records.filter(record =>
        record.timestamp >= timeRange.start && record.timestamp <= timeRange.end
      );
    }

    const decisions = filteredRecords.filter(r => r.type === 'decision');
    const trades = filteredRecords.filter(r => r.type === 'trade');
    const reasoningRecords = filteredRecords.filter(r => r.type === 'reasoning');

    return {
      agentId,
      reportGenerated: new Date(),
      timeRange,
      summary: {
        totalDecisions: decisions.length,
        executedTrades: trades.length,
        avgConfidence: this.calculateAvgConfidence(decisions),
        totalVolume: trades.reduce((sum, trade) => sum + (trade.data.execution?.quantity * trade.data.execution?.price || 0), 0),
        reasoningSummary: this.categorizeReasoning(reasoningRecords),
      },
      performance: auditTrail,
      publicMetrics,
      detailedRecords: {
        decisions: decisions.slice(0, 10), // Last 10 decisions
        trades: trades.slice(0, 10), // Last 10 trades
        reasoning: reasoningRecords.slice(0, 5), // Last 5 reasoning records
      },
    };
  }

  /**
   * Export transparency data in various formats
   */
  exportData(agentId: string, format: 'json' | 'csv' = 'json') {
    const records = this.records.get(agentId) || [];
    const auditTrail = this.auditTrails.get(agentId);

    if (format === 'csv') {
      return this.convertToCSV(records);
    }

    return {
      agentId,
      exportDate: new Date(),
      auditTrail,
      records: records.map(r => ({
        ...r,
        timestamp: r.timestamp.toISOString(),
      })),
    };
  }

  // Private helper methods

  private addRecord(agentId: string, record: TransparencyRecord) {
    if (!this.records.has(agentId)) {
      this.records.set(agentId, []);
    }
    this.records.get(agentId)!.push(record);

    // Notify subscribers
    const subscribers = this.subscribers.get(agentId) || [];
    subscribers.forEach(callback => callback(record));
  }

  private updateAuditTrail(agentId: string, record: TransparencyRecord) {
    let trail = this.auditTrails.get(agentId);

    if (!trail) {
      trail = {
        agentId,
        totalDecisions: 0,
        executedTrades: 0,
        rejectedTrades: 0,
        avgConfidence: 0,
        totalVolume: 0,
        pnl: 0,
        reasoningSummary: {},
        lastUpdated: new Date(),
      };
      this.auditTrails.set(agentId, trail);
    }

    switch (record.type) {
      case 'decision':
        trail.totalDecisions++;
        if (record.metadata?.confidence) {
          trail.avgConfidence = (trail.avgConfidence * (trail.totalDecisions - 1) + record.metadata.confidence) / trail.totalDecisions;
        }
        break;
      case 'trade':
        trail.executedTrades++;
        if (record.data.execution) {
          trail.totalVolume += record.data.execution.quantity * record.data.execution.price;
        }
        break;
    }

    trail.lastUpdated = new Date();
  }

  private getMarketContext(symbol: string) {
    // This would fetch current market context
    return {
      symbol,
      price: 0, // Would get from market data
      volume24h: 0,
      change24h: 0,
      volatility: 0,
    };
  }

  private calculatePnL(portfolio: any): number {
    // Calculate P&L based on portfolio data
    return portfolio.totalValue - 10000; // Assuming 10k initial capital
  }

  private summarizePrompt(prompt: string): string {
    // Create a summary of the AI prompt for transparency
    return prompt.length > 200 ? prompt.substring(0, 200) + '...' : prompt;
  }

  private calculateAvgConfidence(decisions: TransparencyRecord[]): number {
    if (decisions.length === 0) return 0;
    const totalConfidence = decisions.reduce((sum, d) => sum + (d.data.confidence || 0), 0);
    return totalConfidence / decisions.length;
  }

  private categorizeReasoning(reasoningRecords: TransparencyRecord[]): Record<string, number> {
    const categories: Record<string, number> = {};

    reasoningRecords.forEach(record => {
      const reasoning = record.data.reasoning.toLowerCase();
      let category = 'other';

      if (reasoning.includes('momentum')) category = 'momentum';
      else if (reasoning.includes('volume')) category = 'volume';
      else if (reasoning.includes('price')) category = 'price_action';
      else if (reasoning.includes('technical')) category = 'technical_analysis';
      else if (reasoning.includes('risk')) category = 'risk_management';

      categories[category] = (categories[category] || 0) + 1;
    });

    return categories;
  }

  private convertToCSV(records: TransparencyRecord[]): string {
    const headers = ['id', 'agentId', 'timestamp', 'type', 'action', 'symbol', 'quantity', 'price', 'confidence', 'reasoning'];
    const rows = records.map(record => [
      record.id,
      record.agentId,
      record.timestamp.toISOString(),
      record.type,
      record.data.action || '',
      record.data.symbol || '',
      record.data.quantity || '',
      record.data.price || '',
      record.data.confidence || '',
      `"${record.data.reasoning || ''}"`,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// Singleton instance for the application
export const transparencySystem = new TransparencySystem();