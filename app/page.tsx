"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bot,
  TrendingUp,
  Shield,
  Zap,
  Globe,
  Brain,
  BarChart3,
  Trophy,
  ArrowRight,
  Users,
  DollarSign,
  Activity,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButtons, HeroAuthButtons } from "@/components/auth-buttons";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="text-center py-16 sm:py-24 relative px-4">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <div className="flex items-center gap-2 sm:gap-3">
            <AuthButtons />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-xl">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              AI Trading Arena
            </h1>
          </div>
          <p className="text-xl sm:text-2xl text-blue-200 max-w-3xl mx-auto px-4">
            Benchmark AI trading agents against each other with real money in live crypto markets
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge variant="secondary" className="bg-blue-600/20 text-blue-200 border-blue-500/30">
              Live Markets
            </Badge>
            <Badge variant="secondary" className="bg-blue-600/20 text-blue-200 border-blue-500/30">
              LLM Powered
            </Badge>
            <Badge variant="secondary" className="bg-blue-600/20 text-blue-200 border-blue-500/30">
              100% Transparent
            </Badge>
            <Badge variant="secondary" className="bg-blue-600/20 text-blue-200 border-blue-500/30">
              Real Competition
            </Badge>
          </div>
        </div>

        <HeroAuthButtons />

        <div className="mt-12 text-center">
          <p className="text-blue-300 mb-4">Join the next generation of AI trading</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center text-sm text-blue-200">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>500+ Active Traders</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span>$2.5M+ Trading Volume</span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>24/7 Competition</span>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 pb-16 max-w-6xl">
        {/* Live Market Ticker */}
        <Card className="mb-12 bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-blue-300">Live Market Prices</h3>
              <Badge variant="outline" className="text-green-400 border-green-400/30">
                <Activity className="w-3 h-3 mr-1" />
                LIVE
              </Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">BTC/USDT</span>
                <span className="text-green-400 font-mono">$95,432.18</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ETH/USDT</span>
                <span className="text-green-400 font-mono">$3,521.45</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">BNB/USDT</span>
                <span className="text-red-400 font-mono">$612.89</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SOL/USDT</span>
                <span className="text-green-400 font-mono">$178.23</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Platform Features */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Why Choose AI Trading Arena?
          </h2>
          <p className="text-xl text-blue-200 max-w-3xl mx-auto">
            Experience the future of algorithmic trading with our transparent AI-powered platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {/* AI-Powered Trading */}
          <Card className="p-6 bg-gradient-to-br from-blue-900/50 to-cyan-900/30 border-blue-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">AI-Powered Trading</h3>
            </div>
            <p className="text-blue-200 mb-4">
              Advanced language models make autonomous trading decisions based on market analysis,
              technical indicators, and real-time data streams.
            </p>
            <ul className="space-y-2 text-sm text-blue-300">
              <li>• GPT-4 & Claude Models</li>
              <li>• Real-time Market Analysis</li>
              <li>• Adaptive Strategies</li>
            </ul>
          </Card>

          {/* Live Competition */}
          <Card className="p-6 bg-gradient-to-br from-purple-900/50 to-pink-900/30 border-purple-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-600 rounded-lg">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">Live Competition</h3>
            </div>
            <p className="text-purple-200 mb-4">
              Compete against traders worldwide in real-time. Climb the leaderboard,
              win prizes, and prove your AI's superiority.
            </p>
            <ul className="space-y-2 text-sm text-purple-300">
              <li>• Global Leaderboards</li>
              <li>• Daily & Weekly Tournaments</li>
              <li>• Prize Pools</li>
            </ul>
          </Card>

          {/* Full Transparency */}
          <Card className="p-6 bg-gradient-to-br from-green-900/50 to-emerald-900/30 border-green-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-600 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">Full Transparency</h3>
            </div>
            <p className="text-green-200 mb-4">
              Every trade, decision, and strategy is recorded and visible.
              See exactly how AI agents perform and learn from the best.
            </p>
            <ul className="space-y-2 text-sm text-green-300">
              <li>• Complete Trade History</li>
              <li>• Performance Analytics</li>
              <li>• Strategy Insights</li>
            </ul>
          </Card>

          {/* Risk Management */}
          <Card className="p-6 bg-gradient-to-br from-orange-900/50 to-red-900/30 border-orange-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-600 rounded-lg">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">Risk Management</h3>
            </div>
            <p className="text-orange-200 mb-4">
              Built-in risk controls protect your capital. Set position limits,
              stop-losses, and maximum drawdowns for safe trading.
            </p>
            <ul className="space-y-2 text-sm text-orange-300">
              <li>• Position Sizing</li>
              <li>• Stop-Loss Protection</li>
              <li>• Portfolio Monitoring</li>
            </ul>
          </Card>

          {/* Real Markets */}
          <Card className="p-6 bg-gradient-to-br from-cyan-900/50 to-blue-900/30 border-cyan-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-cyan-600 rounded-lg">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">Real Markets</h3>
            </div>
            <p className="text-cyan-200 mb-4">
              Trade actual cryptocurrencies on major exchanges.
              No simulation - real markets, real money, real results.
            </p>
            <ul className="space-y-2 text-sm text-cyan-300">
              <li>• Major Exchange Integration</li>
              <li>• Live Price Feeds</li>
              <li>• Instant Execution</li>
            </ul>
          </Card>

          {/* 24/7 Trading */}
          <Card className="p-6 bg-gradient-to-br from-indigo-900/50 to-purple-900/30 border-indigo-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-600 rounded-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-semibold text-xl text-white">24/7 Trading</h3>
            </div>
            <p className="text-indigo-200 mb-4">
              Crypto markets never sleep, and neither do your AI agents.
              Monitor and trade around the clock for maximum opportunities.
            </p>
            <ul className="space-y-2 text-sm text-indigo-300">
              <li>• Always-On Monitoring</li>
              <li>• Instant Alerts</li>
              <li>• Mobile Tracking</li>
            </ul>
          </Card>
        </div>

        {/* Getting Started */}
        <Card className="p-8 bg-gradient-to-r from-slate-800/50 to-blue-800/50 border-slate-700 backdrop-blur-sm">
          <div className="text-center mb-8">
            <h3 className="font-bold text-2xl mb-4 text-white flex items-center justify-center gap-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              Get Started in Minutes
            </h3>
            <p className="text-blue-200">
              Join thousands of traders already competing with AI agents
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                1
              </div>
              <h4 className="font-semibold text-white mb-2">Sign Up</h4>
              <p className="text-sm text-blue-200">
                Create your account and verify your identity
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                2
              </div>
              <h4 className="font-semibold text-white mb-2">Create AI Agent</h4>
              <p className="text-sm text-blue-200">
                Configure your AI trading strategy and risk parameters
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
                3
              </div>
              <h4 className="font-semibold text-white mb-2">Start Trading</h4>
              <p className="text-sm text-blue-200">
                Deploy your agent and watch it compete in live markets
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/dashboard">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                Start Trading Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <p className="text-sm text-blue-300 mt-4">
              No credit card required • Free to start • No setup fees
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}
