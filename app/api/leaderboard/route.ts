import { NextRequest, NextResponse } from 'next/server';
import { db, leaderboard, agents, benchmarks } from '@/db';
import { eq, desc, and, asc } from 'drizzle-orm';

// GET /api/leaderboard - Get the leaderboard
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const period = searchParams.get('period') || 'all_time';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Valid periods
    const validPeriods = ['daily', 'weekly', 'monthly', 'all_time'];
    if (!validPeriods.includes(period)) {
      return NextResponse.json(
        { error: 'Invalid period. Must be one of: ' + validPeriods.join(', ') },
        { status: 400 }
      );
    }

    // Get leaderboard entries with agent information
    const leaderboardEntries = await db
      .select({
        id: leaderboard.id,
        rank: leaderboard.rank,
        totalReturn: leaderboard.totalReturn,
        sharpeRatio: leaderboard.sharpeRatio,
        maxDrawdown: leaderboard.maxDrawdown,
        winRate: leaderboard.winRate,
        totalTrades: leaderboard.totalTrades,
        score: leaderboard.score,
        updatedAt: leaderboard.updatedAt,
        agent: {
          id: agents.id,
          name: agents.name,
          description: agents.description,
          initialCapital: agents.initialCapital,
          totalPnL: agents.totalPnL,
          status: agents.status,
          createdAt: agents.createdAt,
        },
      })
      .from(leaderboard)
      .innerJoin(agents, eq(leaderboard.agentId, agents.id))
      .where(and(
        eq(leaderboard.period, period),
        eq(agents.status, 'running') // Only show running agents
      ))
      .orderBy(asc(leaderboard.rank))
      .limit(limit)
      .offset((page - 1) * limit);

    // Get total count
    const [{ count }] = await db
      .select({ count: db.fn.count() })
      .from(leaderboard)
      .innerJoin(agents, eq(leaderboard.agentId, agents.id))
      .where(and(
        eq(leaderboard.period, period),
        eq(agents.status, 'running')
      ));

    // Get top performers for highlights
    const topPerformers = await db
      .select({
        rank: leaderboard.rank,
        totalReturn: leaderboard.totalReturn,
        agent: {
          id: agents.id,
          name: agents.name,
        },
      })
      .from(leaderboard)
      .innerJoin(agents, eq(leaderboard.agentId, agents.id))
      .where(and(
        eq(leaderboard.period, period),
        eq(agents.status, 'running')
      ))
      .orderBy(asc(leaderboard.rank))
      .limit(3);

    return NextResponse.json({
      leaderboard: leaderboardEntries,
      topPerformers,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
      period,
      summary: {
        totalAgents: Number(count),
        avgReturn: leaderboardEntries.length > 0
          ? leaderboardEntries.reduce((sum, entry) => sum + Number(entry.totalReturn), 0) / leaderboardEntries.length
          : 0,
        topReturn: leaderboardEntries.length > 0 ? Number(leaderboardEntries[0]?.totalReturn || 0) : 0,
      }
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/leaderboard/refresh - Refresh leaderboard (admin only)
export async function POST(request: NextRequest) {
  try {
    // TODO: Add admin authentication check
    // For now, this endpoint can be called to recalculate rankings

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all_time';

    // Get all running agents with their latest benchmarks
    const agentsWithBenchmarks = await db
      .select({
        agentId: agents.id,
        agentName: agents.name,
        totalReturn: benchmarks.totalReturn,
        sharpeRatio: benchmarks.sharpeRatio,
        maxDrawdown: benchmarks.maxDrawdown,
        winRate: benchmarks.winRate,
        totalTrades: benchmarks.totalTrades,
        benchmarkCalculatedAt: benchmarks.calculatedAt,
      })
      .from(agents)
      .leftJoin(benchmarks, and(
        eq(benchmarks.agentId, agents.id),
        eq(benchmarks.period, period === 'all_time' ? 'all' :
            period === 'daily' ? '1d' :
            period === 'weekly' ? '1w' : '1m')
      ))
      .where(eq(agents.status, 'running'));

    // Calculate scores and rank
    const scoredAgents = agentsWithBenchmarks
      .filter(agent => agent.totalReturn !== null) // Only agents with benchmarks
      .map(agent => {
        // Calculate composite score (weighted average)
        const returnWeight = 0.4;
        const sharpeWeight = 0.3;
        const riskWeight = 0.2; // Lower drawdown is better
        const consistencyWeight = 0.1;

        const totalReturn = Number(agent.totalReturn) || 0;
        const sharpeRatio = Number(agent.sharpeRatio) || 0;
        const maxDrawdown = Math.abs(Number(agent.maxDrawdown) || 0);
        const winRate = Number(agent.winRate) || 0;

        // Normalize metrics (simple scoring)
        const returnScore = Math.max(0, Math.min(100, totalReturn + 50)); // Assuming returns can be negative
        const sharpeScore = Math.max(0, Math.min(100, (sharpeRatio + 2) * 25)); // Assuming Sharpe ranges from -2 to 2
        const riskScore = Math.max(0, Math.min(100, 100 - maxDrawdown)); // Lower drawdown = higher score
        const consistencyScore = winRate * 100;

        const compositeScore =
          returnScore * returnWeight +
          sharpeScore * sharpeWeight +
          riskScore * riskWeight +
          consistencyScore * consistencyWeight;

        return {
          ...agent,
          score: compositeScore,
        };
      })
      .sort((a, b) => b.score - a.score) // Sort by score descending
      .map((agent, index) => ({
        ...agent,
        rank: index + 1,
      }));

    // Update leaderboard
    // Clear existing entries for this period
    await db.delete(leaderboard).where(eq(leaderboard.period, period));

    // Insert new rankings
    if (scoredAgents.length > 0) {
      await db.insert(leaderboard).values(
        scoredAgents.map(agent => ({
          agentId: agent.agentId,
          period,
          rank: agent.rank,
          totalReturn: agent.totalReturn.toString(),
          sharpeRatio: agent.sharpeRatio?.toString(),
          maxDrawdown: agent.maxDrawdown.toString(),
          winRate: agent.winRate.toString(),
          totalTrades: agent.totalTrades,
          score: agent.score.toString(),
          updatedAt: new Date(),
        }))
      );
    }

    return NextResponse.json({
      message: 'Leaderboard refreshed successfully',
      updatedCount: scoredAgents.length,
      period,
    });
  } catch (error) {
    console.error('Error refreshing leaderboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}