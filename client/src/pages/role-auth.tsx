import { useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, Shield, Crown, UserCheck } from 'lucide-react';

export default function RoleAuth() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState('');
  const [userId, setUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const authenticateUser = async () => {
    if (!username.trim() && !userId.trim()) {
      setError('Inserisci il tuo username Discord o ID utente');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/discord-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username: username.trim(),
          userId: userId.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        // Salva i dati dell'utente nel localStorage
        localStorage.setItem('kyotaro_user', JSON.stringify({
          id: data.user.id,
          username: data.user.username,
          displayName: data.user.displayName,
          roles: data.user.roles,
          isOwner: data.user.isOwner,
          isAdmin: data.user.isAdmin,
          isMod: data.user.isMod,
          authenticatedAt: new Date().toISOString()
        }));

        // Reindirizza alla dashboard appropriata
        if (data.user.isOwner || data.user.isAdmin || data.user.isMod) {
          setLocation('/staff-dashboard');
        } else {
          setLocation('/user-dashboard');
        }
      } else {
        setError(data.message || 'Utente non trovato nel server');
      }
    } catch (err) {
      setError('Errore di connessione. Riprova più tardi.');
    } finally {
      setLoading(false);
    }
  };

  const quickAuth = async (targetUser: string) => {
    setUsername(targetUser);
    setUserId('');
    
    setTimeout(() => {
      authenticateUser();
    }, 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-2 border-pink-200 shadow-xl bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full">
                <UserCheck className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-gray-900 mb-2">
              🌸 Accesso Kyotaro
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Accedi con il tuo username Discord del server "L'angolo Segreto"
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {error && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="username" className="text-sm font-medium text-gray-700">
                  Username Discord
                </Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="es. egorba00"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <div className="text-center text-sm text-gray-500">
                oppure
              </div>

              <div>
                <Label htmlFor="userId" className="text-sm font-medium text-gray-700">
                  ID Utente Discord
                </Label>
                <Input
                  id="userId"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="es. 1081506400926179518"
                  className="mt-1"
                  disabled={loading}
                />
              </div>

              <Button 
                onClick={authenticateUser} 
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                disabled={loading}
              >
                {loading ? 'Verificando...' : 'Accedi'}
              </Button>
            </div>

            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 mb-3 text-center">
                Accesso rapido (membri rilevati):
              </p>
              
              <div className="grid gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => quickAuth('egorba00')}
                  disabled={loading}
                  className="flex items-center gap-2 text-left"
                >
                  <Crown className="h-4 w-4 text-yellow-500" />
                  <div>
                    <div className="font-medium">egorba00</div>
                    <div className="text-xs text-gray-500">EGOR / DAWNYYY</div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => quickAuth('ann3.kn')}
                  disabled={loading}
                  className="flex items-center gap-2 text-left"
                >
                  <Users className="h-4 w-4 text-blue-500" />
                  <div>
                    <div className="font-medium">ann3.kn</div>
                    <div className="text-xs text-gray-500">🕳</div>
                  </div>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => quickAuth('paolovitale')}
                  disabled={loading}
                  className="flex items-center gap-2 text-left"
                >
                  <Shield className="h-4 w-4 text-green-500" />
                  <div>
                    <div className="font-medium">paolovitale</div>
                    <div className="text-xs text-gray-500">Piolo</div>
                  </div>
                </Button>
              </div>
            </div>

            <div className="text-xs text-gray-500 text-center space-y-1">
              <p>🔒 Autenticazione sicura basata sui ruoli Discord</p>
              <p>Solo membri del server "L'angolo Segreto"</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}