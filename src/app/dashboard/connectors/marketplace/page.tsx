'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Star, Download, ArrowLeft } from 'lucide-react';
import { CONNECTOR_TEMPLATES, ConnectorTemplate } from '@/lib/connectors/templates';
import Link from 'next/link';

export default function ConnectorMarketplacePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [installing, setInstalling] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Categories', count: CONNECTOR_TEMPLATES.length },
    { id: 'productivity', label: 'Productivity', count: CONNECTOR_TEMPLATES.filter(t => t.category === 'productivity').length },
    { id: 'communication', label: 'Communication', count: CONNECTOR_TEMPLATES.filter(t => t.category === 'communication').length },
    { id: 'data', label: 'Data & Storage', count: CONNECTOR_TEMPLATES.filter(t => t.category === 'data').length },
    { id: 'search', label: 'Search & Docs', count: CONNECTOR_TEMPLATES.filter(t => t.category === 'search').length },
    { id: 'payments', label: 'Payments', count: CONNECTOR_TEMPLATES.filter(t => t.category === 'payments').length },
  ];

  const filteredTemplates = CONNECTOR_TEMPLATES.filter(template => {
    const matchesSearch = searchQuery === '' ||
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleInstall = async (template: ConnectorTemplate) => {
    setInstalling(template.id);
    
    // Navigate to connector creation page with template pre-filled
    const queryParams = new URLSearchParams({
      template: template.id,
      name: template.name,
      description: template.description,
      type: template.type,
    });

    router.push(`/dashboard/connectors/new?${queryParams.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard/connectors">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Connector Marketplace</h1>
            <p className="text-sm text-gray-600 mt-1">
              Pre-built integrations ready to use with your AI agents
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">

        <Tabs defaultValue="marketplace" className="space-y-6">
          <TabsList>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            <TabsTrigger value="installed">My Connectors</TabsTrigger>
          </TabsList>

          <TabsContent value="marketplace" className="space-y-6">
            {/* Search and Filters */}
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search connectors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={selectedCategory === category.id ? 'bg-orange-600 hover:bg-orange-700' : ''}
                >
                  {category.label} ({category.count})
                </Button>
              ))}
            </div>

            {/* Connector Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-lg transition-all hover:border-orange-500">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="text-4xl">{template.icon}</div>
                      <Badge variant="outline" className="capitalize">
                        {template.type}
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">{template.name}</CardTitle>
                    <p className="text-sm text-gray-600">{template.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span>{template.stars.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Download className="w-4 h-4" />
                        <span>{template.installs.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {template.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Author */}
                    <div className="text-xs text-gray-500">
                      by {template.author}
                    </div>

                    {/* Install Button */}
                    <Button
                      className="w-full bg-orange-600 hover:bg-orange-700"
                      onClick={() => handleInstall(template)}
                      disabled={installing === template.id}
                    >
                      {installing === template.id ? 'Installing...' : 'Install'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTemplates.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">No connectors found matching your criteria</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="installed">
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                Your installed connectors will appear here
              </p>
              <Link href="/dashboard/connectors">
                <Button variant="outline">View My Connectors</Button>
              </Link>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

