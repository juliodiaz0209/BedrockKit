'use client';

import { Loader2 } from 'lucide-react';

interface ThinkingIndicatorProps {
  message?: string;
}

export function ThinkingIndicator({ message = 'Agent is thinking...' }: ThinkingIndicatorProps) {
  return (
    <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg animate-pulse">
      <Loader2 className="w-5 h-5 text-orange-600 animate-spin" />
      <div className="flex-1">
        <div className="text-sm font-medium text-orange-900">{message}</div>
        <div className="text-xs text-orange-600 mt-1">Processing tools and reasoning...</div>
      </div>
      <div className="flex gap-1">
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}
