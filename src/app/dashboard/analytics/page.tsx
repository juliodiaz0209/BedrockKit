import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Activity, Clock } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-black">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Analytics</h1>
          <p className="text-text-secondary">Monitor agent performance and usage metrics</p>
        </div>
      </div>

      <main className="px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="card-elevated hover-lift-glow min-h-[100px]">
            <CardHeader className="pb-1 px-4 pt-4">
              <CardTitle className="text-sm font-medium text-text-secondary">Total Requests</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-bold text-text-primary">0</div>
              <p className="text-xs text-text-tertiary flex items-center mt-1">
                <TrendingUp className="w-3 h-3 mr-1" />
                +0% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated hover-lift-glow min-h-[100px]">
            <CardHeader className="pb-1 px-4 pt-4">
              <CardTitle className="text-sm font-medium text-text-secondary">Avg. Response Time</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-bold text-text-primary">0ms</div>
              <p className="text-xs text-text-tertiary flex items-center mt-1">
                <Clock className="w-3 h-3 mr-1" />
                Last 30 days
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated hover-lift-glow min-h-[100px]">
            <CardHeader className="pb-1 px-4 pt-4">
              <CardTitle className="text-sm font-medium text-text-secondary">Success Rate</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-bold text-text-primary">100%</div>
              <p className="text-xs text-text-tertiary flex items-center mt-1">
                <Activity className="w-3 h-3 mr-1" />
                All time
              </p>
            </CardContent>
          </Card>

          <Card className="card-elevated hover-lift-glow min-h-[100px]">
            <CardHeader className="pb-1 px-4 pt-4">
              <CardTitle className="text-sm font-medium text-text-secondary">Active Agents</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="text-2xl font-bold text-text-primary">0</div>
              <p className="text-xs text-text-tertiary flex items-center mt-1">
                <BarChart3 className="w-3 h-3 mr-1" />
                Currently running
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="card-elevated hover-lift-glow">
          <CardContent className="py-16 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
              <BarChart3 className="w-10 h-10 text-primary-500" />
            </div>
            <h3 className="text-2xl font-semibold text-text-primary mb-3">No Data Yet</h3>
            <p className="text-text-secondary text-lg">
              Analytics will appear here once your agents start processing requests
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

