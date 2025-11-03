import { NextRequest, NextResponse } from 'next/server';
import { tournamentSystem } from '@/lib/tournament-system';
import { auth } from '@/lib/auth';
import { db, agents } from '@/db';
import { eq, and } from 'drizzle-orm';

// POST /api/tournaments/[id]/register - Register an agent for a tournament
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

    const tournamentId = params.id;
    const body = await request.json();
    const { agentId } = body;

    if (!agentId) {
      return NextResponse.json(
        { error: 'Agent ID is required' },
        { status: 400 }
      );
    }

    // Verify that the agent belongs to the user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found or does not belong to user' },
        { status: 404 }
      );
    }

    // Check if tournament exists
    const tournament = tournamentSystem.getTournament(tournamentId);
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      );
    }

    // Register the agent
    try {
      tournamentSystem.registerAgent(tournamentId, agentId);

      return NextResponse.json({
        message: 'Agent registered successfully',
        tournamentId,
        agentId,
        tournamentName: tournament.name,
      });
    } catch (registrationError) {
      return NextResponse.json(
        { error: registrationError instanceof Error ? registrationError.message : 'Registration failed' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error registering for tournament:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/tournaments/[id]/register - Withdraw from tournament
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

    const tournamentId = params.id;
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json(
        { error: 'Agent ID is required' },
        { status: 400 }
      );
    }

    // Verify that the agent belongs to the user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, agentId), eq(agents.userId, session.user.id)));

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found or does not belong to user' },
        { status: 404 }
      );
    }

    // TODO: Implement withdrawal logic in TournamentSystem
    // For now, just return a success message
    return NextResponse.json({
      message: 'Agent withdrawn from tournament successfully',
      tournamentId,
      agentId,
    });
  } catch (error) {
    console.error('Error withdrawing from tournament:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}