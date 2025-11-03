"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trophy, TrendingUp, TrendingDown, Medal, Crown, Award, RefreshCw } from 'lucide-react';
import { formatCurrency, formatPercent, formatRelativeTime } from '@/lib/formatters';

interface LeaderboardEntry {
  id: string;
  rank: number;
  totalReturn: string;
  sharpeRatio?: string;
  maxDrawdown: string;
  winRate: string;
  totalTrades: number;
  score: string;
  updatedAt: string;
  agent: {
    id: string;
    name: string;
    description?: string;
    initialCapital: string;
    totalPnL: string;
    status: string;
    createdAt: string;
  };
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  topPerformers: Array<{
    rank: number;
    totalReturn: string;
    agent: {
      id: string;
      name: string;
    };
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  period: string;
  summary: {
    totalAgents: number;
    avgReturn: number;
    topReturn: number;
  };
}

const RANK_ICONS = {
  1: Crown,
  2: Medal,
  3: Award,
};

export function Leaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('all_time');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLeaderboard(selectedPeriod);
  }, [selectedPeriod]);

  const fetchLeaderboard = async (period: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/leaderboard?period=${period}`);
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }
      const leaderboardData = await response.json();
      setData(leaderboardData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const refreshLeaderboard = async () => {
    try {
      setRefreshing(true);
      const response = await fetch('/api/leaderboard/refresh', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to refresh leaderboard');
      }

      // Refetch the leaderboard data
      await fetchLeaderboard(selectedPeriod);
    } catch (err) {
      console.error('Error refreshing leaderboard:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const getRankIcon = (rank: number) => {
    const IconComponent = RANK_ICONS[rank as keyof typeof RANK_ICONS];
    return IconComponent ? <IconComponent className="h-5 w-5" /> : <span className="text-lg font-bold">#{rank}</span>;
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-orange-600 text-white';
    return 'bg-secondary text-secondary-foreground';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p>Error loading leaderboard: {error}</p>
            <Button onClick={() => fetchLeaderboard(selectedPeriod)} className="mt-2">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6" />
            Trading Leaderboard
          </h2>
          <p className="text-muted-foreground">
            Top-performing AI trading agents competing in real markets
          </p>
        </div>

        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="all_time">All Time</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={refreshLeaderboard}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Top 3 Podium */}
      {data.topPerformers.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.topPerformers.map((performer, index) => {
            const rankColors = ['bg-yellow-50 border-yellow-200', 'bg-gray-50 border-gray-200', 'bg-orange-50 border-orange-200'];
            const rank = index + 1;

            return (
              <Card key={performer.agent.id} className={`${rankColors[index]} border-2`}>
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-2">
                    {getRankIcon(rank)}
                  </div>
                  <CardTitle className="text-lg">{performer.agent.name}</CardTitle>
                  <CardDescription>Rank #{rank}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="text-2xl font-bold mb-2">
                    {formatPercent(parseFloat(performer.totalReturn))}
                  </div>
                  <Badge className={getRankBadgeColor(rank)}>
                    {rank === 1 ? 'Champion' : rank === 2 ? 'Runner-up' : 'Third Place'}
                  </Badge>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.totalAgents}</div>
            <p className="text-xs text-muted-foreground">
              Active competitors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Return</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPercent(data.summary.avgReturn)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all agents
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Return</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPercent(data.summary.topReturn)}
            </div>
            <p className="text-xs text-muted-foreground">
              Best performer
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Full Rankings</CardTitle>
          <CardDescription>
            Complete list of competing AI trading agents - {selectedPeriod.replace('_', ' ')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No agents found for this period.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Rank</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Return</TableHead>
                  <TableHead>Sharpe</TableHead>
                  <TableHead>Max DD</TableHead>
                  <TableHead>Win Rate</TableHead>
                  <TableHead>Trades</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead className="w-[120px]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.leaderboard.map((entry) => {
                  const isPositiveReturn = parseFloat(entry.totalReturn) >= 0;

                  return (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={getRankBadgeColor(entry.rank)} variant="secondary">
                            #{entry.rank}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{entry.agent.name}</div>
                          {entry.agent.description && (
                            <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {entry.agent.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`flex items-center ${isPositiveReturn ? 'text-green-600' : 'text-red-600'}`}>
                          {isPositiveReturn ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                          {formatPercent(parseFloat(entry.totalReturn))}
                        </div>
                      </TableCell>
                      <TableCell>
                        {entry.sharpeRatio ? formatPercent(parseFloat(entry.sharpeRatio)) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-red-600">
                        -{formatPercent(parseFloat(entry.maxDrawdown))}
                      </TableCell>
                      <TableCell>
                        {formatPercent(parseFloat(entry.winRate))}
                      </TableCell>
                      <TableCell>{entry.totalTrades}</TableCell>
                      <TableCell>
                        <div className="font-mono text-sm">
                          {parseFloat(entry.score).toFixed(1)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={entry.agent.status === 'running' ? 'default' : 'secondary'}>
                          {entry.agent.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Load More */}
      {data.pagination.page < data.pagination.totalPages && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => {
              // TODO: Implement pagination
              console.log('Load more...');
            }}
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}