'use client';

import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
          <p className="text-sm text-gray-600 mt-1">Talk with your AI agents</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <MessageSquare className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Start a Conversation</h3>
            <p className="text-gray-600 mb-6">
              Select an agent to start chatting
            </p>
            <Link href="/dashboard/agents">
              <Button className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700">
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

