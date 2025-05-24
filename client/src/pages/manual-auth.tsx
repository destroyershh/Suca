import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Shield, Sparkles } from 'lucide-react';

export default function ManualAuth() {
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [, setLocation] = useLocation();

  const handleAuth = async () => {
    if (!userId.trim()) {
      setError('Inserisci il tuo User ID Discord');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/verify-user/${userId}`);
      const result = await response.json();

      if (result.success) {
        // Salva i dati utente
        localStorage.setItem('kyotaro_user', JSON.stringify(result.data));
        
        // Reindirizza alla dashboard appropriata
        if (result.data.isOwner || result.data.isAdmin || result.data.isMod) {
          setLocation('/staff-dashboard');
        } else {
          setLocation('/user-dashboard');
        }
      } else {
        setError(result.error || 'Errore nella verifica');
      }
    } catch (err) {
      setError('Errore di connessione al server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Heart className="h-12 w-12 text-pink-500" />
              <Sparkles className="h-4 w-4 text-yellow-400 absolute -top-1 -right-1" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
            Kyotaro Dashboard
          </CardTitle>
          <CardDescription>
            Accesso alternativo con User ID Discord
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">User ID Discord</label>
            <Input
              type="text"
              placeholder="Esempio: 1234567890123456789"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full"
            />
            <p className="text-xs text-gray-500">
              Trova il tuo ID: Impostazioni Discord → Avanzate → Modalità sviluppatore → Clic destro sul tuo nome → Copia ID
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button 
            onClick={handleAuth}
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Verifica in corso...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Accedi alla Dashboard
              </div>
            )}
          </Button>

          <div className="text-center">
            <Button 
              variant="link" 
              onClick={() => setLocation('/auth')}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              ← Torna all'autenticazione WebSocket
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}