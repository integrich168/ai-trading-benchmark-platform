/**
 * ValueCell-inspired Multi-Agent Trading Engine
 * This file contains the core logic for running AI trading agents with transparency
 * and autonomous decision-making capabilities
 */

export interface MarketData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: Date;
  bid?: number;
  ask?: number;
  high24h?: number;
  low24h?: number;
  change24h?: number;
}

export interface AgentDecision {
  action: 'buy' | 'sell' | 'hold';
  symbol: string;
  quantity: number;
  price?: number;
  confidence: number;
  reasoning: string;
  timestamp: Date;
}

export interface AgentContext {
  agentId: string;
  strategy: any;
  portfolio: {
    cash: number;
    positions: Record<string, { quantity: number; avgPrice: number }>;
    totalValue: number;
  };
  marketData: Record<string, MarketData>;
  tradeHistory: any[];
  riskLimits: {
    maxPositionSize: number;
    stopLoss: number;
    takeProfit: number;
  };
}

export class TradingAgentEngine {
  private agents: Map<string, AgentContext> = new Map();
  private marketDataSubscribers: Map<string, ((data: MarketData) => void)[]> = new Map();
  private decisionCallbacks: Map<string, ((decision: AgentDecision) => void)[]> = new Map();

  /**
   * Register a new trading agent
   */
  registerAgent(agentId: string, strategy: any, initialCapital: number, riskLimits: any) {
    const context: AgentContext = {
      agentId,
      strategy,
      portfolio: {
        cash: initialCapital,
        positions: {},
        totalValue: initialCapital,
      },
      marketData: {},
      tradeHistory: [],
      riskLimits,
    };

    this.agents.set(agentId, context);
    console.log(`Agent ${agentId} registered with initial capital $${initialCapital}`);
  }

  /**
   * Update market data for all agents
   */
  updateMarketData(data: MarketData) {
    // Store market data
    this.marketDataSubscribers.set(data.symbol,
      this.marketDataSubscribers.get(data.symbol) || []
    );

    // Update all agents' market data
    this.agents.forEach((context) => {
      context.marketData[data.symbol] = data;

      // Recalculate portfolio value
      this.recalculatePortfolioValue(context);
    });

    // Notify subscribers
    const subscribers = this.marketDataSubscribers.get(data.symbol) || [];
    subscribers.forEach(callback => callback(data));

    // Trigger agent decisions
    this.triggerAgentDecisions(data.symbol);
  }

  /**
   * Subscribe to market data updates
   */
  subscribeToMarketData(symbol: string, callback: (data: MarketData) => void) {
    if (!this.marketDataSubscribers.has(symbol)) {
      this.marketDataSubscribers.set(symbol, []);
    }
    this.marketDataSubscribers.get(symbol)!.push(callback);
  }

  /**
   * Subscribe to agent decisions
   */
  subscribeToAgentDecisions(agentId: string, callback: (decision: AgentDecision) => void) {
    if (!this.decisionCallbacks.has(agentId)) {
      this.decisionCallbacks.set(agentId, []);
    }
    this.decisionCallbacks.get(agentId)!.push(callback);
  }

  /**
   * Execute a trade decision from an agent
   */
  async executeDecision(decision: AgentDecision, agentId: string): Promise<boolean> {
    const context = this.agents.get(agentId);
    if (!context) {
      console.error(`Agent ${agentId} not found`);
      return false;
    }

    // Validate decision against risk limits
    if (!this.validateDecision(decision, context)) {
      console.log(`Decision rejected for agent ${agentId}: Risk limit violation`);
      return false;
    }

    // Execute trade logic
    const success = await this.performTrade(decision, context);

    if (success) {
      // Notify decision subscribers
      const callbacks = this.decisionCallbacks.get(agentId) || [];
      callbacks.forEach(callback => callback(decision));

      console.log(`Agent ${agentId} executed ${decision.action} ${decision.quantity} ${decision.symbol} at $${decision.price}`);
    }

    return success;
  }

  /**
   * AI decision-making process using LLM
   */
  async makeAIDecision(agentId: string, symbol: string): Promise<AgentDecision | null> {
    const context = this.agents.get(agentId);
    if (!context) return null;

    const marketData = context.marketData[symbol];
    if (!marketData) return null;

    // This is where the LLM integration would happen
    // For now, we'll simulate a basic trading decision
    const decision = this.simulateLLMDecision(context, marketData);

    return decision;
  }

  /**
   * Simulate LLM decision-making (placeholder for actual LLM integration)
   */
  private simulateLLMDecision(context: AgentContext, marketData: MarketData): AgentDecision {
    const { strategy, portfolio, riskLimits } = context;

    // Simple momentum-based strategy simulation
    const priceChange = marketData.change24h || 0;
    const volume = marketData.volume;

    let action: 'buy' | 'sell' | 'hold' = 'hold';
    let confidence = 0.5;
    let reasoning = '';

    // Basic trading logic based on price movement and volume
    if (priceChange > 2 && volume > 1000000) {
      action = 'buy';
      confidence = Math.min(0.8, 0.5 + Math.abs(priceChange) / 10);
      reasoning = `Strong upward momentum detected: ${priceChange.toFixed(2)}% increase with high volume`;
    } else if (priceChange < -2 && volume > 1000000) {
      action = 'sell';
      confidence = Math.min(0.8, 0.5 + Math.abs(priceChange) / 10);
      reasoning = `Strong downward momentum detected: ${priceChange.toFixed(2)}% decrease with high volume`;
    } else if (Math.abs(priceChange) < 0.5) {
      action = 'hold';
      confidence = 0.7;
      reasoning = 'Low volatility detected, maintaining current position';
    }

    // Calculate position size based on risk limits
    const maxPositionValue = portfolio.totalValue * (riskLimits.maxPositionSize / 100);
    const quantity = action !== 'hold' ? Math.min(maxPositionValue / marketData.price, 10) : 0;

    return {
      action,
      symbol: marketData.symbol,
      quantity: Math.round(quantity * 100) / 100,
      price: marketData.price,
      confidence,
      reasoning,
      timestamp: new Date(),
    };
  }

  /**
   * Trigger decision-making for all agents
   */
  private async triggerAgentDecisions(symbol: string) {
    for (const [agentId, context] of this.agents) {
      // Check if agent should make a decision for this symbol
      if (context.strategy.tradingPairs.includes(symbol)) {
        try {
          const decision = await this.makeAIDecision(agentId, symbol);
          if (decision && decision.action !== 'hold') {
            await this.executeDecision(decision, agentId);
          }
        } catch (error) {
          console.error(`Error in decision making for agent ${agentId}:`, error);
        }
      }
    }
  }

  /**
   * Validate decision against risk limits
   */
  private validateDecision(decision: AgentDecision, context: AgentContext): boolean {
    const { portfolio, riskLimits } = context;

    if (decision.action === 'hold') return true;

    const positionValue = decision.quantity * (decision.price || 0);
    const maxPositionValue = portfolio.totalValue * (riskLimits.maxPositionSize / 100);

    // Check position size limit
    if (positionValue > maxPositionValue) {
      return false;
    }

    // Check if sufficient cash for buy orders
    if (decision.action === 'buy' && positionValue > portfolio.cash) {
      return false;
    }

    // Check if sufficient position for sell orders
    if (decision.action === 'sell') {
      const currentPosition = portfolio.positions[decision.symbol]?.quantity || 0;
      if (currentPosition < decision.quantity) {
        return false;
      }
    }

    return true;
  }

  /**
   * Perform the actual trade
   */
  private async performTrade(decision: AgentDecision, context: AgentContext): Promise<boolean> {
    const { portfolio } = context;
    const price = decision.price || 0;

    try {
      if (decision.action === 'buy') {
        const cost = decision.quantity * price;
        portfolio.cash -= cost;

        if (!portfolio.positions[decision.symbol]) {
          portfolio.positions[decision.symbol] = { quantity: 0, avgPrice: 0 };
        }

        const position = portfolio.positions[decision.symbol];
        const totalQuantity = position.quantity + decision.quantity;
        const totalCost = (position.quantity * position.avgPrice) + cost;
        position.avgPrice = totalCost / totalQuantity;
        position.quantity = totalQuantity;

      } else if (decision.action === 'sell') {
        const proceeds = decision.quantity * price;
        portfolio.cash += proceeds;

        const position = portfolio.positions[decision.symbol];
        if (position) {
          position.quantity -= decision.quantity;
          if (position.quantity <= 0) {
            delete portfolio.positions[decision.symbol];
          }
        }
      }

      // Add to trade history
      context.tradeHistory.push({
        ...decision,
        executedAt: new Date(),
        status: 'executed',
      });

      this.recalculatePortfolioValue(context);
      return true;

    } catch (error) {
      console.error('Trade execution failed:', error);
      return false;
    }
  }

  /**
   * Recalculate total portfolio value
   */
  private recalculatePortfolioValue(context: AgentContext) {
    let positionsValue = 0;

    for (const [symbol, position] of Object.entries(context.portfolio.positions)) {
      const marketData = context.marketData[symbol];
      if (marketData) {
        positionsValue += position.quantity * marketData.price;
      }
    }

    context.portfolio.totalValue = context.portfolio.cash + positionsValue;
  }

  /**
   * Get agent performance metrics
   */
  getAgentPerformance(agentId: string) {
    const context = this.agents.get(agentId);
    if (!context) return null;

    const initialCapital = Object.values(context.tradeHistory).reduce((sum, trade) => {
      return sum + (trade.quantity * (trade.price || 0));
    }, 10000); // This should come from agent config

    const totalReturn = context.portfolio.totalValue - initialCapital;
    const returnPercentage = (totalReturn / initialCapital) * 100;

    const winningTrades = context.tradeHistory.filter(trade =>
      trade.action === 'sell' && trade.proceeds > (trade.quantity * (trade.price || 0))
    ).length;

    const totalTrades = context.tradeHistory.length;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    return {
      totalValue: context.portfolio.totalValue,
      totalReturn,
      returnPercentage,
      winRate,
      totalTrades,
      cash: context.portfolio.cash,
      positionsValue: context.portfolio.totalValue - context.portfolio.cash,
      positions: context.portfolio.positions,
    };
  }

  /**
   * Get all agents performance for leaderboard
   */
  getAllAgentsPerformance() {
    const performance: Record<string, any> = {};

    for (const agentId of this.agents.keys()) {
      performance[agentId] = this.getAgentPerformance(agentId);
    }

    return performance;
  }
}

// Singleton instance for the application
export const tradingEngine = new TradingAgentEngine();