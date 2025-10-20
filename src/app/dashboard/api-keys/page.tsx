'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Key, Shield } from 'lucide-react';

export default function APIKeysPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">API Keys</h1>
          <p className="text-sm text-gray-600 mt-1">Manage authentication keys for API access</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-orange-100 to-pink-100 rounded-full flex items-center justify-center mb-4">
              <Key className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">API Key Management</h3>
            <p className="text-gray-600 mb-4">
              API keys stored in AWS Secrets Manager
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Shield className="w-4 h-4" />
              <span>Encrypted and secure</span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

