'use client';

import { useState, useEffect, memo } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Workflow,
  MessageSquare,
  Plug,
  TestTube,
  Bot,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Clock,
  Plus,
  Activity,
} from 'lucide-react';

interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  tag?: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    agents: 0,
    connectors: 0,
    conversations: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    // Fetch stats in parallel but don't block render
    const fetchStats = async () => {
      try {
        const [agentsData, connectorsData] = await Promise.all([
          fetch('/api/agents', { cache: 'force-cache', next: { revalidate: 60 } })
            .then(r => r.json())
            .catch(() => ({ agents: [] })),
          fetch('/api/connectors', { cache: 'force-cache', next: { revalidate: 60 } })
            .then(r => r.json())
            .catch(() => ({ connectors: [] })),
        ]);
        
        if (mounted) {
          setStats({
            agents: agentsData.agents?.length || 0,
            connectors: connectorsData.connectors?.length || 0,
            conversations: 0,
          });
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
        if (mounted) setIsLoading(false);
      }
    };
    
    fetchStats();
    
    return () => {
      mounted = false;
    };
  }, []);

  const agentTemplates: AgentTemplate[] = [
    {
      id: 'data-enrichment',
      name: 'Data enrichment',
      description: 'Pull together data to answer user questions',
      icon: Workflow,
      href: '/dashboard/agents/new?template=data-enrichment',
    },
    {
      id: 'planning-helper',
      name: 'Planning helper',
      description: 'Simple multi-turn workflow for creating work plans',
      icon: MessageSquare,
      href: '/dashboard/agents/new?template=planning',
    },
    {
      id: 'customer-service',
      name: 'Customer service',
      description: 'Resolve customer queries with custom policies',
      icon: Bot,
      href: '/dashboard/agents/new?template=customer-service',
      tag: 'Popular',
    },
    {
      id: 'task-automation',
      name: 'Task automation',
      description: 'Automate workflows with Notion, Slack, and more',
      icon: Plug,
      href: '/dashboard/agents/new?template=automation',
      tag: 'New',
    },
    {
      id: 'qa-assistant',
      name: 'Q&A Assistant',
      description: 'Query databases using natural language',
      icon: TestTube,
      href: '/dashboard/agents/new?template=qa',
    },
    {
      id: 'knowledge-base',
      name: 'Knowledge assistant',
      description: 'Triage and answer questions from documentation',
      icon: Sparkles,
      href: '/dashboard/agents/new?template=knowledge',
    },
  ];

  const quickActions = [
    {
      title: 'Create Agent',
      description: 'Build a new AI agent with custom tools',
      icon: Bot,
      href: '/dashboard/agents/new',
      color: 'from-orange-500 to-pink-500',
    },
    {
      title: 'Browse Connectors',
      description: 'Explore pre-built integrations',
      icon: Plug,
      href: '/dashboard/connectors/marketplace',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Run Evaluation',
      description: 'Test agent performance',
      icon: TestTube,
      href: '/dashboard/evals',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      {/* Hero Header with Gradient */}
      <div className="relative bg-white border-b border-gray-100 overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-pink-500/5 to-purple-500/5" />
        
        <div className="relative max-w-7xl mx-auto px-6 py-12">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
              Welcome back
            </h1>
            <p className="text-lg text-gray-600">
              Build production-ready AI agents with AWS Bedrock
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* Stats - Vercel Style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Agents Card */}
          <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-orange-200">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">Total Agents</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500/10 to-pink-500/10">
                  <Bot className="w-4 h-4 text-orange-600" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-4xl font-bold tracking-tight ${isLoading ? 'animate-pulse text-gray-300' : 'text-gray-900'}`}>
                  {stats.agents}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-green-600">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span className="font-medium">Active and ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Connectors Card */}
          <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-blue-200">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">Connectors</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10">
                  <Plug className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-4xl font-bold tracking-tight ${isLoading ? 'animate-pulse text-gray-300' : 'text-gray-900'}`}>
                  {stats.connectors}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="font-medium">Integrations available</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conversations Card */}
          <div className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-purple-200">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                  <MessageSquare className="w-4 h-4 text-purple-600" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-4xl font-bold tracking-tight ${isLoading ? 'animate-pulse text-gray-300' : 'text-gray-900'}`}>
                  {stats.conversations}
                </p>
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="font-medium">Conversations</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - Premium Cards */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">Quick Actions</h2>
              <p className="text-sm text-gray-600 mt-1">Get started with common tasks</p>
            </div>
        </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href}>
                  <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 transition-all hover:shadow-xl hover:shadow-gray-100/50 hover:border-gray-300 cursor-pointer">
                    {/* Gradient Background on Hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                    
                    <div className="relative space-y-4">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg shadow-gray-200/50 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1.5 group-hover:text-gray-700 transition-colors text-lg">
                          {action.title}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{action.description}</p>
                      </div>
                      <div className="flex items-center text-sm font-medium text-gray-400 group-hover:text-gray-600 transition-colors">
                        <span>Get started</span>
                        <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Agent Templates - Bento Grid Style */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-gray-900">Create a workflow</h2>
              <p className="text-sm text-gray-600 mt-1">
                Build a chat agent workflow with custom logic and tools
              </p>
            </div>
              <Link href="/dashboard/agents/new">
              <Button className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                Create Custom
                </Button>
              </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {agentTemplates.map((template) => {
              const Icon = template.icon;
              return (
                <Link key={template.id} href={template.href}>
                  <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 h-full transition-all hover:shadow-lg hover:shadow-gray-100/50 hover:border-gray-300 cursor-pointer">
                    {/* Subtle Gradient Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-50/50 to-transparent" />
                    
                    <div className="relative space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-400/10 to-orange-400/10 border border-amber-200/50">
                          <Icon className="w-5 h-5 text-amber-700" />
                        </div>
                        {template.tag && (
                          <span className="px-2.5 py-1 text-xs font-semibold bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-full shadow-sm">
                            {template.tag}
                          </span>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-gray-700 transition-colors text-base">
                          {template.name}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                          {template.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 pt-2">
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
                          Template
                        </span>
                        <div className="flex items-center text-sm text-gray-400 group-hover:text-orange-600 transition-colors ml-auto">
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </div>
              </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity - Vercel Style */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 bg-gradient-to-r from-gray-50/50 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gray-100">
                  <Clock className="w-4 h-4 text-gray-600" />
                </div>
                <h3 className="font-semibold text-gray-900">Recent Activity</h3>
              </div>
              <span className="text-xs text-gray-500 font-medium">Last 7 days</span>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                <Activity className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">No recent activity</h4>
              <p className="text-sm text-gray-600">
                Start by creating your first agent or connector
              </p>
            </div>
          </div>
        </div>
        </div>
    </div>
  );
}
