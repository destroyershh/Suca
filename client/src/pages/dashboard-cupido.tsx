// 🏹 Dashboard Cupido - Centro di Controllo Dating per Owner/Staff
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
  Target,
  Heart,
  TrendingUp,
  Users,
  Zap,
  Settings,
  Crown,
  Shield,
  LineChart,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  Sparkles,
  Map,
  BarChart3,
  PieChart,
  Calendar,
  MessageSquare
} from "lucide-react";

interface MetricheAmore {
  nuoveConnessioni: number;
  profonditaMedia: number;
  successoMatch: number;
  soddisfazioneRelazionale: number;
  futurePrevisioni: number;
}

interface CoppiAttive {
  id: string;
  utente1: string;
  utente2: string;
  compatibilita: number;
  stadio: string;
  ultimaInterazione: string;
}

interface InterventoAmoreRichiesto {
  id: string;
  tipo: 'crisi' | 'blocco' | 'conflitto';
  utenti: string[];
  urgenza: 'bassa' | 'media' | 'alta';
  descrizione: string;
}

export default function DashboardCupido() {
  const { toast } = useToast();
  const [culturaSelezionata, setCulturaSelezionata] = useState('romantica');

  // 📊 Query per metriche dating del server
  const { data: metricheAmore } = useQuery({
    queryKey: ['/api/admin/metriche-amore'],
    refetchInterval: 30000
  });

  const { data: coppiAttive } = useQuery({
    queryKey: ['/api/admin/coppie-attive'],
    refetchInterval: 60000
  });

  const { data: interventiRichiesti } = useQuery({
    queryKey: ['/api/admin/interventi-amore'],
    refetchInterval: 15000
  });

  const { data: culturaServer } = useQuery({
    queryKey: ['/api/admin/cultura-dating']
  });

  const { data: intelligenzaMatchmaker } = useQuery({
    queryKey: ['/api/admin/matchmaker-stats']
  });

  // 💘 Mutations per controllo ecosistema dating
  const configuraCulturaMutation = useMutation({
    mutationFn: (config: any) => 
      apiRequest('/api/admin/configura-cultura', 'POST', config),
    onSuccess: () => {
      toast({
        title: "🌸 Cultura Dating Configurata!",
        description: "L'ecosistema dell'amore si adatta alle nuove impostazioni...",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/cultura-dating'] });
    }
  });

  // 🎯 Mutation per attivazione scintilla automatica
  const attivaScintillaMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/attiva-scintilla', 'POST', data),
    onSuccess: () => {
      toast({
        title: "✨ Scintilla Automatica Attivata!",
        description: "Il sistema creerà connessioni magiche ogni ora",
      });
    },
    onError: (error: any) => {
      console.error('Errore scintilla:', error);
      toast({
        title: "⚠️ Errore Scintilla",
        description: "Impossibile attivare la scintilla. Riprova tra poco.",
        variant: "destructive"
      });
    }
  });

  // 🌟 Mutation per boost matchmaking
  const boostMatchmakingMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/boost-matchmaking', 'POST', data),
    onSuccess: () => {
      toast({
        title: "🚀 Matchmaking Potenziato!",
        description: "L'AI del Cuore è ora in modalità ultra-intuitiva",
      });
    },
    onError: (error: any) => {
      console.error('Errore boost matchmaking:', error);
      toast({
        title: "⚠️ Errore Matchmaking",
        description: "Impossibile attivare il boost. Riprova tra poco.",
        variant: "destructive"
      });
    }
  });

  // 🔄 Mutation per reset stagioni amore
  const resetStagioniMutation = useMutation({
    mutationFn: (data: any) => apiRequest('/api/admin/reset-stagioni', 'POST', data),
    onSuccess: () => {
      toast({
        title: "🍃 Stagioni dell'Amore Reset!",
        description: "Nuovo inizio per tutti i profili romantici",
      });
    },
    onError: (error: any) => {
      console.error('Errore reset stagioni:', error);
      toast({
        title: "⚠️ Errore Reset",
        description: "Impossibile resettare le stagioni. Riprova tra poco.",
        variant: "destructive"
      });
    }
  });

  // 💌 Mutation per invio messaggio amore globale
  const inviaMessaggioGlobaleMutation = useMutation({
    mutationFn: (messaggio: string) => 
      apiRequest('/api/admin/messaggio-globale', 'POST', { messaggio }),
    onSuccess: () => {
      toast({
        title: "💌 Messaggio dell'Amore Inviato!",
        description: "Tutti i membri hanno ricevuto il messaggio del cuore",
      });
    }
  });

  // 🎪 Mutation per evento dating speciale
  const creaEventoMutation = useMutation({
    mutationFn: (evento: any) => 
      apiRequest('/api/admin/crea-evento', 'POST', evento),
    onSuccess: () => {
      toast({
        title: "🎪 Evento Dating Creato!",
        description: "Un nuovo evento romantico è stato organizzato",
      });
    }
  });

  const calibraMatchmakerMutation = useMutation({
    mutationFn: (sensibilita: string) => 
      apiRequest('/api/admin/calibra-matchmaker', 'POST', { sensibilita }),
    onSuccess: () => {
      toast({
        title: "🎯 Matchmaker Calibrato!",
        description: "L'AI del Cuore ha aggiornato i suoi algoritmi romantici...",
      });
    }
  });

  const interventoCrisiMutation = useMutation({
    mutationFn: (interventoId: string) => 
      apiRequest('/api/admin/intervento-crisi', 'POST', { interventoId }),
    onSuccess: () => {
      toast({
        title: "🌉 Intervento Avviato!",
        description: "Supporto romantico in corso per la coppia...",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/interventi-amore'] });
    }
  });

  // 🎪 Mutation per creazione eventi rapidi
  const creaEventoRapidoMutation = useMutation({
    mutationFn: (tipo: string) => 
      apiRequest('/api/admin/crea-evento', 'POST', { tipo, durata: '2 ore' }),
    onSuccess: () => {
      toast({
        title: "🎪 Evento Creato!",
        description: "Un nuovo evento romantico è iniziato nel server!",
      });
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-950 dark:via-indigo-950 dark:to-blue-950">
      {/* Header Cupido */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white p-6 rounded-b-3xl shadow-2xl">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Target className="w-8 h-8 text-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">🏹 Dashboard Cupido</h1>
                <p className="text-white/80">Centro di Controllo dell'Ecosistema Dating</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold flex items-center space-x-2">
                <Crown className="w-5 h-5" />
                <span>Matchmaker Supremo</span>
              </div>
              <div className="text-sm text-white/70">Architetto delle Connessioni</div>
              
              {/* Pulsanti di Controllo Principale - Mobile Responsive */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mt-4 w-full sm:w-auto">
                <Button 
                  className="bg-white text-purple-600 hover:bg-purple-50 flex items-center justify-center space-x-2 w-full sm:w-auto"
                  onClick={() => boostMatchmakingMutation.mutate({})}
                  disabled={boostMatchmakingMutation.isPending}
                  size="sm"
                >
                  <Target className="w-4 h-4" />
                  <span className="hidden sm:inline">{boostMatchmakingMutation.isPending ? 'Potenziando...' : 'Boost Matchmaking'}</span>
                  <span className="sm:hidden">🎯 Boost</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-purple-600 w-full sm:w-auto"
                  onClick={() => attivaScintillaMutation.mutate({})}
                  disabled={attivaScintillaMutation.isPending}
                  size="sm"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{attivaScintillaMutation.isPending ? 'Attivando...' : 'Attiva Scintilla'}</span>
                  <span className="sm:hidden">💖 Scintilla</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-purple-600 w-full sm:w-auto"
                  onClick={() => resetStagioniMutation.mutate({})}
                  disabled={resetStagioniMutation.isPending}
                  size="sm"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">{resetStagioniMutation.isPending ? 'Resetting...' : 'Reset Stagioni'}</span>
                  <span className="sm:hidden">✨ Reset</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-4 sm:space-y-8">
        
        {/* Metriche Amore del Server */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Salute Romantica del Server</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <Card className="bg-gradient-to-br from-pink-100 to-rose-100 border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto text-pink-600 mb-2" />
                <div className="text-3xl font-bold text-pink-700">{metricheAmore?.nuoveConnessioni || 12}</div>
                <div className="text-sm text-gray-600">Nuove Connessioni</div>
                <div className="text-xs text-green-600 mt-1">+15% questa settimana</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-100 to-indigo-100 border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <Heart className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                <div className="text-3xl font-bold text-purple-700">{metricheAmore?.profonditaMedia || 7.8}/10</div>
                <div className="text-sm text-gray-600">Profondità Media</div>
                <div className="text-xs text-green-600 mt-1">Relazioni autentiche</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-100 to-cyan-100 border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                <div className="text-3xl font-bold text-blue-700">{metricheAmore?.successoMatch || 87}%</div>
                <div className="text-sm text-gray-600">Successo Match AI</div>
                <div className="text-xs text-green-600 mt-1">Algoritmi ottimizzati</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-100 to-emerald-100 border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto text-green-600 mb-2" />
                <div className="text-3xl font-bold text-green-700">{metricheAmore?.soddisfazioneRelazionale || 92}%</div>
                <div className="text-sm text-gray-600">Soddisfazione</div>
                <div className="text-xs text-green-600 mt-1">Feedback positivo</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-amber-100 to-yellow-100 border-none shadow-lg">
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 mx-auto text-amber-600 mb-2" />
                <div className="text-3xl font-bold text-amber-700">{metricheAmore?.futurePrevisioni || 94}%</div>
                <div className="text-sm text-gray-600">Previsioni Positive</div>
                <div className="text-xs text-green-600 mt-1">Futuro promettente</div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Cultura Dating del Server */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Settings className="w-6 h-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Configurazione Cultura Dating</h2>
            </div>
            <Button 
              onClick={() => configuraCulturaMutation.mutate({
                livelloIntimita: 'alta',
                velocitaProgressione: 'media',
                stileComunicativo: culturaSelezionata,
                tolleranzaVulnerabilita: 'alta'
              })}
              className="bg-gradient-to-r from-indigo-500 to-purple-500"
            >
              <Zap className="w-4 h-4 mr-2" />
              Applica Configurazione
            </Button>
          </div>

          <Card className="bg-white/80 backdrop-blur border-none shadow-lg">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div>
                  <label className="block text-sm font-semibold mb-3">Livello Intimità Permesso</label>
                  <div className="space-y-2">
                    {['casual', 'serio', 'profondo', 'matrimoniale'].map((livello) => (
                      <Button
                        key={livello}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                      >
                        {livello}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-3">Velocità Progressione</label>
                  <div className="space-y-2">
                    {['lenta', 'media', 'accelerata', 'personalizzata'].map((velocita) => (
                      <Button
                        key={velocita}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                      >
                        {velocita}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-3">Stile Comunicativo</label>
                  <div className="space-y-2">
                    {['poetico', 'diretto', 'giocoso', 'misterioso'].map((stile) => (
                      <Button
                        key={stile}
                        variant={culturaSelezionata === stile ? 'default' : 'outline'}
                        size="sm"
                        className="w-full justify-start"
                        onClick={() => setCulturaSelezionata(stile)}
                      >
                        {stile}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-3">Tolleranza Vulnerabilità</label>
                  <div className="space-y-2">
                    {['bassa', 'media', 'alta', 'graduale'].map((tolleranza) => (
                      <Button
                        key={tolleranza}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                      >
                        {tolleranza}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Intelligence Matchmaker */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Zap className="w-6 h-6 text-yellow-600" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Calibrazione Matchmaker AI</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-yellow-100 to-amber-100 border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-yellow-600" />
                  <span>Conservativa</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Suggerisce solo match con alta probabilità di successo
                </p>
                <Button 
                  className="w-full"
                  onClick={() => calibraMatchmakerMutation.mutate('conservativa')}
                >
                  Attiva Modalità Sicura
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-100 to-indigo-100 border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span>Esplorativa</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Incoraggia connessioni inaspettate ma trasformative
                </p>
                <Button 
                  className="w-full bg-purple-500 hover:bg-purple-600"
                  onClick={() => calibraMatchmakerMutation.mutate('esplorativa')}
                >
                  Attiva Esplorazione
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-pink-100 to-rose-100 border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-pink-600" />
                  <span>Intuitiva</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Segue "presentimenti" basati su pattern sottili
                </p>
                <Button 
                  className="w-full bg-pink-500 hover:bg-pink-600"
                  onClick={() => calibraMatchmakerMutation.mutate('intuitiva')}
                >
                  Attiva Intuizione AI
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Coppie Attive e Monitoraggio */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <Users className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Coppie Attive nel Server</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {coppiAttive?.coppie?.map((coppia: CoppiAttive) => (
              <Card key={coppia.id} className="bg-white/80 backdrop-blur border-none shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{coppia.utente1} 💕 {coppia.utente2}</span>
                    <Badge className="bg-gradient-to-r from-green-400 to-emerald-400 text-white">
                      {coppia.compatibilita}% Compatibili
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Stadio Relazione:</span>
                    <Badge variant="outline">{coppia.stadio}</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Ultima Interazione:</span>
                    <span className="text-sm text-gray-500">{coppia.ultimaInterazione}</span>
                  </div>

                  <Progress value={coppia.compatibilita} className="w-full h-2" />
                  
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      📊 Analisi Dettagliata
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      💌 Suggerisci Attività
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )) || [
              <Card key="placeholder" className="bg-white/80 backdrop-blur border-none shadow-lg">
                <CardContent className="p-6 text-center">
                  <Heart className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">Nessuna coppia attiva al momento</p>
                  <p className="text-sm text-gray-400 mt-2">
                    L'AI del Cuore sta lavorando per creare nuove connessioni!
                  </p>
                </CardContent>
              </Card>
            ]}
          </div>
        </section>

        {/* Sistema di Intervento Crisi */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Interventi Richiesti</h2>
          </div>

          <div className="space-y-4">
            {interventiRichiesti?.interventi?.length > 0 ? (
              interventiRichiesti.interventi.map((intervento: InterventoAmoreRichiesto) => (
                <Card key={intervento.id} className="bg-white border-l-4 border-l-orange-500 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <Badge 
                          className={`${
                            intervento.urgenza === 'alta' ? 'bg-red-500' :
                            intervento.urgenza === 'media' ? 'bg-orange-500' : 'bg-yellow-500'
                          } text-white`}
                        >
                          {intervento.urgenza} urgenza
                        </Badge>
                        <span className="font-semibold">{intervento.tipo}</span>
                      </div>
                      <Button 
                        size="sm"
                        className="bg-green-500 hover:bg-green-600"
                        onClick={() => interventoCrisiMutation.mutate(intervento.id)}
                      >
                        🌉 Avvia Intervento
                      </Button>
                    </div>
                    
                    <p className="text-gray-600 mb-3">{intervento.descrizione}</p>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">Utenti coinvolti:</span>
                      {intervento.utenti.map((utente, index) => (
                        <Badge key={index} variant="outline">{utente}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="bg-green-50 border-l-4 border-l-green-500 shadow-lg">
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-12 h-12 mx-auto text-green-600 mb-4" />
                  <h3 className="text-lg font-semibold text-green-800 mb-2">
                    Tutto Procede Perfettamente! 💚
                  </h3>
                  <p className="text-green-600">
                    Nessun intervento richiesto. L'ecosistema dell'amore è in armonia.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </section>

        {/* Analytics Avanzate */}
        <section>
          <div className="flex items-center space-x-2 mb-6">
            <LineChart className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Analytics dell'Amore</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-br from-blue-100 to-indigo-100 border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <span>Attività Romantica</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Scintille Inviate</span>
                    <span className="font-semibold">42 oggi</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Lettere Anonime</span>
                    <span className="font-semibold">18 oggi</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Sguardi Incrociati</span>
                    <span className="font-semibold">25 oggi</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Nuove Connessioni</span>
                    <span className="font-semibold">7 oggi</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-100 to-pink-100 border-none shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="w-5 h-5 text-purple-600" />
                  <span>Distribuzione Emozioni</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-pink-500 rounded-full"></div>
                      <span className="text-sm">Romantiche</span>
                    </div>
                    <span className="font-semibold">45%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-sm">Curiose</span>
                    </div>
                    <span className="font-semibold">30%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm">Timide</span>
                    </div>
                    <span className="font-semibold">15%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Sicure</span>
                    </div>
                    <span className="font-semibold">10%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

      </div>
    </div>
  );
}