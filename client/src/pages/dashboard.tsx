import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import StatCard from "@/components/ui/stat-card";
import AffinityCard from "@/components/ui/affinity-card";
import ConfessionCard from "@/components/ui/confession-card";
import SuggestionCard from "@/components/ui/suggestion-card";
import { 
  Heart, 
  Users, 
  MessageCircle, 
  Lock, 
  Eye,
  Sparkles,
  RefreshCw,
  Plus,
  Bot
} from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();

  // Fetch dashboard data
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: affinities, isLoading: affinitiesLoading } = useQuery({
    queryKey: ["/api/affinities"],
  });

  const { data: confessions, isLoading: confessionsLoading } = useQuery({
    queryKey: ["/api/confessions"],
  });

  const { data: suggestions, isLoading: suggestionsLoading } = useQuery({
    queryKey: ["/api/suggestions"],
  });

  const { data: privateChannels, isLoading: channelsLoading } = useQuery({
    queryKey: ["/api/channels/private"],
  });

  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ["/api/roles"],
  });

  // Mutations - Funzioni concrete per la dashboard
  const analyzeAffinitiesMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analyze/affinities"),
    onSuccess: () => {
      toast({
        title: "✨ Analisi AI Avviata",
        description: "Kyotaro sta analizzando le affinità romantiche...",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/affinities"] });
    },
  });

  const createConfessionMutation = useMutation({
    mutationFn: (data: { content: string; tags: string[] }) => 
      apiRequest("POST", "/api/confessions", data),
    onSuccess: () => {
      toast({
        title: "💕 Confessione Creata",
        description: "La tua confessione anonima è stata pubblicata!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/confessions"] });
    },
  });

  const createPrivateChannelMutation = useMutation({
    mutationFn: (data: { user1Id: number; user2Id: number; type: string }) => 
      apiRequest("POST", "/api/channels/private", data),
    onSuccess: () => {
      toast({
        title: "🏠 Canale Privato Creato",
        description: "Il canale romantico è stato creato con successo!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/channels/private"] });
    },
  });

  const triggerMatchingMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/trigger/matching"),
    onSuccess: () => {
      toast({
        title: "🤖 Matching AI Attivato",
        description: "Kyotaro sta cercando nuove connessioni romantiche!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const acceptSuggestionMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/suggestions/${id}/accept`),
    onSuccess: () => {
      toast({
        title: "💕 Suggerimento Accettato",
        description: "Il suggerimento romantico è stato applicato!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const dismissSuggestionMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/suggestions/${id}/dismiss`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
    },
  });

  const sendHeartbeatMutation = useMutation({
    mutationFn: (data: { targetUserId: number; type: string }) => 
      apiRequest("POST", "/api/heartbeat", data),
    onSuccess: () => {
      toast({
        title: "💓 Battito Inviato",
        description: "Il tuo battito del cuore è stato inviato discretamente!",
      });
    },
  });

  const createEventMutation = useMutation({
    mutationFn: (data: { name: string; description: string; type: string; date: string }) => 
      apiRequest("POST", "/api/events", data),
    onSuccess: () => {
      toast({
        title: "🎭 Evento Creato",
        description: "Il tuo evento romantico è stato programmato!",
      });
    },
  });

  const configureChannelMutation = useMutation({
    mutationFn: (channelId: number) => 
      apiRequest("POST", `/api/channels/private/${channelId}/configure`, {}),
    onSuccess: () => {
      toast({
        title: "⚙️ Configurazione Aggiornata",
        description: "Le impostazioni del canale sono state modificate",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/channels/private"] });
    },
  });

  const closeChannelMutation = useMutation({
    mutationFn: (channelId: number) => 
      apiRequest("DELETE", `/api/channels/private/${channelId}`, {}),
    onSuccess: () => {
      toast({
        title: "🚪 Canale Chiuso",
        description: "Il canale privato è stato chiuso definitivamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/channels/private"] });
    },
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-discord-dark flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-romantic-pink mx-auto mb-4 animate-pulse" />
          <p className="text-white text-lg">Kyotaro si sta risvegliando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-discord-dark text-white">
      {/* Header */}
      <div className="bg-discord-gray border-b border-discord-gray-light p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-romantic-pink to-romantic-blush rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-japanese font-bold text-white">Il Mio Angolo Segreto</h1>
              <p className="text-gray-400">Dashboard di Kyotaro Bot</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => analyzeAffinitiesMutation.mutate()}
              disabled={analyzeAffinitiesMutation.isPending}
              className="bg-romantic-pink hover:bg-romantic-pink-dark"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {analyzeAffinitiesMutation.isPending ? "Analizzando..." : "Analizza Affinità"}
            </Button>
            <Button 
              onClick={() => createConfessionMutation.mutate({
                content: "Una confessione del cuore creata dalla dashboard...",
                tags: ["dashboard", "romantico"]
              })}
              disabled={createConfessionMutation.isPending}
              variant="outline" 
              className="border-discord-blue text-discord-blue hover:bg-discord-blue hover:text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              {createConfessionMutation.isPending ? "Creando..." : "Crea Confessione"}
            </Button>
            <Button 
              onClick={() => triggerMatchingMutation.mutate()}
              disabled={triggerMatchingMutation.isPending}
              className="bg-romantic-pink hover:bg-romantic-pink-dark"
            >
              <Heart className="w-4 h-4 mr-2" />
              {triggerMatchingMutation.isPending ? "Cercando..." : "Trova Anime Affini"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-6 space-y-4 sm:space-y-8">
        {/* Hero Section - Mobile Optimized */}
        <div className="bg-gradient-to-r from-romantic-pink/20 to-discord-blue/20 rounded-xl p-4 sm:p-8 border border-romantic-blush/30">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 text-center sm:text-left">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-romantic-pink to-romantic-pink-dark rounded-full flex items-center justify-center animate-pulse flex-shrink-0">
              <Bot className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-3xl font-japanese font-bold text-white mb-2">
                Benvenuto nel tuo Angolo Segreto! 🌸
              </h2>
              <p className="text-gray-300 text-sm sm:text-lg max-w-2xl">
                Sono Kyotaro, il tuo compagno discreto per costruire connessioni autentiche. 
                Lascia che ti aiuti a superare la timidezza e trovare legami profondi.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid - Mobile Optimized */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          <StatCard
            title="Membri Attivi"
            value={stats?.memberCount || 0}
            icon={Users}
            color="discord-blue"
            trend="+12 questa settimana"
          />
          <StatCard
            title="Connessioni Attive"
            value={stats?.activeConnections || 0}
            icon={Heart}
            color="romantic-pink"
            trend="8 nuove oggi"
          />
          <StatCard
            title="Confessioni Anonime"
            value={stats?.confessionsCount || 0}
            icon={MessageCircle}
            color="yellow"
            trend="15 nelle ultime 24h"
          />
          <StatCard
            title="Stanze Private"
            value={stats?.privateChannelsCount || 0}
            icon={Lock}
            color="green"
            trend={`${stats?.permanentChannels || 0} permanenti, ${stats?.temporaryChannels || 0} temporanee`}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Confessions */}
          <Card className="bg-discord-gray border-discord-gray-light">
            <CardHeader>
              <CardTitle className="flex items-center text-white font-japanese">
                <Heart className="w-5 h-5 text-romantic-pink mr-3" />
                Confessioni Silenti
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {confessionsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-discord-gray-light rounded-lg p-4 animate-pulse">
                      <div className="h-4 bg-gray-600 rounded mb-2"></div>
                      <div className="h-16 bg-gray-600 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : confessions?.length > 0 ? (
                confessions.slice(0, 3).map((confession: any) => (
                  <ConfessionCard key={confession.id} confession={confession} />
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nessuna confessione ancora...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Suggestions */}
          <Card className="bg-discord-gray border-discord-gray-light">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-white font-japanese">
                <div className="flex items-center">
                  <Sparkles className="w-5 h-5 text-yellow-500 mr-3" />
                  Suggerimenti Discreti
                </div>
                <Button variant="ghost" size="sm" className="text-yellow-500 hover:text-yellow-400">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {suggestionsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-discord-gray-light rounded-lg p-4 animate-pulse">
                      <div className="h-4 bg-gray-600 rounded mb-2"></div>
                      <div className="h-12 bg-gray-600 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : suggestions?.length > 0 ? (
                suggestions.slice(0, 2).map((suggestion: any) => (
                  <SuggestionCard
                    key={suggestion.id}
                    suggestion={suggestion}
                    onAccept={() => acceptSuggestionMutation.mutate(suggestion.id)}
                    onDismiss={() => dismissSuggestionMutation.mutate(suggestion.id)}
                  />
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nessun suggerimento al momento</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Affinities Section */}
        <Card className="bg-discord-gray border-discord-gray-light">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-white font-japanese">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-romantic-pink mr-3" />
                Affinità Nascoste Rilevate
              </div>
              <Button variant="ghost" size="sm" className="text-romantic-pink hover:text-romantic-pink/80">
                Vedi tutte
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {affinitiesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-discord-gray-light rounded-lg p-4 animate-pulse">
                    <div className="h-20 bg-gray-600 rounded"></div>
                  </div>
                ))}
              </div>
            ) : affinities?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {affinities.slice(0, 6).map((affinity: any) => (
                  <AffinityCard key={affinity.id} affinity={affinity} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nessuna affinità rilevata ancora...</p>
                <Button
                  onClick={() => analyzeAffinitiesMutation.mutate()}
                  variant="outline"
                  className="mt-4"
                >
                  Inizia Analisi
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role Management & Private Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Roles */}
          <Card className="bg-discord-gray border-discord-gray-light">
            <CardHeader>
              <CardTitle className="flex items-center text-white font-japanese">
                <Eye className="w-5 h-5 text-discord-blue mr-3" />
                Ruoli Dinamici Attivi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {rolesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-discord-gray-light rounded p-3 animate-pulse">
                      <div className="h-4 bg-gray-600 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between p-3 bg-discord-gray-light rounded">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                      <span className="font-medium text-white">Osservatore Silente</span>
                    </div>
                    <Badge variant="secondary">
                      {roles?.["Osservatore Silente"] || 0} membri
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-discord-gray-light rounded">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="font-medium text-white">Amico Inatteso</span>
                    </div>
                    <Badge className="bg-yellow-500 text-gray-900">
                      {roles?.["Amico Inatteso"] || 0} membri
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-discord-gray-light rounded">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-romantic-pink rounded-full"></div>
                      <span className="font-medium text-white">Connessione Profonda</span>
                    </div>
                    <Badge className="bg-romantic-pink">
                      {roles?.["Connessione Profonda"] || 0} membri
                    </Badge>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Private Channels */}
          <Card className="bg-discord-gray border-discord-gray-light">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-white font-japanese">
                <div className="flex items-center">
                  <Lock className="w-5 h-5 text-green-500 mr-3" />
                  Gestione Canali Privati
                </div>
                <Button 
                  size="sm" 
                  onClick={() => createPrivateChannelMutation.mutate({
                    user1Id: 1,
                    user2Id: 2,
                    type: "temporary"
                  })}
                  disabled={createPrivateChannelMutation.isPending}
                  className="bg-romantic-pink hover:bg-romantic-pink-dark"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {createPrivateChannelMutation.isPending ? "Creando..." : "Nuova Stanza"}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {channelsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="bg-discord-gray-light rounded-lg p-4 animate-pulse">
                      <div className="h-16 bg-gray-600 rounded"></div>
                    </div>
                  ))}
                </div>
              ) : privateChannels?.length > 0 ? (
                privateChannels.slice(0, 4).map((channel: any) => (
                  <div key={channel.id} className="bg-discord-gray-light rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Heart className="w-4 h-4 text-romantic-pink" />
                        <span className="font-medium text-white">{channel.name}</span>
                      </div>
                      <Badge variant={channel.type === "permanent" ? "default" : "secondary"}>
                        {channel.type === "permanent" ? "Permanente" : "Temporaneo"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {channel.participants?.length || 0} partecipanti
                      </span>
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-xs hover:text-blue-400"
                          onClick={() => configureChannelMutation.mutate(channel.id)}
                          disabled={configureChannelMutation.isPending}
                        >
                          {configureChannelMutation.isPending ? "..." : "Config"}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-xs text-red-400 hover:text-red-300"
                          onClick={() => closeChannelMutation.mutate(channel.id)}
                          disabled={closeChannelMutation.isPending}
                        >
                          {closeChannelMutation.isPending ? "..." : "Chiudi"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Lock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nessun canale privato attivo</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
