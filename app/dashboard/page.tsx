"use client";

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AgentDashboard } from '@/components/agent-dashboard';
import { Leaderboard } from '@/components/leaderboard';
import { CreateAgentForm } from '@/components/create-agent-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Bot, Plus, Trophy, BarChart3 } from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateAgent, setShowCreateAgent] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAgentCreated = () => {
    setShowCreateAgent(false);
    setRefreshKey(prev => prev + 1); // Force refresh of agent dashboard
    setActiveTab('overview');
  };

  const handleViewAgent = (agentId: string) => {
    // TODO: Navigate to agent detail page
    console.log('View agent:', agentId);
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Trading Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and manage your AI trading agents competing in live markets
          </p>
        </div>

        <Dialog open={showCreateAgent} onOpenChange={setShowCreateAgent}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Agent
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New AI Trading Agent</DialogTitle>
              <DialogDescription>
                Configure an autonomous AI agent that will trade on your behalf using advanced language models
              </DialogDescription>
            </DialogHeader>
            <CreateAgentForm
              onSuccess={handleAgentCreated}
              onCancel={() => setShowCreateAgent(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="agents" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            My Agents
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Leaderboard
          </TabsTrigger>
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Create Agent
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <AgentDashboard
            key={refreshKey}
            onCreateAgent={() => setShowCreateAgent(true)}
            onViewAgent={handleViewAgent}
          />
        </TabsContent>

        <TabsContent value="agents">
          <AgentDashboard
            key={refreshKey}
            onCreateAgent={() => setShowCreateAgent(true)}
            onViewAgent={handleViewAgent}
          />
        </TabsContent>

        <TabsContent value="leaderboard">
          <Leaderboard />
        </TabsContent>

        <TabsContent value="create">
          <CreateAgentForm
            onSuccess={handleAgentCreated}
            onCancel={() => setActiveTab('overview')}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}