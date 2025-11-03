import { NextRequest, NextResponse } from 'next/server';
import { db, agents, agentLogs } from '@/db';
import { auth } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// POST /api/agents/[id]/deploy - Deploy an agent to start trading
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

    // Check if agent exists and belongs to user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Check if agent is in draft state
    if (agent.status !== 'draft') {
      return NextResponse.json(
        { error: 'Only draft agents can be deployed' },
        { status: 400 }
      );
    }

    // Update agent status to deployed
    const [updatedAgent] = await db
      .update(agents)
      .set({
        status: 'deployed',
        deployedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)))
      .returning();

    // Log the deployment
    await db.insert(agentLogs).values({
      agentId,
      level: 'info',
      message: 'Agent deployed successfully',
      data: {
        status: 'deployed',
        deployedAt: new Date(),
        userId: session.user.id,
      },
      timestamp: new Date(),
    });

    // TODO: Start the actual trading agent container/process
    // This would involve Docker or similar containerization
    // For now, we'll simulate the deployment

    return NextResponse.json({
      agent: updatedAgent,
      message: 'Agent deployed successfully',
    });
  } catch (error) {
    console.error('Error deploying agent:', error);

    // Log the error
    if (params.id) {
      await db.insert(agentLogs).values({
        agentId: params.id,
        level: 'error',
        message: 'Failed to deploy agent',
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        timestamp: new Date(),
      });
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/agents/[id]/start - Start a deployed agent
export async function POST_START(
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
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    // Check if agent is deployed but not running
    if (agent.status !== 'deployed' && agent.status !== 'paused') {
      return NextResponse.json(
        { error: 'Agent must be deployed or paused to start' },
        { status: 400 }
      );
    }

    // Update agent status to running
    const [updatedAgent] = await db
      .update(agents)
      .set({
        status: 'running',
        updatedAt: new Date(),
      })
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)))
      .returning();

    // Log the start
    await db.insert(agentLogs).values({
      agentId,
      level: 'info',
      message: 'Agent started',
      data: { status: 'running', userId: session.user.id },
      timestamp: new Date(),
    });

    // TODO: Start the actual trading process
    // This would involve starting the container or process

    return NextResponse.json({
      agent: updatedAgent,
      message: 'Agent started successfully',
    });
  } catch (error) {
    console.error('Error starting agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/agents/[id]/stop - Stop a running agent
export async function POST_STOP(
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
        { error: 'Agent must be running to stop' },
        { status: 400 }
      );
    }

    // Update agent status to stopped
    const [updatedAgent] = await db
      .update(agents)
      .set({
        status: 'stopped',
        updatedAt: new Date(),
      })
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)))
      .returning();

    // Log the stop
    await db.insert(agentLogs).values({
      agentId,
      level: 'info',
      message: 'Agent stopped',
      data: { status: 'stopped', userId: session.user.id },
      timestamp: new Date(),
    });

    // TODO: Stop the actual trading process
    // This would involve stopping the container or process

    return NextResponse.json({
      agent: updatedAgent,
      message: 'Agent stopped successfully',
    });
  } catch (error) {
    console.error('Error stopping agent:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Handle different actions based on the request
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  switch (action) {
    case 'start':
      return POST_START(request, { params });
    case 'stop':
      return POST_STOP(request, { params });
    default:
      return POST(request, { params });
  }
}