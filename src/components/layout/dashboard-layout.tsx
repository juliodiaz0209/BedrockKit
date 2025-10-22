'use client';

import { ReactNode, useState, useEffect } from 'react';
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
  const [isDark, setIsDark] = useState(true);

  // Apply dark theme to dashboard
  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, []);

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
    <div className="flex h-screen bg-black text-text-primary">
      {/* Sidebar - Exact 288px width with neon energy ring aesthetic */}
      <aside
        className={cn(
          'glass-card border-r border-border-primary transition-all duration-300 flex flex-col shadow-lg',
          'scrollbar-dark',
          collapsed ? 'w-sidebar-collapsed' : 'w-sidebar'
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo - Neon Energy Ring Style */}
        <div className="h-16 border-b border-border-primary flex items-center justify-between px-6 bg-surface-elevated/50">
          {!collapsed && (
            <Link 
              href="/dashboard" 
              className="flex items-center gap-3 group focus-visible-ring keyboard-nav"
              aria-label="BedrockKit Dashboard"
            >
              <div className="w-10 h-10 neon-ring rounded-xl flex items-center justify-center bg-gradient-to-br from-primary-500 via-primary-600 to-accent-500 group-hover:scale-110 transition-all duration-300">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text tracking-tight">
                BedrockKit
              </span>
            </Link>
          )}
          {collapsed && (
            <Link 
              href="/dashboard" 
              className="group focus-visible-ring keyboard-nav"
              aria-label="BedrockKit Dashboard"
            >
              <div className="w-10 h-10 neon-ring rounded-xl flex items-center justify-center mx-auto bg-gradient-to-br from-primary-500 via-primary-600 to-accent-500 group-hover:scale-110 transition-all duration-300">
                <Zap className="w-5 h-5 text-white" />
              </div>
            </Link>
          )}
        </div>

        {/* Navigation - Systematic spacing and hover effects */}
        <nav className="flex-1 overflow-y-auto py-6 scrollbar-dark">
          {navSections.map((section) => (
            <div key={section.title} className="mb-8">
              {!collapsed && (
                <h3 className="px-6 mb-4 text-xs font-semibold text-text-tertiary uppercase tracking-widest">
                  {section.title}
                </h3>
              )}
              <div className="space-y-1 px-3">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      className={cn(
                        'flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-300 group relative',
                        'hover-lift-glow focus-visible-ring keyboard-nav',
                        'min-h-[44px]', // Minimum touch target
                        active
                          ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/20'
                          : 'text-text-secondary hover:bg-surface-elevated/50 hover:text-text-primary'
                      )}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                    >
                      {/* Active Indicator */}
                      {active && !collapsed && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
                      )}
                      
                      <Icon
                        className={cn(
                          'w-5 h-5 flex-shrink-0 transition-all duration-300 group-hover:scale-110',
                          active ? 'text-white' : 'text-text-tertiary group-hover:text-primary-500'
                        )}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <span className="text-sm font-medium text-selection">{item.label}</span>
                      )}
                      
                      {/* Enhanced Tooltip for collapsed state */}
                      {collapsed && (
                        <div className="absolute left-full ml-3 px-3 py-2 bg-surface-elevated/95 backdrop-blur-sm text-text-primary text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl transition-opacity duration-300 border border-border-primary">
                          {item.label}
                          <div className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-surface-elevated/95" />
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse Toggle - Enhanced with accessibility */}
        <div className="border-t border-border-primary p-4">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl hover:bg-surface-elevated/50 text-text-secondary hover:text-text-primary transition-all duration-300 group focus-visible-ring keyboard-nav min-h-[44px]"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform duration-300" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform duration-300" />
                <span className="text-sm font-medium text-selection">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content - 1280px max-width with 24px gutters */}
      <main 
        className="flex-1 overflow-y-auto scrollbar-dark"
        role="main"
        aria-label="Main content"
      >
        <div className="max-w-container mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

