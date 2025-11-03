"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Bot,
  DollarSign,
  Settings,
  AlertTriangle,
  Info,
  Plus,
  X,
} from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';

interface CreateAgentFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface StrategyConfig {
  model: string;
  provider: string;
  parameters: Record<string, any>;
  riskManagement: {
    maxPositionSize: number;
    stopLoss: number;
    takeProfit: number;
  };
  tradingPairs: string[];
  timeframe: string;
}

const DEFAULT_STRATEGY: StrategyConfig = {
  model: 'gpt-4',
  provider: 'openai',
  parameters: {
    temperature: 0.3,
    maxTokens: 1000,
    riskTolerance: 0.5,
  },
  riskManagement: {
    maxPositionSize: 10,
    stopLoss: 5,
    takeProfit: 15,
  },
  tradingPairs: ['BTC/USDT', 'ETH/USDT'],
  timeframe: '1h',
};

const AI_MODELS = [
  { value: 'gpt-4', label: 'GPT-4', provider: 'openai' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', provider: 'openai' },
  { value: 'claude-3-opus', label: 'Claude 3 Opus', provider: 'anthropic' },
  { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet', provider: 'anthropic' },
  { value: 'claude-3-haiku', label: 'Claude 3 Haiku', provider: 'anthropic' },
];

const TRADING_PAIRS = [
  'BTC/USDT',
  'ETH/USDT',
  'BNB/USDT',
  'XRP/USDT',
  'ADA/USDT',
  'SOL/USDT',
  'DOGE/USDT',
  'DOT/USDT',
  'MATIC/USDT',
  'AVAX/USDT',
];

const TIMEFRAMES = [
  { value: '1m', label: '1 minute' },
  { value: '5m', label: '5 minutes' },
  { value: '15m', label: '15 minutes' },
  { value: '30m', label: '30 minutes' },
  { value: '1h', label: '1 hour' },
  { value: '4h', label: '4 hours' },
  { value: '1d', label: '1 day' },
];

export function CreateAgentForm({ onSuccess, onCancel }: CreateAgentFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    initialCapital: 10000,
    strategy: { ...DEFAULT_STRATEGY },
  });

  const [newTradingPair, setNewTradingPair] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Agent name is required');
      return;
    }

    if (formData.strategy.tradingPairs.length === 0) {
      setError('At least one trading pair is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create agent');
      }

      const result = await response.json();
      console.log('Agent created successfully:', result);

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const addTradingPair = () => {
    if (newTradingPair && !formData.strategy.tradingPairs.includes(newTradingPair)) {
      setFormData(prev => ({
        ...prev,
        strategy: {
          ...prev.strategy,
          tradingPairs: [...prev.strategy.tradingPairs, newTradingPair],
        },
      }));
      setNewTradingPair('');
    }
  };

  const removeTradingPair = (pair: string) => {
    setFormData(prev => ({
      ...prev,
      strategy: {
        ...prev.strategy,
        tradingPairs: prev.strategy.tradingPairs.filter(p => p !== pair),
      },
    }));
  };

  return (
    <TooltipProvider>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Create New AI Trading Agent
          </CardTitle>
          <CardDescription>
            Configure an autonomous AI agent that will trade on your behalf using advanced language models
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Agent Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Bitcoin Momentum Trader"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="initialCapital">
                    Initial Capital *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-4 w-4 ml-1 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>The starting capital for this agent (minimum $100)</p>
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="initialCapital"
                      type="number"
                      value={formData.initialCapital}
                      onChange={(e) => setFormData(prev => ({ ...prev, initialCapital: parseFloat(e.target.value) || 0 }))}
                      min="100"
                      step="100"
                      className="pl-9"
                      required
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(formData.initialCapital)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your agent's trading strategy and objectives..."
                  rows={3}
                />
              </div>
            </div>

            {/* AI Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Settings className="h-5 w-5" />
                AI Configuration
              </h3>

              <Tabs defaultValue="model" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="model">AI Model</TabsTrigger>
                  <TabsTrigger value="trading">Trading</TabsTrigger>
                  <TabsTrigger value="risk">Risk Management</TabsTrigger>
                </TabsList>

                <TabsContent value="model" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>AI Model</Label>
                      <Select
                        value={formData.strategy.model}
                        onValueChange={(value) => {
                          const selectedModel = AI_MODELS.find(m => m.value === value);
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              model: value,
                              provider: selectedModel?.provider || 'openai',
                            },
                          }));
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AI_MODELS.map((model) => (
                            <SelectItem key={model.value} value={model.value}>
                              {model.label} ({model.provider})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Provider</Label>
                      <Input value={formData.strategy.provider} disabled />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label>Temperature: {formData.strategy.parameters.temperature}</Label>
                      <p className="text-sm text-muted-foreground mb-2">
                        Controls randomness in AI decisions (0 = deterministic, 1 = very creative)
                      </p>
                      <Slider
                        value={[formData.strategy.parameters.temperature]}
                        onValueChange={([value]) =>
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              parameters: {
                                ...prev.strategy.parameters,
                                temperature: value,
                              },
                            },
                          }))
                        }
                        min={0}
                        max={1}
                        step={0.1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label>Risk Tolerance: {formData.strategy.parameters.riskTolerance}</Label>
                      <p className="text-sm text-muted-foreground mb-2">
                        How risk-averse the AI should be (0 = conservative, 1 = aggressive)
                      </p>
                      <Slider
                        value={[formData.strategy.parameters.riskTolerance]}
                        onValueChange={([value]) =>
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              parameters: {
                                ...prev.strategy.parameters,
                                riskTolerance: value,
                              },
                            },
                          }))
                        }
                        min={0}
                        max={1}
                        step={0.1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="trading" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Trading Pairs</Label>
                    <div className="flex gap-2">
                      <Select value={newTradingPair} onValueChange={setNewTradingPair}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select trading pair" />
                        </SelectTrigger>
                        <SelectContent>
                          {TRADING_PAIRS.filter(pair => !formData.strategy.tradingPairs.includes(pair)).map((pair) => (
                            <SelectItem key={pair} value={pair}>
                              {pair}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button type="button" onClick={addTradingPair}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {formData.strategy.tradingPairs.map((pair) => (
                        <Badge key={pair} variant="secondary" className="flex items-center gap-1">
                          {pair}
                          <X
                            className="h-3 w-3 cursor-pointer"
                            onClick={() => removeTradingPair(pair)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Timeframe</Label>
                    <Select
                      value={formData.strategy.timeframe}
                      onValueChange={(value) =>
                        setFormData(prev => ({
                          ...prev,
                          strategy: {
                            ...prev.strategy,
                            timeframe: value,
                          },
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEFRAMES.map((timeframe) => (
                          <SelectItem key={timeframe.value} value={timeframe.value}>
                            {timeframe.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>

                <TabsContent value="risk" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label>Max Position Size: {formData.strategy.riskManagement.maxPositionSize}%</Label>
                      <p className="text-sm text-muted-foreground mb-2">
                        Maximum percentage of capital to use in a single trade
                      </p>
                      <Slider
                        value={[formData.strategy.riskManagement.maxPositionSize]}
                        onValueChange={([value]) =>
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              riskManagement: {
                                ...prev.strategy.riskManagement,
                                maxPositionSize: value,
                              },
                            },
                          }))
                        }
                        min={1}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label>Stop Loss: {formData.strategy.riskManagement.stopLoss}%</Label>
                      <p className="text-sm text-muted-foreground mb-2">
                        Automatically exit trades that lose this percentage
                      </p>
                      <Slider
                        value={[formData.strategy.riskManagement.stopLoss]}
                        onValueChange={([value]) =>
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              riskManagement: {
                                ...prev.strategy.riskManagement,
                                stopLoss: value,
                              },
                            },
                          }))
                        }
                        min={1}
                        max={50}
                        step={1}
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Label>Take Profit: {formData.strategy.riskManagement.takeProfit}%</Label>
                      <p className="text-sm text-muted-foreground mb-2">
                        Automatically exit trades that gain this percentage
                      </p>
                      <Slider
                        value={[formData.strategy.riskManagement.takeProfit]}
                        onValueChange={([value]) =>
                          setFormData(prev => ({
                            ...prev,
                            strategy: {
                              ...prev.strategy,
                              riskManagement: {
                                ...prev.strategy.riskManagement,
                                takeProfit: value,
                              },
                            },
                          }))
                        }
                        min={1}
                        max={100}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Form Actions */}
            <div className="flex gap-2 pt-6 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : null}
                Create Agent
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}