import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AuthDiscord() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [authData, setAuthData] = useState<any>(null);

  useEffect(() => {
    // Check for Discord OAuth callback only if there are URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    const error = urlParams.get('error');
    const authToken = urlParams.get('auth');
    
    // Only process if there are actual parameters in the URL
    if (window.location.search) {
      if (error) {
        toast({
          title: "❌ Errore di autenticazione",
          description: "Si è verificato un errore durante l'accesso. Riprova.",
          variant: "destructive",
        });
      } else if (authToken) {
        // L'utente è già autenticato, decodifica i dati
        try {
          const userData = JSON.parse(atob(authToken));
          setAuthData(userData);
          
          setTimeout(() => {
            if (userData.role === 'user') {
              setLocation('/user');
            } else {
              setLocation('/staff');
            }
          }, 1500);
        } catch (e) {
          console.error('Errore decodifica token:', e);
        }
      } else if (code) {
        handleDiscordCallback(code, state);
      }
    }
    // If no URL parameters, just show the login interface
  }, []);

  const handleDiscordCallback = async (code: string, state: string | null) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/discord/callback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, state }),
      });

      if (!response.ok) {
        throw new Error('Errore durante l\'autenticazione');
      }

      const data = await response.json();
      setAuthData(data);

      toast({
        title: "✅ Autenticazione riuscita!",
        description: `Benvenuto ${data.user.username}! Reindirizzamento in corso...`,
      });

      // Redirect based on user roles
      setTimeout(() => {
        if (data.user.isStaff) {
          setLocation('/staff');
        } else {
          setLocation('/user');
        }
      }, 2000);

    } catch (error) {
      console.error('Auth error:', error);
      toast({
        title: "❌ Errore di autenticazione",
        description: "Si è verificato un errore durante l'accesso. Riprova.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuthAndRetry = async () => {
    // Pulisce i login esistenti
    localStorage.removeItem('auth_token');
    sessionStorage.clear();
    
    // Pulisce anche dal server
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.log('Logout server non necessario');
    }
    
    // Rimuove parametri URL
    window.history.replaceState({}, document.title, '/auth');
    
    toast({
      title: "🧹 Cache pulita",
      description: "Login precedenti rimossi. Riprova l'autenticazione.",
    });
  };

  const initiateDiscordAuth = () => {
    const clientId = '1375518167832723476';
    const redirectUri = encodeURIComponent(`${window.location.origin}/api/auth/discord/callback`);
    const scope = encodeURIComponent('identify guilds bot applications.commands');
    const state = Math.random().toString(36).substring(7);
    
    const authUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}`;
    
    window.location.href = authUrl;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-pink-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {authData ? 'Reindirizzamento in corso...' : 'Autenticazione in corso...'}
            </h3>
            <p className="text-gray-600 text-center">
              {authData ? `Benvenuto ${authData.user.username}!` : 'Verifica dei tuoi permessi Discord...'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <Heart className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🌸 Kyotaro
          </h1>
          <p className="text-lg text-gray-600">
            Sistema di Autenticazione
          </p>
        </div>

        <Card className="border-2 border-pink-200 shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl text-gray-900">
              🔐 Accesso Richiesto
            </CardTitle>
            <CardDescription className="text-base">
              Accedi con Discord per utilizzare le dashboard di Kyotaro
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-4 rounded-lg border border-pink-100">
              <h3 className="font-semibold text-gray-900 mb-2 text-sm">✨ Cosa succede dopo:</h3>
              <div className="space-y-1 text-gray-700 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold mt-0.5">1.</span>
                  <span>Autorizzazione sicura con Discord</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold mt-0.5">2.</span>
                  <span>Verifica automatica ruoli server</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-pink-500 font-bold mt-0.5">3.</span>
                  <span>Reindirizzamento alla dashboard</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <Button
                onClick={initiateDiscordAuth}
                size="lg"
                className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white py-3 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
                Accedi con Discord
              </Button>
            </div>

            <div className="text-xs text-gray-500 text-center space-y-1">
              <p>🔒 Sicuro e protetto con OAuth2</p>
              <p>Non salviamo le tue credenziali</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}