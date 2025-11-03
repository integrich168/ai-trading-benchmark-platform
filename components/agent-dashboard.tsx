"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Play,
  Pause,
  Square,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Plus,
  Settings,
  Eye
} from 'lucide-react';
import { formatCurrency, formatPercent } from '@/lib/formatters';

interface Agent {
  id: string;
  name: string;
  description?: string;
  status: 'draft' | 'deployed' | 'running' | 'paused' | 'stopped' | 'error';
  initialCapital: string;
  currentCapital: string;
  totalPnL: string;
  winRate: string;
  totalTrades: number;
  activePositions: number;
  lastTradeAt?: string;
  deployedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface AgentDashboardProps {
  onCreateAgent?: () => void;
  onViewAgent?: (agentId: string) => void;
}

export function AgentDashboard({ onCreateAgent, onViewAgent }: AgentDashboardProps) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/agents');
      if (!response.ok) {
        throw new Error('Failed to fetch agents');
      }
      const data = await response.json();
      setAgents(data.agents || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleAgentAction = async (agentId: string, action: string) => {
    try {
      const response = await fetch(`/api/agents/${agentId}/deploy?action=${action}`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} agent`);
      }

      // Refresh agents list
      await fetchAgents();
    } catch (err) {
      console.error(`Error ${action}ing agent:`, err);
    }
  };

  const getStatusBadge = (status: Agent['status']) => {
    const variants: Record<Agent['status'], 'default' | 'secondary' | 'destructive' | 'outline'> = {
      draft: 'outline',
      deployed: 'secondary',
      running: 'default',
      paused: 'outline',
      stopped: 'destructive',
      error: 'destructive',
    };

    return (
      <Badge variant={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const calculatePnLPercentage = (initialCapital: string, totalPnL: string) => {
    const initial = parseFloat(initialCapital);
    const pnl = parseFloat(totalPnL);
    return ((pnl / initial) * 100).toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p>Error loading agents: {error}</p>
            <Button onClick={fetchAgents} className="mt-2">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
            <p className="text-xs text-muted-foreground">
              {agents.filter(a => a.status === 'running').length} running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                agents.reduce((sum, agent) => sum + parseFloat(agent.totalPnL), 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all agents
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.reduce((sum, agent) => sum + agent.totalTrades, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Win Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.length > 0
                ? formatPercent(
                    agents.reduce((sum, agent) => sum + parseFloat(agent.winRate), 0) / agents.length
                  )
                : '0%'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Across all agents
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Create New Agent Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">My Agents</h2>
        <Button onClick={onCreateAgent}>
          <Plus className="h-4 w-4 mr-2" />
          Create Agent
        </Button>
      </div>

      {/* Agents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Trading Agents</CardTitle>
          <CardDescription>
            Manage and monitor your AI trading agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {agents.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                You haven't created any agents yet.
              </p>
              <Button onClick={onCreateAgent}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Agent
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>P&L</TableHead>
                  <TableHead>Return %</TableHead>
                  <TableHead>Win Rate</TableHead>
                  <TableHead>Trades</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agents.map((agent) => {
                  const pnlPercentage = calculatePnLPercentage(agent.initialCapital, agent.totalPnL);
                  const isPositive = parseFloat(agent.totalPnL) >= 0;

                  return (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{agent.name}</div>
                          {agent.description && (
                            <div className="text-sm text-muted-foreground">
                              {agent.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(agent.status)}</TableCell>
                      <TableCell>
                        <div className={`flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                          {formatCurrency(parseFloat(agent.totalPnL))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
                          {formatPercent(parseFloat(pnlPercentage))}
                        </span>
                      </TableCell>
                      <TableCell>{formatPercent(parseFloat(agent.winRate))}</TableCell>
                      <TableCell>{agent.totalTrades}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onViewAgent?.(agent.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {agent.status === 'draft' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAgentAction(agent.id, 'start')}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          )}

                          {agent.status === 'running' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAgentAction(agent.id, 'stop')}
                            >
                              <Pause className="h-4 w-4" />
                            </Button>
                          )}

                          {agent.status === 'paused' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAgentAction(agent.id, 'start')}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}