import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function OAuthHelper() {
  const [currentDomain, setCurrentDomain] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const domain = window.location.origin;
    const callback = `${domain}/api/auth/discord/callback`;
    setCurrentDomain(domain);
    setCallbackUrl(callback);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "✅ Copiato!",
      description: "URL copiato negli appunti",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="border-2 border-purple-200 shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-900">
              🔧 Configurazione OAuth2 Discord
            </CardTitle>
            <p className="text-gray-600">
              Configura Discord per il tuo dominio di deploy
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Current Domain */}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">📍 Il tuo dominio attuale:</h3>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-white rounded border text-sm">
                  {currentDomain}
                </code>
                <Button size="sm" onClick={() => copyToClipboard(currentDomain)}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Callback URL */}
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">🎯 URL di Callback da aggiungere:</h3>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-white rounded border text-sm">
                  {callbackUrl}
                </code>
                <Button size="sm" onClick={() => copyToClipboard(callbackUrl)}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h3 className="font-semibold text-yellow-900 mb-3">📋 Passi da seguire:</h3>
              <ol className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="bg-yellow-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">1</span>
                  <span>Vai su Discord Developer Portal</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-yellow-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">2</span>
                  <span>Seleziona la tua app Kyotaro</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-yellow-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">3</span>
                  <span>Vai in OAuth2 → General → Redirects</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-yellow-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">4</span>
                  <span>Aggiungi l'URL di callback copiato sopra</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-yellow-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">5</span>
                  <span>Salva le modifiche</span>
                </li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                onClick={() => window.open('https://discord.com/developers/applications', '_blank')}
                className="bg-[#5865F2] hover:bg-[#4752C4] text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Discord Developer Portal
              </Button>
              
              <Button 
                onClick={() => {
                  copyToClipboard(callbackUrl);
                  toast({
                    title: "🎯 URL Pronto!",
                    description: "Incolla questo URL nel campo Redirects di Discord",
                    duration: 5000
                  });
                }}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copia URL per Discord
              </Button>
            </div>

            {/* Test Auth */}
            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600 mb-3">
                Dopo aver configurato Discord, testa l'autenticazione:
              </p>
              <Button 
                onClick={() => window.location.href = '/auth'}
                className="w-full bg-pink-500 hover:bg-pink-600 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Testa Autenticazione Discord
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}