import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-black">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Chat</h1>
          <p className="text-text-secondary">Talk with your AI agents</p>
        </div>
      </div>

      <main className="px-6 py-8">
        <Card className="card-elevated hover-lift-glow">
          <CardContent className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
              <MessageSquare className="w-10 h-10 text-primary-500" />
            </div>
            <h3 className="text-2xl font-semibold text-text-primary mb-3">Start a Conversation</h3>
            <p className="text-text-secondary mb-8 text-lg">
              Select an agent to start chatting
            </p>
            <Link href="/dashboard/agents" className="focus-visible-ring keyboard-nav">
              <Button className="btn-primary hover-lift-glow">
                <Sparkles className="w-5 h-5 mr-3" />
                Choose an Agent
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

