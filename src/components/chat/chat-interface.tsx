'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Send, User, Bot, Shield, Brain, Eraser } from 'lucide-react';
import { ThinkingIndicator } from './thinking-indicator';
import { TraceTimeline, TraceStep } from './trace-timeline';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  traces?: TraceStep[];
}

interface ChatInterfaceProps {
  agentId: string;
  agentAliasId: string;
  sessionId: string;
  onSessionIdChange?: (sessionId: string) => void;
  guardrailsEnabled?: boolean;
  onGuardrailsToggle?: (enabled: boolean) => void;
  memoryConfig?: { shortTerm: boolean; longTerm: boolean };
  onMemoryToggle?: (config: { shortTerm: boolean; longTerm: boolean }) => void;
  onClearMemory?: () => void;
}

export function ChatInterface({
  agentId,
  agentAliasId,
  sessionId,
  onSessionIdChange,
  guardrailsEnabled,
  onGuardrailsToggle,
  memoryConfig,
  onMemoryToggle,
  onClearMemory,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTraces, setCurrentTraces] = useState<TraceStep[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [localGuardrails, setLocalGuardrails] = useState(guardrailsEnabled ?? false);
  const [memoryState, setMemoryState] = useState<{ shortTerm: boolean; longTerm: boolean }>(
    memoryConfig ?? { shortTerm: false, longTerm: false }
  );

  useEffect(() => {
    setLocalGuardrails(guardrailsEnabled ?? false);
  }, [guardrailsEnabled]);

  useEffect(() => {
    if (memoryConfig) {
      setMemoryState(memoryConfig);
    }
  }, [memoryConfig]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setCurrentTraces([]);

    try {
      const response = await fetch(`/api/agents/${agentId}/invoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentAliasId,
          sessionId,
          inputText: userMessage.content,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to invoke agent');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = '';
      const traces: TraceStep[] = [];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const content = line.slice(6);
              if (content === '[DONE]') continue; // Skip stream end signal
              
              try {
                const data = JSON.parse(content);

                if (data.type === 'chunk') {
                  assistantMessage += data.text || '';
                } else if (data.type === 'trace') {
                  traces.push(data.step);
                  setCurrentTraces([...traces]);
                } else if (data.type === 'sessionId') {
                  onSessionIdChange?.(data.sessionId);
                }
              } catch (err) {
                console.error('Error parsing SSE data:', err);
              }
            }
          }
        }
      }

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: assistantMessage || 'No response received.',
        timestamp: Date.now(),
        traces: traces.length > 0 ? traces : undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setCurrentTraces([]);
    } catch (error) {
      console.error('Error:', error);
      const errorMsg: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, there was an error processing your request.',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500">Guardrails</p>
              <p className="text-sm font-medium text-gray-800">Content Safety</p>
            </div>
          </div>
          <Switch
            checked={localGuardrails}
            onCheckedChange={(value) => {
              setLocalGuardrails(value);
              onGuardrailsToggle?.(value);
            }}
          />
          <div className="flex items-center gap-2 border-l border-gray-200 pl-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs uppercase text-gray-500">Memory</p>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <Switch
                    checked={memoryState.shortTerm}
                    onCheckedChange={(value) => {
                      const next = { ...memoryState, shortTerm: value };
                      setMemoryState(next);
                      onMemoryToggle?.(next);
                    }}
                  />
                  Short-term
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <Switch
                    checked={memoryState.longTerm}
                    onCheckedChange={(value) => {
                      const next = { ...memoryState, longTerm: value };
                      setMemoryState(next);
                      onMemoryToggle?.(next);
                    }}
                  />
                  Long-term
                </label>
              </div>
            </div>
          </div>
          <div className="ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onClearMemory?.()}
              className="flex items-center gap-2"
            >
              <Eraser className="w-4 h-4" />
              Clear Session Memory
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="space-y-2">
                <div
                  className={`flex gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-orange-600" />
                    </div>
                  )}

                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                    <div
                      className={`text-xs mt-1 ${
                        message.role === 'user' ? 'text-orange-200' : 'text-gray-500'
                      }`}
                    >
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  </div>

                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                  )}
                </div>

                {message.traces && message.traces.length > 0 && (
                  <div className="ml-11 mr-[30%]">
                    <TraceTimeline steps={message.traces} />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="space-y-3">
                <ThinkingIndicator />
                {currentTraces.length > 0 && (
                  <div className="ml-11">
                    <TraceTimeline steps={currentTraces} isRunning />
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="min-h-[60px] resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <div className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift+Enter for new line
          </div>
        </div>
      </Card>
    </div>
  );
}
