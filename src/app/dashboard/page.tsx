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
    <div className="min-h-screen bg-white">
      {/* Page Header - Dark professional theme */}
      <div className="bg-surface-card/50 border-b border-border-primary backdrop-blur-sm">
        <div className="px-6 py-6">
          <h1 className="text-2xl font-bold text-text-primary mb-1">Welcome back</h1>
          <p className="text-sm text-text-secondary">Build production-ready AI agents with AWS Bedrock</p>
        </div>
      </div>

      <div className="space-y-6 px-6 py-6">
        {/* Stats - Dark professional with neon energy ring aesthetic */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Agents Card */}
          <div className="group relative overflow-hidden card-elevated hover-lift-glow min-h-[140px]">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-text-secondary">Total Agents</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary-500/10 to-accent-500/10 neon-ring">
                  <Bot className="w-4 h-4 text-primary-500" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-3xl font-bold tracking-tight ${isLoading ? 'loading-skeleton h-8' : 'text-text-primary'}`}>
                  {!isLoading && stats.agents}
                </p>
                <div className="flex items-center gap-2 text-xs text-status-success">
                  <TrendingUp className="w-3 h-3" />
                  <span className="font-medium">Active and ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Connectors Card */}
          <div className="group relative overflow-hidden card-elevated hover-lift-glow min-h-[140px]">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-text-secondary">Connectors</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-accent-500/10 to-primary-500/10 neon-ring">
                  <Plug className="w-4 h-4 text-accent-500" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-3xl font-bold tracking-tight ${isLoading ? 'loading-skeleton h-8' : 'text-text-primary'}`}>
                  {!isLoading && stats.connectors}
                </p>
                <div className="flex items-center gap-2 text-xs text-text-tertiary">
                  <Sparkles className="w-3 h-3" />
                  <span className="font-medium">Integrations available</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conversations Card */}
          <div className="group relative overflow-hidden card-elevated hover-lift-glow min-h-[140px]">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-text-secondary">This Month</p>
                <div className="p-2 rounded-lg bg-gradient-to-br from-accent-500/10 to-primary-500/10 neon-ring">
                  <MessageSquare className="w-4 h-4 text-accent-500" />
                </div>
              </div>
              <div className="space-y-2">
                <p className={`text-3xl font-bold tracking-tight ${isLoading ? 'loading-skeleton h-8' : 'text-text-primary'}`}>
                  {!isLoading && stats.conversations}
                </p>
                <div className="flex items-center gap-2 text-xs text-text-tertiary">
                  <Clock className="w-3 h-3" />
                  <span className="font-medium">Conversations</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - Dark professional with neon energy ring aesthetic */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-text-primary">Quick Actions</h2>
              <p className="text-sm text-text-secondary mt-1">Get started with common tasks</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.title} href={action.href} className="focus-visible-ring keyboard-nav">
                  <div className="group relative overflow-hidden card-elevated hover-lift-glow min-h-[160px] cursor-pointer">
                    {/* Neon Energy Ring Background on Hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                    
                    <div className="relative p-4 space-y-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 neon-ring`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-text-primary mb-2 group-hover:text-text-secondary transition-colors text-lg">
                          {action.title}
                        </h3>
                        <p className="text-text-secondary leading-relaxed">{action.description}</p>
                      </div>
                      <div className="flex items-center text-sm font-medium text-text-tertiary group-hover:text-primary-500 transition-colors">
                        <span>Get started</span>
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Agent Templates - Dark professional with neon energy ring aesthetic */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-text-primary">Create a workflow</h2>
              <p className="text-sm text-text-secondary mt-1">
                Build a chat agent workflow with custom logic and tools
              </p>
            </div>
            <Link href="/dashboard/agents/new" className="focus-visible-ring keyboard-nav">
              <Button className="btn-primary hover-lift-glow">
                <Plus className="w-4 h-4 mr-2" />
                Create Custom
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agentTemplates.map((template) => {
              const Icon = template.icon;
              return (
                <Link key={template.id} href={template.href} className="focus-visible-ring keyboard-nav">
                  <div className="group relative overflow-hidden card-elevated hover-lift-glow min-h-[160px] cursor-pointer">
                    {/* Neon Energy Ring Background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-accent-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    <div className="relative p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 border border-primary-500/20 neon-ring">
                          <Icon className="w-6 h-6 text-primary-500" />
                        </div>
                        {template.tag && (
                          <span className="px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full shadow-lg neon-glow">
                            {template.tag}
                          </span>
                        )}
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-text-primary mb-3 group-hover:text-text-secondary transition-colors text-lg">
                          {template.name}
                        </h3>
                        <p className="text-text-secondary leading-relaxed line-clamp-2">
                          {template.description}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-xs font-medium text-text-tertiary bg-surface-elevated px-3 py-1.5 rounded-md border border-border-primary">
                          Template
                        </span>
                        <div className="flex items-center text-sm text-text-tertiary group-hover:text-primary-500 transition-colors ml-auto">
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Activity - Dark professional with neon energy ring aesthetic */}
        <div className="card-elevated overflow-hidden">
          <div className="border-b border-border-primary px-4 py-4 bg-surface-elevated/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-surface-elevated neon-ring">
                  <Clock className="w-4 h-4 text-primary-500" />
                </div>
                <h3 className="font-semibold text-text-primary">Recent Activity</h3>
              </div>
              <span className="text-xs text-text-tertiary font-medium">Last 7 days</span>
            </div>
          </div>
          <div className="p-6">
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-surface-elevated to-surface-card flex items-center justify-center neon-ring">
                <Activity className="w-8 h-8 text-text-tertiary" />
              </div>
              <h4 className="font-semibold text-text-primary mb-2">No recent activity</h4>
              <p className="text-sm text-text-secondary">
                Start by creating your first agent or connector
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
