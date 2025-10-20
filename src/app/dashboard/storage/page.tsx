'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Database, HardDrive } from 'lucide-react';

export default function StoragePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Storage</h1>
          <p className="text-sm text-gray-600 mt-1">Manage artifacts, schemas, and agent data</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-12 h-12 mx-auto bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center mb-4">
                <HardDrive className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">S3 Bucket</h3>
              <p className="text-sm text-gray-600">
                Artifacts, schemas, and configurations
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-12 h-12 mx-auto bg-gradient-to-br from-orange-100 to-yellow-100 rounded-lg flex items-center justify-center mb-4">
                <Database className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">DynamoDB</h3>
              <p className="text-sm text-gray-600">
                Agent metadata and configuration
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

