import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-6">
          <h1 className="text-2xl font-bold text-text-primary mb-1">Chat</h1>
          <p className="text-sm text-text-secondary">Talk with your AI agents</p>
        </div>
      </div>

      <main className="px-6 py-6">
        <Card className="card-elevated hover-lift-glow">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
              <MessageSquare className="w-8 h-8 text-primary-500" />
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">Start a Conversation</h3>
            <p className="text-sm text-text-secondary mb-6">
              Select an agent to start chatting
            </p>
            <Link href="/dashboard/agents" className="focus-visible-ring keyboard-nav">
              <Button className="btn-primary hover-lift-glow">
                <Sparkles className="w-4 h-4 mr-2" />
                Choose an Agent
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

