'use client';

import { Card, CardContent } from '@/components/ui/card';
import { FileText, Activity } from 'lucide-react';

export default function LogsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Logs</h1>
          <p className="text-sm text-gray-600 mt-1">View agent execution logs and debugging information</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <Card>
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">CloudWatch Logs</h3>
            <p className="text-gray-600 mb-4">
              Agent logs are available in AWS CloudWatch
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Activity className="w-4 h-4" />
              <span>Real-time monitoring enabled</span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

