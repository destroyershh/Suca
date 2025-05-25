// 💕 Dashboard del Cuore - Esperienza Dating Completa per Utenti
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, 
  Users, 
  MessageCircle, 
  Target,
  Map,
  Star,
  Zap,
  Music,
  Crown,
  Sparkles,
  Moon,
  Sun,
  BookOpen,
  Gift,
  Compass
} from "lucide-react";

interface ProfiloRomantico {
  stagione: 'esplorazione' | 'ricerca_attiva' | 'concentrazione' | 'pausa_riflessiva';
  stile: 'poetico' | 'giocoso' | 'diretto' | 'misterioso';
  linguaggioAmore: string[];
  profondita: number;
  avatar: string;
}

interface MatchAI {
  userId: string;
  displayName: string;
  compatibilita: number;
  storia: string;
  prossimoPasso: string;
}

interface MappaDelCuore {
  momentiSpeciali: number;
  profonditaMedia: number;
  crescitaSettimanale: number;
  connessioniAttive: number;
}

export default function DashboardDelCuore() {
  const { toast } = useToast();
  const [stagioneAttuale, setStagioneAttuale] = useState<string>('esplorazione');

  // 💫 Query per dati romantici dell'utente
  const { data: profiloRomantico } = useQuery({
    queryKey: ['/api/user/profilo-romantico'],
    refetchInterval: 30000
  });

  const { data: matchAI } = useQuery({
    queryKey: ['/api/user/match-ai'],
    refetchInterval: 60000
  });

  const { data: mappaDelCuore } = useQuery({
    queryKey: ['/api/user/mappa-cuore'],
    refetchInterval: 30000
  });

  const { data: soundtrackCuore } = useQuery({
    queryKey: ['/api/user/soundtrack-cuore'],
    refetchInterval: 120000
  });

  const { data: profezieAmore } = useQuery({
    queryKey: ['/api/user/profezie-amore']
  });

  // 🎯 Mutations per azioni romantiche
  const avviaMatchingMutation = useMutation({
    mutationFn: () => apiRequest('/api/user/avvia-matching', 'POST'),
    onSuccess: () => {
      toast({
        title: "💕 Matching AI Attivato!",
        description: "L'AI del Cuore sta analizzando le connessioni potenziali...",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/match-ai'] });
    }
  });

  const aggiornaStagioneMutation = useMutation({
    mutationFn: (nuovaStagione: string) => 
      apiRequest('/api/user/stagione-cuore', 'POST', { stagione: nuovaStagione }),
    onSuccess: () => {
      toast({
        title: "🌸 Stagione del Cuore Aggiornata!",
        description: "Il tuo viaggio romantico si evolve...",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profilo-romantico'] });
    }
  });

  const inviaScintillaMutation = useMutation({
    mutationFn: (targetId: string) => 
      apiRequest('/api/user/invia-scintilla', 'POST', { targetId }),
    onSuccess: () => {
      toast({
        title: "✨ Scintilla Inviata!",
        description: "La tua scintilla è stata consegnata dal cuore...",
      });
    }
  });

  // 🎨 Colori stagionali per l'interfaccia
  const coloriStagionali = {
    esplorazione: "from-pink-400 to-rose-600",
    ricerca_attiva: "from-red-400 to-pink-600", 
    concentrazione: "from-purple-400 to-indigo-600",
    pausa_riflessiva: "from-blue-400 to-cyan-600"
  };

  const iconeStagionali = {
    esplorazione: Compass,
    ricerca_attiva: Target,
    concentrazione: Heart,
    pausa_riflessiva: Moon
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-rose-950 dark:via-pink-950 dark:to-purple-950">
      {/* Header Romantico */}
      <div className={`bg-gradient-to-r ${coloriStagionali[stagioneAttuale as keyof typeof coloriStagionali]} text-white p-6 rounded-b-3xl shadow-2xl`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Heart className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">💕 Dashboard del Cuore</h1>
                <p className="text-white/80">Dove ogni battito conta e ogni connessione è magia</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">Stagione: {stagioneAttuale}</div>
              <div className="text-sm text-white/70">Il tuo viaggio romantico</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        
        {/* Sezione Profilo Romantico */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Crown className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Il Tuo Profilo dell'Anima</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Avatar dell'Anima */}
            <Card className="bg-gradient-to-br from-purple-100 to-pink-100 border-none shadow-lg">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center space-x-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span>Avatar dell'Anima</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center mb-4">
                  <Heart className="w-12 h-12 text-white" />
                </div>
                <p className="text-sm text-gray-600">
                  Il tuo avatar riflette l'intensità delle emozioni che stai vivendo
                </p>
                <Badge className="mt-2 bg-purple-500 text-white">In Evoluzione</Badge>
              </CardContent>
            </Card>

            {/* Stagione del Cuore */}
            <Card className="bg-gradient-to-br from-rose-100 to-orange-100 border-none shadow-lg">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center space-x-2">
                  <Sun className="w-5 h-5 text-orange-600" />
                  <span>Stagione del Cuore</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <div className="space-y-2">
                  {['esplorazione', 'ricerca_attiva', 'concentrazione', 'pausa_riflessiva'].map((stagione) => (
                    <Button
                      key={stagione}
                      variant={stagioneAttuale === stagione ? 'default' : 'outline'}
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setStagioneAttuale(stagione);
                        aggiornaStagioneMutation.mutate(stagione);
                      }}
                    >
                      {stagione.replace('_', ' ')}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Linguaggio dell'Amore */}
            <Card className="bg-gradient-to-br from-blue-100 to-cyan-100 border-none shadow-lg">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center space-x-2">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  <span>Linguaggio Digitale</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <div className="space-y-2">
                  <Badge variant="secondary">💕 Emoji Romantiche</Badge>
                  <Badge variant="secondary">🌸 Metafore Poetiche</Badge>
                  <Badge variant="secondary">✨ Attenzioni Speciali</Badge>
                </div>
                <p className="text-sm text-gray-600 mt-4">
                  Come esprimi e ricevi affetto attraverso il digitale
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Sezione Match AI */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Target className="w-6 h-6 text-red-500" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Matching Quantico dell'Anima</h2>
            </div>
            <Button 
              onClick={() => avviaMatchingMutation.mutate()}
              disabled={avviaMatchingMutation.isPending}
              className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
            >
              <Zap className="w-4 h-4 mr-2" />
              {avviaMatchingMutation.isPending ? 'Analizzando...' : 'Nuova Analisi AI'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchAI?.matches?.map((match: MatchAI, index: number) => (
              <Card key={match.userId} className="bg-white/80 backdrop-blur border-none shadow-lg hover:shadow-xl transition-all">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{match.displayName}</span>
                    <Badge className="bg-gradient-to-r from-pink-400 to-red-400 text-white">
                      {match.compatibilita}% 💕
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Progress value={match.compatibilita} className="w-full h-2" />
                  <p className="text-sm text-gray-600">{match.storia}</p>
                  <div className="flex space-x-2">
                    <Button 
                      size="sm" 
                      className="flex-1 bg-pink-500 hover:bg-pink-600"
                      onClick={() => inviaScintillaMutation.mutate(match.userId)}
                    >
                      ✨ Scintilla
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      👀 Sguardo
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">💡 {match.prossimoPasso}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Mappa del Cuore */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Map className="w-6 h-6 text-green-500" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Mappa del Cuore</h2>
          </div>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-none shadow-lg">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-green-600">{mappaDelCuore?.momentiSpeciali || 0}</div>
                  <div className="text-sm text-gray-600">Momenti Speciali</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600">{mappaDelCuore?.profonditaMedia || 0}/10</div>
                  <div className="text-sm text-gray-600">Profondità Media</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-600">+{mappaDelCuore?.crescitaSettimanale || 0}%</div>
                  <div className="text-sm text-gray-600">Crescita Settimanale</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-pink-600">{mappaDelCuore?.connessioniAttive || 0}</div>
                  <div className="text-sm text-gray-600">Connessioni Attive</div>
                </div>
              </div>

              <Separator className="my-6" />
              
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Evoluzione delle Relazioni</h3>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
                  <div 
                    className="bg-gradient-to-r from-pink-400 to-purple-500 h-4 rounded-full transition-all duration-1000"
                    style={{ width: `${(mappaDelCuore?.profonditaMedia || 0) * 10}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600">
                  La tua capacità di creare connessioni profonde sta crescendo! 🌱
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Soundtrack del Cuore */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Music className="w-6 h-6 text-indigo-500" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Soundtrack del Cuore</h2>
          </div>

          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-none shadow-lg">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center">
                  <Music className="w-16 h-16 text-white" />
                </div>
                <h3 className="text-xl font-semibold">Playlist Romantica Personalizzata</h3>
                <p className="text-gray-600">La tua soundtrack si sincronizza con i tuoi sentimenti attuali</p>
                
                <div className="space-y-2 max-w-md mx-auto">
                  {soundtrackCuore?.playlist?.slice(0, 3).map((canzone: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3 bg-white/50 rounded-lg p-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                      <span className="text-sm">{canzone}</span>
                    </div>
                  )) || [
                    <div key="1" className="flex items-center space-x-3 bg-white/50 rounded-lg p-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                      <span className="text-sm">🎵 Melodie generate dall'AI in base al tuo mood</span>
                    </div>
                  ]}
                </div>

                <Button className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">
                  🎧 Ascolta la Tua Melodia del Cuore
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Oracolo dell'Amore */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Star className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Oracolo dell'Amore</h2>
          </div>

          <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-none shadow-lg">
            <CardContent className="p-6 text-center">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center mb-6">
                <Star className="w-12 h-12 text-white" />
              </div>
              
              <h3 className="text-xl font-semibold mb-4">Profezia Romantica del Giorno</h3>
              
              <div className="bg-white/70 rounded-lg p-6 mb-6 max-w-2xl mx-auto">
                <p className="text-lg italic text-gray-700">
                  {profezieAmore?.profezia || "🌟 Le stelle digitali sussurrano che oggi è un giorno speciale per le connessioni del cuore. Una scintilla inaspettata potrebbe illuminare il tuo cammino romantico..."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="bg-white/50 rounded-lg p-4">
                  <div className="text-2xl mb-2">💫</div>
                  <div className="text-sm font-semibold">Energia del Giorno</div>
                  <div className="text-xs text-gray-600">Romantica</div>
                </div>
                <div className="bg-white/50 rounded-lg p-4">
                  <div className="text-2xl mb-2">🌙</div>
                  <div className="text-sm font-semibold">Timing Ottimale</div>
                  <div className="text-xs text-gray-600">Stasera</div>
                </div>
                <div className="bg-white/50 rounded-lg p-4">
                  <div className="text-2xl mb-2">💝</div>
                  <div className="text-sm font-semibold">Consiglio del Cuore</div>
                  <div className="text-xs text-gray-600">Sii autentico</div>
                </div>
              </div>

              <Button className="mt-6 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600">
                🔮 Nuova Profezia
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* Azioni Rapide Romantiche */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Gift className="w-6 h-6 text-pink-500" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Azioni del Cuore</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button className="h-20 bg-gradient-to-br from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600 flex flex-col items-center justify-center space-y-2">
              <Sparkles className="w-6 h-6" />
              <span className="text-sm">Prima Scintilla</span>
            </Button>
            
            <Button className="h-20 bg-gradient-to-br from-purple-400 to-indigo-500 hover:from-purple-500 hover:to-indigo-600 flex flex-col items-center justify-center space-y-2">
              <MessageCircle className="w-6 h-6" />
              <span className="text-sm">Lettera Anonima</span>
            </Button>
            
            <Button className="h-20 bg-gradient-to-br from-blue-400 to-cyan-500 hover:from-blue-500 hover:to-cyan-600 flex flex-col items-center justify-center space-y-2">
              <Users className="w-6 h-6" />
              <span className="text-sm">Sguardi Incrociati</span>
            </Button>
            
            <Button className="h-20 bg-gradient-to-br from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 flex flex-col items-center justify-center space-y-2">
              <BookOpen className="w-6 h-6" />
              <span className="text-sm">Danza Anime</span>
            </Button>
          </div>
        </section>

      </div>
    </div>
  );
}