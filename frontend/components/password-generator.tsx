'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, RefreshCw } from 'lucide-react';
import { generatePassword, calculatePasswordStrength, PasswordOptions } from '@/lib/password-generator';
import { toast } from 'sonner';

export function PasswordGenerator({ onUsePassword }: { onUsePassword?: (password: string) => void }) {
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeSimilar: true
  });

  const [password, setPassword] = useState('');

  const handleGenerate = () => {
    try {
      const newPassword = generatePassword(options);
      setPassword(newPassword);
    } catch (error) {
      toast.error('Please select at least one character type');
    }
  };

  const handleCopy = async () => {
    if (!password) return;

    try {
      await navigator.clipboard.writeText(password);
      toast.success('Password copied to clipboard');

      setTimeout(() => {
        navigator.clipboard.writeText('');
      }, 15000);
    } catch (error) {
      toast.error('Failed to copy password');
    }
  };

  const strength = password ? calculatePasswordStrength(password) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password Generator</CardTitle>
        <CardDescription>Generate a strong, secure password</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              type="text"
              value={password}
              readOnly
              placeholder="Click generate to create a password"
              className="font-mono text-lg"
            />
            <Button variant="outline" size="icon" onClick={handleCopy} disabled={!password}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>

          {strength && (
            <div className="space-y-1">
              <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${(strength.score / 7) * 100}%`,
                    backgroundColor: strength.color
                  }}
                />
              </div>
              <p className="text-sm" style={{ color: strength.color }}>
                {strength.label}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Length: {options.length}</Label>
            </div>
            <Slider
              value={[options.length]}
              onValueChange={([value]) => setOptions({ ...options, length: value })}
              min={8}
              max={64}
              step={1}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="uppercase">Uppercase (A-Z)</Label>
              <Switch
                id="uppercase"
                checked={options.includeUppercase}
                onCheckedChange={(checked) => setOptions({ ...options, includeUppercase: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="lowercase">Lowercase (a-z)</Label>
              <Switch
                id="lowercase"
                checked={options.includeLowercase}
                onCheckedChange={(checked) => setOptions({ ...options, includeLowercase: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="numbers">Numbers (0-9)</Label>
              <Switch
                id="numbers"
                checked={options.includeNumbers}
                onCheckedChange={(checked) => setOptions({ ...options, includeNumbers: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="symbols">Symbols (!@#$...)</Label>
              <Switch
                id="symbols"
                checked={options.includeSymbols}
                onCheckedChange={(checked) => setOptions({ ...options, includeSymbols: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="exclude-similar">Exclude Similar (il1Lo0O)</Label>
              <Switch
                id="exclude-similar"
                checked={options.excludeSimilar}
                onCheckedChange={(checked) => setOptions({ ...options, excludeSimilar: checked })}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleGenerate} className="flex-1">
            <RefreshCw className="h-4 w-4 mr-2" />
            Generate Password
          </Button>
          {onUsePassword && password && (
            <Button variant="outline" onClick={() => onUsePassword(password)}>
              Use This Password
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
