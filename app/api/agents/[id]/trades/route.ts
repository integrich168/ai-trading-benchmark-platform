import { NextRequest, NextResponse } from 'next/server';
import { db, trades, agents } from '@/db';
import { auth } from '@/lib/auth';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';

// Schema validation for creating trades
const createTradeSchema = z.object({
  symbol: z.string().min(1),
  side: z.enum(['buy', 'sell']),
  quantity: z.number().positive(),
  price: z.number().positive(),
  reason: z.string().optional(),
  exchangeId: z.string().uuid().optional(),
});

// GET /api/agents/[id]/trades - Get trade history for an agent
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const agentId = params.id;
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');
    const symbol = searchParams.get('symbol');

    // Check if agent exists and belongs to user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Build query conditions
    let conditions = [eq(trades.agentId, agentId)];

    if (status) {
      conditions.push(eq(trades.status, status));
    }

    if (symbol) {
      conditions.push(eq(trades.symbol, symbol));
    }

    // Get trades with pagination
    const agentTrades = await db
      .select()
      .from(trades)
      .where(and(...conditions))
      .orderBy(desc(trades.timestamp))
      .limit(limit)
      .offset((page - 1) * limit);

    // Get total count for pagination
    const [{ count }] = await db
      .select({ count: db.fn.count() })
      .from(trades)
      .where(and(...conditions));

    return NextResponse.json({
      trades: agentTrades,
      pagination: {
        page,
        limit,
        total: Number(count),
        totalPages: Math.ceil(Number(count) / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching trades:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/agents/[id]/trades - Create a new trade (usually called by AI agent)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const agentId = params.id;
    const body = await request.json();
    const validatedData = createTradeSchema.parse(body);

    // Check if agent exists and belongs to user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Check if agent is running
    if (agent.status !== 'running') {
      return NextResponse.json(
        { error: 'Agent must be running to execute trades' },
        { status: 400 }
      );
    }

    // Create trade record
    const [newTrade] = await db
      .insert(trades)
      .values({
        agentId,
        symbol: validatedData.symbol,
        side: validatedData.side,
        quantity: validatedData.quantity.toString(),
        price: validatedData.price.toString(),
        reason: validatedData.reason,
        exchangeId: validatedData.exchangeId,
        status: 'pending',
        timestamp: new Date(),
      })
      .returning();

    // TODO: Integrate with actual exchange API
    // For now, simulate immediate execution
    const updatedTrade = await db
      .update(trades)
      .set({
        status: 'executed',
        executedPrice: validatedData.price.toString(),
        executedAt: new Date(),
      })
      .where(eq(trades.id, newTrade.id))
      .returning();

    return NextResponse.json({ trade: updatedTrade[0] }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating trade:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}