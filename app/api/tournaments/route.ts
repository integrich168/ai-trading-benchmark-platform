import { NextRequest, NextResponse } from 'next/server';
import { tournamentSystem } from '@/lib/tournament-system';
import { auth } from '@/lib/auth';
import { z } from 'zod';

// Schema for creating tournaments
const createTournamentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  type: z.enum(['daily', 'weekly', 'monthly', 'seasonal', 'special']),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  entryFee: z.number().min(0),
  prizePool: z.number().min(0),
  maxParticipants: z.number().min(2).max(1000),
  rules: z.object({
    allowedPairs: z.array(z.string()).min(1),
    initialCapital: z.number().min(100),
    maxLeverage: z.number().min(1),
    positionLimits: z.object({
      maxPositionSize: z.number().min(1).max(100),
      maxPositions: z.number().min(1).max(50),
    }),
    riskLimits: z.object({
      maxDrawdown: z.number().min(1).max(100),
      stopLossRequired: z.boolean(),
    }),
    tradingRestrictions: z.object({
      minTradeInterval: z.number().min(1),
      bannedStrategies: z.array(z.string()).optional(),
    }),
    scoring: z.object({
      metrics: z.array(z.enum(['return', 'sharpe', 'sortino', 'max_drawdown', 'win_rate', 'consistency'])),
      weights: z.record(z.number()),
    }),
  }),
  prizeDistribution: z.object({
    '1st': z.number().min(0),
    '2nd': z.number().min(0),
    '3rd': z.number().min(0),
    '4th_10th': z.number().min(0),
    '11th_50th': z.number().min(0),
    'participation': z.number().min(0),
  }),
});

// GET /api/tournaments - List tournaments
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    let tournaments = [];

    if (status === 'active') {
      tournaments = tournamentSystem.getActiveTournaments();
    } else if (status === 'upcoming') {
      tournaments = tournamentSystem.getUpcomingTournaments();
    } else {
      // Get all tournaments (would need to add this method to TournamentSystem)
      tournaments = [...tournamentSystem.getActiveTournaments(), ...tournamentSystem.getUpcomingTournaments()];
    }

    // Filter by type if specified
    if (type) {
      tournaments = tournaments.filter(t => t.type === type);
    }

    // Add participant counts and current leaderboard info
    const tournamentsWithInfo = tournaments.map(tournament => {
      const participants = tournamentSystem.getTournamentParticipants(tournament.id);
      const leaderboard = tournamentSystem.getLeaderboard(tournament.id);

      return {
        ...tournament,
        participantCount: participants.length,
        topPerformer: leaderboard?.participants[0] || null,
        isRegistered: participants.some(p => p.agentId === session.user.id), // This would need to be adjusted for actual agent IDs
      };
    });

    return NextResponse.json({ tournaments: tournamentsWithInfo });
  } catch (error) {
    console.error('Error fetching tournaments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/tournaments - Create a new tournament (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // TODO: Add admin role check
    // if (!session.user.isAdmin) {
    //   return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    // }

    const body = await request.json();
    const validatedData = createTournamentSchema.parse(body);

    // Validate that prize distribution adds up to 100%
    const totalDistribution = Object.values(validatedData.prizeDistribution).reduce((sum, val) => sum + val, 0);
    if (Math.abs(totalDistribution - 100) > 0.01) {
      return NextResponse.json(
        { error: 'Prize distribution must total 100%' },
        { status: 400 }
      );
    }

    // Validate scoring weights
    const totalWeight = Object.values(validatedData.rules.scoring.weights).reduce((sum, val) => sum + val, 0);
    if (Math.abs(totalWeight - 1) > 0.01) {
      return NextResponse.json(
        { error: 'Scoring weights must total 1.0' },
        { status: 400 }
      );
    }

    const tournamentId = tournamentSystem.createTournament({
      ...validatedData,
      startTime: new Date(validatedData.startTime),
      endTime: new Date(validatedData.endTime),
      status: 'upcoming',
      metadata: {
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({
      message: 'Tournament created successfully',
      tournamentId,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating tournament:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}