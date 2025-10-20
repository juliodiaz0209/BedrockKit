'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Settings as SettingsIcon, User, Bell, Shield, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const settingsSections = [
    {
      title: 'Profile',
      description: 'Manage your account settings',
      icon: User,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Notifications',
      description: 'Configure alerts and notifications',
      icon: Bell,
      color: 'from-orange-500 to-pink-500',
    },
    {
      title: 'Security',
      description: 'Authentication and access control',
      icon: Shield,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Appearance',
      description: 'Customize your dashboard theme',
      icon: Palette,
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600 mt-1">Manage your account and preferences</p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {settingsSections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.title} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${section.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    Configure
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* AWS Configuration */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="w-5 h-5" />
              AWS Configuration
            </CardTitle>
            <CardDescription>
              Your BedrockKit is connected to AWS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Region:</span>
                <span className="font-mono text-gray-900">{process.env.NEXT_PUBLIC_AWS_REGION || 'us-east-1'}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Service:</span>
                <span className="font-mono text-gray-900">AWS Bedrock</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Status:</span>
                <span className="text-green-600 font-medium">✓ Connected</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

