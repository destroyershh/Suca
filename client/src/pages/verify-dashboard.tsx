import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle, MessageCircle } from 'lucide-react';

export default function VerifyDashboard() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<'waiting' | 'verified' | 'error'>('waiting');
  const [userInfo, setUserInfo] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minuti

  useEffect(() => {
    // Connessione WebSocket per ricevere la verifica
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'USER_VERIFIED') {
          console.log('🔐 Verifica ricevuta:', message.data);
          setUserInfo(message.data);
          setStatus('verified');
          
          // Salva nel localStorage
          localStorage.setItem('kyotaro_user', JSON.stringify(message.data));
          
          // Reindirizza immediatamente dopo la conferma visiva
          setTimeout(() => {
            if (message.data.isOwner || message.data.isAdmin || message.data.isMod) {
              console.log('🚀 Reindirizzamento a Staff Dashboard...');
              window.location.href = '/staff-dashboard';
            } else {
              console.log('🚀 Reindirizzamento a User Dashboard...');
              window.location.href = '/user-dashboard';
            }
          }, 1500);
        }
      } catch (err) {
        console.error('Errore parsing WebSocket:', err);
      }
    };

    socket.onerror = () => {
      setStatus('error');
    };

    // Timer countdown
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('error');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      socket.close();
      clearInterval(timer);
    };
  }, [setLocation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const copyDiscordCommand = () => {
    navigator.clipboard.writeText('/verify');
  };

  if (status === 'verified') {
    const dashboardType = (userInfo?.isOwner || userInfo?.isAdmin || userInfo?.isMod) ? 'Staff' : 'Utente';
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="border-2 border-green-200 shadow-xl bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full">
                  <CheckCircle className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl text-gray-900 mb-2">
                ✅ Verifica Completata!
              </CardTitle>
              <p className="text-gray-600 text-sm">
                Benvenuto, {userInfo?.displayName || userInfo?.username}!
              </p>
            </CardHeader>
            
            <CardContent className="text-center space-y-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-semibold text-green-900 mb-2">🔑 Accesso Autorizzato</h3>
                <p className="text-sm text-green-700">
                  Tipo: <strong>{dashboardType}</strong>
                </p>
                <p className="text-sm text-green-700">
                  Ruoli: {userInfo?.roles?.join(', ') || 'Utente'}
                </p>
              </div>
              
              <div className="text-sm text-gray-500">
                Reindirizzamento automatico alla dashboard in corso...
              </div>
              
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-green-500" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="border-2 border-red-200 shadow-xl bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-gray-900 mb-2">
                ⏰ Tempo Scaduto
              </CardTitle>
              <p className="text-gray-600 text-sm">
                La verifica è scaduta. Riprova!
              </p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  Non è stata ricevuta alcuna verifica entro 5 minuti.
                </AlertDescription>
              </Alert>
              
              <Button 
                onClick={() => window.location.reload()} 
                className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
              >
                Riprova
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-2 border-purple-200 shadow-xl bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full">
                <MessageCircle className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-gray-900 mb-2">
              🔐 Verifica Identità
            </CardTitle>
            <p className="text-gray-600 text-sm">
              Usa il comando Discord per verificare la tua identità
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 mb-4">
                <h3 className="font-semibold text-purple-900 mb-2">📱 Istruzioni</h3>
                <ol className="text-sm text-purple-700 text-left space-y-1">
                  <li>1. Vai su Discord nel server "L'angolo Segreto"</li>
                  <li>2. Scrivi il comando: <code className="bg-purple-100 px-1 rounded">/verify</code></li>
                  <li>3. Aspetta la conferma automatica qui</li>
                </ol>
              </div>

              <Button 
                onClick={copyDiscordCommand}
                variant="outline"
                className="w-full mb-4 border-purple-200 text-purple-700 hover:bg-purple-50"
              >
                📋 Copia Comando: /verify
              </Button>

              <div className="flex items-center justify-center space-x-2 text-purple-600">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-sm">In attesa di verifica...</span>
              </div>

              <div className="text-sm text-gray-500 mt-4">
                Tempo rimanente: <strong className="text-purple-600">{formatTime(timeLeft)}</strong>
              </div>
            </div>

            <div className="text-xs text-gray-500 text-center space-y-1">
              <p>🔒 Connessione sicura WebSocket attiva</p>
              <p>La verifica avverrà automaticamente</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}