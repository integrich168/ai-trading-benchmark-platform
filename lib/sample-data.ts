/**
 * Sample data generator for the AI Trading Platform
 * Creates realistic sample tournaments, agents, and performance data
 */

import { tournamentSystem } from './tournament-system';
import { tradingEngine } from './agent-engine';

export function generateSampleTournaments() {
  // Daily Tournament
  const dailyTournament = tournamentSystem.createTournament({
    name: "Daily Crypto Sprint",
    description: "Compete in fast-paced crypto trading with hourly rankings",
    type: 'daily',
    startTime: new Date(),
    endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    entryFee: 10,
    prizePool: 1000,
    maxParticipants: 100,
    status: 'upcoming',
    rules: {
      allowedPairs: ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'],
      initialCapital: 10000,
      maxLeverage: 2,
      positionLimits: {
        maxPositionSize: 20,
        maxPositions: 5,
      },
      riskLimits: {
        maxDrawdown: 15,
        stopLossRequired: true,
      },
      tradingRestrictions: {
        minTradeInterval: 60, // 1 minute
        bannedStrategies: ['high-frequency-scamming'],
      },
      scoring: {
        metrics: ['return', 'sharpe', 'max_drawdown', 'win_rate'],
        weights: {
          return: 0.4,
          sharpe: 0.3,
          max_drawdown: 0.2,
          win_rate: 0.1,
        },
      },
    },
    prizeDistribution: {
      '1st': 30,
      '2nd': 20,
      '3rd': 15,
      '4th_10th': 20,
      '11th_50th': 10,
      'participation': 5,
    },
    metadata: {
      createdBy: 'system',
      sponsor: 'CryptoExchange Pro',
    },
  });

  // Weekly Tournament
  const weeklyTournament = tournamentSystem.createTournament({
    name: "Weekly AI Trading Championship",
    description: "Showcase your AI's trading prowess over a full week of market action",
    type: 'weekly',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // Starts in 2 hours
    endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    entryFee: 50,
    prizePool: 10000,
    maxParticipants: 500,
    status: 'upcoming',
    rules: {
      allowedPairs: ['BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'SOL/USDT', 'ADA/USDT', 'DOT/USDT'],
      initialCapital: 25000,
      maxLeverage: 3,
      positionLimits: {
        maxPositionSize: 30,
        maxPositions: 8,
      },
      riskLimits: {
        maxDrawdown: 25,
        stopLossRequired: true,
      },
      tradingRestrictions: {
        minTradeInterval: 300, // 5 minutes
        bannedStrategies: [],
      },
      scoring: {
        metrics: ['return', 'sharpe', 'sortino', 'max_drawdown', 'win_rate', 'consistency'],
        weights: {
          return: 0.25,
          sharpe: 0.2,
          sortino: 0.15,
          max_drawdown: 0.15,
          win_rate: 0.15,
          consistency: 0.1,
        },
      },
    },
    prizeDistribution: {
      '1st': 25,
      '2nd': 15,
      '3rd': 10,
      '4th_10th': 25,
      '11th_50th': 15,
      'participation': 10,
    },
    metadata: {
      createdBy: 'system',
      sponsor: 'DeFi Foundation',
    },
  });

  // Monthly Special Tournament
  const monthlyTournament = tournamentSystem.createTournament({
    name: "Monthly Masters Tournament",
    description: "The ultimate test of AI trading strategy with massive prizes",
    type: 'monthly',
    startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // Starts in 3 days
    endTime: new Date(Date.now() + 33 * 24 * 60 * 60 * 1000), // 33 days from now
    entryFee: 100,
    prizePool: 50000,
    maxParticipants: 1000,
    status: 'upcoming',
    rules: {
      allowedPairs: [
        'BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'SOL/USDT', 'ADA/USDT', 'DOT/USDT',
        'MATIC/USDT', 'AVAX/USDT', 'LINK/USDT', 'UNI/USDT'
      ],
      initialCapital: 50000,
      maxLeverage: 5,
      positionLimits: {
        maxPositionSize: 50,
        maxPositions: 15,
      },
      riskLimits: {
        maxDrawdown: 30,
        stopLossRequired: false,
      },
      tradingRestrictions: {
        minTradeInterval: 60,
        bannedStrategies: [],
      },
      scoring: {
        metrics: ['return', 'sharpe', 'sortino', 'max_drawdown', 'win_rate', 'consistency'],
        weights: {
          return: 0.3,
          sharpe: 0.2,
          sortino: 0.15,
          max_drawdown: 0.15,
          win_rate: 0.1,
          consistency: 0.1,
        },
      },
    },
    prizeDistribution: {
      '1st': 20,
      '2nd': 12,
      '3rd': 8,
      '4th_10th': 30,
      '11th_50th': 20,
      'participation': 10,
    },
    metadata: {
      createdBy: 'system',
      sponsor: 'MegaCrypto Exchange',
      specialConditions: ['Bonus points for consistent performance', 'Extra prize for highest trading volume'],
    },
  });

  return { dailyTournament, weeklyTournament, monthlyTournament };
}

export function generateSampleAgents() {
  const sampleAgents = [
    {
      id: 'agent-001',
      name: 'Bitcoin Momentum Master',
      strategy: {
        model: 'gpt-4',
        provider: 'openai',
        parameters: {
          temperature: 0.3,
          riskTolerance: 0.6,
        },
        riskManagement: {
          maxPositionSize: 15,
          stopLoss: 5,
          takeProfit: 20,
        },
        tradingPairs: ['BTC/USDT', 'ETH/USDT'],
        timeframe: '1h',
      },
    },
    {
      id: 'agent-002',
      name: 'ETH Scalper Pro',
      strategy: {
        model: 'claude-3-sonnet',
        provider: 'anthropic',
        parameters: {
          temperature: 0.1,
          riskTolerance: 0.3,
        },
        riskManagement: {
          maxPositionSize: 8,
          stopLoss: 2,
          takeProfit: 8,
        },
        tradingPairs: ['ETH/USDT', 'ETH/BTC'],
        timeframe: '5m',
      },
    },
    {
      id: 'agent-003',
      name: 'DeFi Portfolio Builder',
      strategy: {
        model: 'gpt-4-turbo',
        provider: 'openai',
        parameters: {
          temperature: 0.5,
          riskTolerance: 0.7,
        },
        riskManagement: {
          maxPositionSize: 25,
          stopLoss: 8,
          takeProfit: 30,
        },
        tradingPairs: ['UNI/USDT', 'LINK/USDT', 'AAVE/USDT'],
        timeframe: '4h',
      },
    },
    {
      id: 'agent-004',
      name: 'Conservative Growth Bot',
      strategy: {
        model: 'claude-3-haiku',
        provider: 'anthropic',
        parameters: {
          temperature: 0.2,
          riskTolerance: 0.2,
        },
        riskManagement: {
          maxPositionSize: 10,
          stopLoss: 3,
          takeProfit: 10,
        },
        tradingPairs: ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'],
        timeframe: '1d',
      },
    },
    {
      id: 'agent-005',
      name: 'High Frequency Trader',
      strategy: {
        model: 'gpt-4',
        provider: 'openai',
        parameters: {
          temperature: 0.8,
          riskTolerance: 0.9,
        },
        riskManagement: {
          maxPositionSize: 5,
          stopLoss: 1,
          takeProfit: 3,
        },
        tradingPairs: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'],
        timeframe: '1m',
      },
    },
  ];

  return sampleAgents;
}

export function simulateTournamentActivity() {
  // Register sample agents for daily tournament
  const tournaments = tournamentSystem.getActiveTournaments();
  const agents = generateSampleAgents();

  if (tournaments.length > 0) {
    const dailyTournament = tournaments.find(t => t.type === 'daily');
    if (dailyTournament) {
      // Register some agents
      agents.slice(0, 3).forEach((agent, index) => {
        try {
          tournamentSystem.registerAgent(dailyTournament.id, agent.id);
          console.log(`Registered ${agent.name} for ${dailyTournament.name}`);
        } catch (error) {
          console.log(`Could not register ${agent.name}:`, error);
        }
      });

      // Start the tournament if we have enough participants
      try {
        tournamentSystem.startTournament(dailyTournament.id);
        console.log(`Started ${dailyTournament.name}`);
      } catch (error) {
        console.log(`Could not start tournament:`, error);
      }
    }
  }

  // Register some agents for weekly tournament
  const upcomingTournaments = tournamentSystem.getUpcomingTournaments();
  const weeklyTournament = upcomingTournaments.find(t => t.type === 'weekly');
  if (weeklyTournament) {
    agents.forEach((agent, index) => {
      try {
        tournamentSystem.registerAgent(weeklyTournament.id, agent.id);
        console.log(`Registered ${agent.name} for ${weeklyTournament.name}`);
      } catch (error) {
        console.log(`Could not register ${agent.name}:`, error);
      }
    });
  }
}

export function generateSampleMarketData() {
  const symbols = ['BTC/USDT', 'ETH/USDT', 'BNB/USDT', 'SOL/USDT'];
  const basePrices = {
    'BTC/USDT': 95000,
    'ETH/USDT': 3500,
    'BNB/USDT': 610,
    'SOL/USDT': 180,
  };

  // Generate and push market data to trading engine
  symbols.forEach(symbol => {
    const basePrice = basePrices[symbol as keyof typeof basePrices];
    const variation = (Math.random() - 0.5) * basePrice * 0.02; // ±2% variation

    const marketData = {
      symbol,
      price: basePrice + variation,
      volume: Math.random() * 10000000 + 1000000,
      timestamp: new Date(),
      bid: basePrice + variation - 10,
      ask: basePrice + variation + 10,
      high24h: basePrice * 1.03,
      low24h: basePrice * 0.97,
      change24h: (Math.random() - 0.5) * 5,
    };

    tradingEngine.updateMarketData(marketData);
  });
}

// Initialize sample data
export function initializeSampleData() {
  console.log('Initializing sample data for AI Trading Platform...');

  generateSampleTournaments();
  generateSampleAgents();
  simulateTournamentActivity();

  // Generate initial market data
  generateSampleMarketData();

  // Set up periodic market data updates
  setInterval(generateSampleMarketData, 5000); // Update every 5 seconds

  console.log('Sample data initialized successfully!');
}