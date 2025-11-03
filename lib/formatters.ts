/**
 * Utility functions for formatting data in the AI Trading Benchmark Platform
 */

/**
 * Format currency values
 */
export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage values
 */
export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format cryptocurrency amounts with appropriate precision
 */
export function formatCrypto(amount: number, symbol = 'BTC'): string {
  // Different precision for different cryptocurrencies
  const precision: Record<string, number> = {
    BTC: 8,
    ETH: 6,
    USDT: 2,
    USDC: 2,
    default: 4,
  };

  const decimals = precision[symbol] || precision.default;
  return `${amount.toFixed(decimals)} ${symbol}`;
}

/**
 * Format trading pair symbols
 */
export function formatTradingPair(symbol: string): string {
  // Replace common separators with a more readable format
  return symbol.replace('/', ' / ').replace('_', ' / ');
}

/**
 * Format dates and times
 */
export function formatDateTime(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...options,
  }).format(dateObj);
}

/**
 * Format relative time (e.g., "2 minutes ago")
 */
export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - dateObj.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return 'just now';
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else {
    return formatDateTime(dateObj, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}

/**
 * Format large numbers with abbreviations
 */
export function formatLargeNumber(num: number): string {
  if (num >= 1e9) {
    return `${(num / 1e9).toFixed(1)}B`;
  } else if (num >= 1e6) {
    return `${(num / 1e6).toFixed(1)}M`;
  } else if (num >= 1e3) {
    return `${(num / 1e3).toFixed(1)}K`;
  } else {
    return num.toFixed(0);
  }
}

/**
 * Format trade side with appropriate styling
 */
export function formatTradeSide(side: 'buy' | 'sell'): { text: string; color: string } {
  return {
    text: side.charAt(0).toUpperCase() + side.slice(1),
    color: side === 'buy' ? 'text-green-600' : 'text-red-600',
  };
}

/**
 * Format trade status
 */
export function formatTradeStatus(status: string): { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' } {
  const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    pending: { text: 'Pending', variant: 'outline' },
    executed: { text: 'Executed', variant: 'default' },
    failed: { text: 'Failed', variant: 'destructive' },
    cancelled: { text: 'Cancelled', variant: 'secondary' },
  };

  return statusMap[status] || { text: status, variant: 'outline' };
}

/**
 * Format agent status
 */
export function formatAgentStatus(status: string): { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' } {
  const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    draft: { text: 'Draft', variant: 'outline' },
    deployed: { text: 'Deployed', variant: 'secondary' },
    running: { text: 'Running', variant: 'default' },
    paused: { text: 'Paused', variant: 'outline' },
    stopped: { text: 'Stopped', variant: 'destructive' },
    error: { text: 'Error', variant: 'destructive' },
  };

  return statusMap[status] || { text: status, variant: 'outline' };
}

/**
 * Calculate and format price change
 */
export function formatPriceChange(current: number, previous: number): {
  change: number;
  changePercent: number;
  formatted: string;
  color: string;
} {
  const change = current - previous;
  const changePercent = (change / previous) * 100;
  const isPositive = change >= 0;

  return {
    change,
    changePercent,
    formatted: `${isPositive ? '+' : ''}${formatCurrency(change)} (${formatPercent(changePercent)})`,
    color: isPositive ? 'text-green-600' : 'text-red-600',
  };
}

/**
 * Format duration in milliseconds to human readable format
 */
export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else if (minutes > 0) {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else {
    return `${seconds} second${seconds > 1 ? 's' : ''}`;
  }
}

/**
 * Format file sizes
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}