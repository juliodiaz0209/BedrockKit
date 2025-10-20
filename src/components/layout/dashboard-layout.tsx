'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  MessageSquare,
  Workflow,
  Mic,
  Image as ImageIcon,
  Bot,
  BarChart3,
  Key,
  FileText,
  Database,
  Layers,
  TestTube,
  Zap,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plug,
  Shield,
  Home,
  Store,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const navSections: NavSection[] = [
    {
      title: 'Create',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: Home },
        { label: 'Chat', href: '/dashboard/chat', icon: MessageSquare },
        { label: 'Agent Builder', href: '/dashboard/agents/new', icon: Workflow },
        { label: 'Agents', href: '/dashboard/agents', icon: Bot },
      ],
    },
    {
      title: 'Tools',
      items: [
        { label: 'Connectors', href: '/dashboard/connectors', icon: Plug },
        { label: 'Marketplace', href: '/dashboard/connectors/marketplace', icon: Store },
        { label: 'Guardrails', href: '/dashboard/guardrails', icon: Shield },
      ],
    },
    {
      title: 'Optimize',
      items: [
        { label: 'Evaluations', href: '/dashboard/evals', icon: TestTube },
        { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'Manage',
      items: [
        { label: 'API Keys', href: '/dashboard/api-keys', icon: Key },
        { label: 'Logs', href: '/dashboard/logs', icon: FileText },
        { label: 'Storage', href: '/dashboard/storage', icon: Database },
        { label: 'Settings', href: '/dashboard/settings', icon: Settings },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    // For /dashboard/agents, only match exactly, not /dashboard/agents/new
    if (href === '/dashboard/agents') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      {/* Sidebar - Premium Style */}
      <aside
        className={cn(
          'bg-white/80 backdrop-blur-xl border-r border-gray-200/60 transition-all duration-300 flex flex-col shadow-sm',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Logo - Premium Style */}
        <div className="h-16 border-b border-gray-200/60 flex items-center justify-between px-4 bg-gradient-to-r from-white to-gray-50/30">
          {!collapsed && (
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 via-orange-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:shadow-xl group-hover:shadow-orange-500/30 transition-all group-hover:scale-105">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-orange-600 via-orange-700 to-pink-600 bg-clip-text text-transparent tracking-tight">
                BedrockKit
              </span>
            </Link>
          )}
          {collapsed && (
            <Link href="/dashboard" className="group">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 via-orange-600 to-pink-500 rounded-xl flex items-center justify-center mx-auto shadow-lg shadow-orange-500/20 group-hover:shadow-xl group-hover:shadow-orange-500/30 transition-all group-hover:scale-105">
                <Zap className="w-5 h-5 text-white" />
              </div>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navSections.map((section) => (
            <div key={section.title} className="mb-6">
              {!collapsed && (
                <h3 className="px-4 mb-3 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  {section.title}
                </h3>
              )}
              <div className="space-y-1 px-2">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative',
                        active
                          ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg shadow-orange-500/20'
                          : 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      {/* Active Indicator */}
                      {active && !collapsed && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
                      )}
                      
                      <Icon
                        className={cn(
                          'w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110',
                          active ? 'text-white' : 'text-gray-500 group-hover:text-orange-600'
                        )}
                      />
                      {!collapsed && (
                        <span className="text-sm font-medium">{item.label}</span>
                      )}
                      
                      {/* Premium Tooltip for collapsed state */}
                      {collapsed && (
                        <div className="absolute left-full ml-3 px-3 py-2 bg-gray-900/95 backdrop-blur-sm text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl transition-opacity">
                          {item.label}
                          <div className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-900/95" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse Toggle - Premium Button */}
        <div className="border-t border-gray-200/60 p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-50 text-gray-600 hover:text-gray-900 transition-all group shadow-sm hover:shadow-md"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                <span className="text-sm font-medium">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

