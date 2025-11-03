import { NextRequest, NextResponse } from 'next/server';
import { db, agents, type NewAgent } from '@/db';
import { auth } from '@/lib/auth';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';

// Schema validation for creating agents
const createAgentSchema = z.object({
  name: z.string().min(1, 'Agent name is required').max(100),
  description: z.string().optional(),
  strategy: z.object({
    model: z.string(),
    provider: z.string(),
    parameters: z.record(z.any()),
    riskManagement: z.object({
      maxPositionSize: z.number(),
      stopLoss: z.number(),
      takeProfit: z.number(),
    }),
    tradingPairs: z.array(z.string()),
    timeframe: z.string(),
  }),
  initialCapital: z.number().min(100, 'Minimum initial capital is $100'),
});

// GET /api/agents - List all agents for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userAgents = await db
      .select({
        id: agents.id,
        name: agents.name,
        description: agents.description,
        status: agents.status,
        initialCapital: agents.initialCapital,
        currentCapital: agents.currentCapital,
        totalPnL: agents.totalPnL,
        winRate: agents.winRate,
        totalTrades: agents.totalTrades,
        activePositions: agents.activePositions,
        lastTradeAt: agents.lastTradeAt,
        deployedAt: agents.deployedAt,
        createdAt: agents.createdAt,
        updatedAt: agents.updatedAt,
      })
      .from(agents)
      .where(eq(agents.userId, session.user.id))
      .orderBy(desc(agents.createdAt));

    return NextResponse.json({ agents: userAgents });
  } catch (error) {
    console.error('Error fetching agents:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/agents - Create a new agent
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createAgentSchema.parse(body);

    const newAgent: NewAgent = {
      name: validatedData.name,
      description: validatedData.description,
      strategy: validatedData.strategy,
      initialCapital: validatedData.initialCapital.toString(),
      currentCapital: validatedData.initialCapital.toString(),
      userId: session.user.id,
      status: 'draft',
    };

    const [createdAgent] = await db.insert(agents).values(newAgent).returning();

    return NextResponse.json({ agent: createdAgent }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}