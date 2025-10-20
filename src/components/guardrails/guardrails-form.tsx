'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Shield, AlertTriangle } from 'lucide-react';

interface GuardrailsFormProps {
  onSubmit: (config: any) => Promise<void>;
  onCancel?: () => void;
  initialData?: any;
}

export function GuardrailsForm({ onSubmit, onCancel, initialData }: GuardrailsFormProps) {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    piiBlocking: initialData?.piiBlocking || true,
    toxicityThreshold: initialData?.toxicityThreshold || 0.5,
    violenceBlocking: initialData?.violenceBlocking || true,
    customPolicies: initialData?.customPolicies || [] as string[],
    newPolicy: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        name: config.name,
        description: config.description,
        piiBlocking: config.piiBlocking,
        toxicityThreshold: config.toxicityThreshold,
        violenceBlocking: config.violenceBlocking,
        customPolicies: config.customPolicies,
      });
    } catch (error) {
      console.error('Error saving guardrails:', error);
      alert('Failed to save guardrails configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPolicy = () => {
    if (!config.newPolicy.trim()) return;
    setConfig({
      ...config,
      customPolicies: [...config.customPolicies, config.newPolicy.trim()],
      newPolicy: '',
    });
  };

  const handleRemovePolicy = (index: number) => {
    setConfig({
      ...config,
      customPolicies: config.customPolicies.filter((_: string, i: number) => i !== index),
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <CardTitle>Guardrails Configuration</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="name">Guardrail Name *</Label>
            <Input
              id="name"
              value={config.name}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              placeholder="Production Guardrails"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              placeholder="Describe the purpose of these guardrails..."
              rows={3}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              Content Filters
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.piiBlocking}
                  onChange={(e) => setConfig({ ...config, piiBlocking: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">PII Detection & Blocking</div>
                  <div className="text-sm text-gray-600">
                    Block personally identifiable information (SSN, credit cards, etc.)
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.violenceBlocking}
                  onChange={(e) => setConfig({ ...config, violenceBlocking: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Violence & Hate Speech</div>
                  <div className="text-sm text-gray-600">
                    Block violent, graphic, or hateful content
                  </div>
                </div>
              </label>

              <div className="p-3 border rounded-lg">
                <Label htmlFor="toxicity">Toxicity Threshold: {config.toxicityThreshold}</Label>
                <input
                  id="toxicity"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={config.toxicityThreshold}
                  onChange={(e) => setConfig({ ...config, toxicityThreshold: parseFloat(e.target.value) })}
                  className="w-full mt-2"
                />
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>Permissive (0.0)</span>
                  <span>Strict (1.0)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Custom Policies</h3>

            <div className="flex gap-2">
              <Input
                value={config.newPolicy}
                onChange={(e) => setConfig({ ...config, newPolicy: e.target.value })}
                placeholder="e.g., No medical advice"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPolicy();
                  }
                }}
              />
              <Button type="button" onClick={handleAddPolicy} variant="outline">
                Add
              </Button>
            </div>

            {config.customPolicies.length > 0 && (
              <div className="space-y-2">
                {config.customPolicies.map((policy: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded border"
                  >
                    <span className="text-sm text-gray-900">{policy}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemovePolicy(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <strong className="text-blue-900">Note:</strong> Guardrails are applied at the agent
                alias level. You can attach these guardrails to your agent after creation.
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Saving...' : 'Save Guardrails'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
