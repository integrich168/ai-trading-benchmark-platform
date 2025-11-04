import { NextRequest, NextResponse } from 'next/server';
import { db, agents, trades, portfolioSnapshots, benchmarks } from '@/db';
import { auth } from '@/lib/auth';
import { eq, and, desc } from 'drizzle-orm';
import { z } from 'zod';

// Schema validation for updating agents
const updateAgentSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  strategy: z.any().optional(),
  status: z.enum(['draft', 'deployed', 'running', 'paused', 'stopped', 'error']).optional(),
});

// GET /api/agents/[id] - Get a specific agent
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

    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Get recent trades
    const recentTrades = await db
      .select()
      .from(trades)
      .where(eq(trades.agentId, agentId))
      .orderBy(desc(trades.timestamp))
      .limit(10);

    // Get latest portfolio snapshot
    const [latestSnapshot] = await db
      .select()
      .from(portfolioSnapshots)
      .where(eq(portfolioSnapshots.agentId, agentId))
      .orderBy(desc(portfolioSnapshots.timestamp))
      .limit(1);

    // Get latest benchmarks
    const latestBenchmarks = await db
      .select()
      .from(benchmarks)
      .where(eq(benchmarks.agentId, agentId))
      .orderBy(desc(benchmarks.calculatedAt))
      .limit(6); // Different time periods

    return NextResponse.json({
      agent,
      recentTrades,
      latestSnapshot,
      benchmarks: latestBenchmarks,
    });
  } catch (error) {
    console.error('Error fetching agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/agents/[id] - Update an agent
export async function PUT(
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
    const validatedData = updateAgentSchema.parse(body);

    // Check if agent exists and belongs to user
    const [existingAgent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!existingAgent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Update agent
    const updateData: any = {};
    if (validatedData.name !== undefined) updateData.name = validatedData.name;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.strategy !== undefined) updateData.strategy = validatedData.strategy;
    if (validatedData.status !== undefined) {
      updateData.status = validatedData.status;

      // Set deployment timestamp when agent is first deployed
      if (validatedData.status === 'deployed' && existingAgent.status !== 'deployed') {
        updateData.deployedAt = new Date();
      }
    }
    updateData.updatedAt = new Date();

    const [updatedAgent] = await db
      .update(agents)
      .set(updateData)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)))
      .returning();

    return NextResponse.json({ agent: updatedAgent });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/agents/[id] - Delete an agent
export async function DELETE(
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

    // Check if agent exists and belongs to user
    const [existingAgent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!existingAgent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Prevent deletion of running agents
    if (existingAgent.status === 'running') {
      return NextResponse.json(
        { error: 'Cannot delete a running agent. Stop it first.' },
        { status: 400 }
      );
    }

    // Delete agent (cascades to trades, snapshots, benchmarks, logs)
    await db
      .delete(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    return NextResponse.json({ message: 'Agent deleted successfully' });
  } catch (error) {
    console.error('Error deleting agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}