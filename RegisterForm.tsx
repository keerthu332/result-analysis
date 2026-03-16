import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Search, Loader2 } from 'lucide-react';

interface RegisterFormProps {
  onSubmit: (registerNumber: string) => void;
  isLoading: boolean;
}

export function RegisterForm({ onSubmit, isLoading }: RegisterFormProps) {
  const [registerNumber, setRegisterNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const cleaned = registerNumber.trim().toUpperCase();
    
    if (!cleaned) {
      setError('Please enter your register number');
      return;
    }
    
    if (!/^[A-Z0-9]{5,20}$/.test(cleaned)) {
      setError('Invalid register number format');
      return;
    }
    
    onSubmit(cleaned);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Check Your Results</CardTitle>
        <CardDescription>
          Enter your university register number to view your exam results and analytics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="registerNumber">Register Number</Label>
            <Input
              id="registerNumber"
              type="text"
              placeholder="e.g., 21BCA001"
              value={registerNumber}
              onChange={(e) => setRegisterNumber(e.target.value.toUpperCase())}
              disabled={isLoading}
              className="text-center text-lg tracking-wider font-mono"
              autoComplete="off"
            />
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>
          
          <Button 
            type="submit" 
            className="w-full" 
            size="lg"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fetching Results...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Get Results
              </>
            )}
          </Button>
        </form>
        
        <p className="mt-4 text-xs text-muted-foreground text-center">
          Results are fetched directly from Bharathiar University's official website.
          Your data is not stored.
        </p>
      </CardContent>
    </Card>
  );
}
