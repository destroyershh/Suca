import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, Users, MessageCircle, Calendar, TrendingUp, Settings, 
  BarChart3, User, Sparkles, Brain, MapPin, Clock,
  Shield, Eye, Download, Zap, PieChart, Activity,
  Target, Star, Music, Coffee, Book, Gamepad2,
  Bell, Lock, Image, Palette, Globe, Filter,
  Bot, RefreshCw, Plus, Trash2, Edit, Send
} from "lucide-react";

interface EmotionalSpectrum {
  curiosity: number;
  reflection: number;
  shyness: number;
  joy: number;
  romance: number;
  creativity: number;
}

interface UserProfile {
  id: string;
  username: string;
  emotionalSpectrum: EmotionalSpectrum;
  matches: number;
  interactions: number;
  badges: string[];
  theme: string;
  favoritePartners: string[];
  goals: { name: string; progress: number }[];
}

interface SharedMoment {
  id: string;
  type: string;
  description: string;
  date: string;
  participants: string[];
}

export default function KyotaroDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [userRole, setUserRole] = useState("user"); // user, mod, admin, owner
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [selectedTheme, setSelectedTheme] = useState("sakura");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ===== SEZIONE I: DATI UTENTE =====
  
  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/user/profile"],
  });

  const { data: emotionalSpectrum, isLoading: spectrumLoading } = useQuery({
    queryKey: ["/api/user/emotional-spectrum"],
  });

  const { data: sharedMoments, isLoading: momentsLoading } = useQuery({
    queryKey: ["/api/user/shared-moments"],
  });

  const { data: personalMatches, isLoading: matchesLoading } = useQuery({
    queryKey: ["/api/user/matches"],
  });

  const { data: userGoals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/user/goals"],
  });

  const { data: userBadges, isLoading: badgesLoading } = useQuery({
    queryKey: ["/api/user/badges"],
  });

  // ===== SEZIONE II: DATI STAFF =====

  const { data: serverStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats", selectedPeriod],
    enabled: userRole !== "user"
  });

  const { data: connectionFlow, isLoading: flowLoading } = useQuery({
    queryKey: ["/api/admin/connection-flow", selectedPeriod],
    enabled: userRole !== "user"
  });

  const { data: allAffinities, isLoading: affinitiesLoading } = useQuery({
    queryKey: ["/api/admin/affinities"],
    enabled: userRole !== "user"
  });

  const { data: moderationQueue, isLoading: moderationLoading } = useQuery({
    queryKey: ["/api/admin/moderation-queue"],
    enabled: userRole !== "user"
  });

  const { data: permissionsConfig, isLoading: permissionsLoading } = useQuery({
    queryKey: ["/api/admin/permissions"],
    enabled: userRole === "owner"
  });

  // ===== MUTATIONS =====

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/user/profile", data),
    onSuccess: () => {
      toast({
        title: "✅ Profilo Aggiornato",
        description: "Le tue informazioni sono state salvate con successo!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
    },
  });

  const createSharedMomentMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/user/shared-moments", data),
    onSuccess: () => {
      toast({
        title: "📖 Momento Condiviso Creato",
        description: "Il tuo ricordo speciale è stato salvato!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/shared-moments"] });
    },
  });

  const startMatchingMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/user/start-matching"),
    onSuccess: () => {
      toast({
        title: "💕 Ricerca Anima Gemella Avviata",
        description: "Kyotaro sta analizzando le compatibilità...",
      });
    },
  });

  const simulateAffinityMutation = useMutation({
    mutationFn: (data: { user1: string; user2: string }) => 
      apiRequest("POST", "/api/admin/simulate-affinity", data),
    onSuccess: () => {
      toast({
        title: "🧬 Simulazione Completata",
        description: "Analisi di affinità generata con successo!",
      });
    },
  });

  const updatePermissionsMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/admin/permissions", data),
    onSuccess: () => {
      toast({
        title: "⚙️ Permessi Aggiornati",
        description: "Configurazione modulare salvata!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/permissions"] });
    },
  });

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 dark:from-gray-900 dark:to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-pink-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-700 dark:text-gray-300 text-lg">Kyotaro si sta risvegliando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 dark:from-gray-900 dark:to-purple-900">
      {/* Header Principale */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-pink-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  🌸 Dashboard Kyotaro
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Il tuo angolo segreto per relazioni autentiche
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Select value={userRole} onValueChange={setUserRole}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">👤 Utente</SelectItem>
                  <SelectItem value="mod">🛡️ Mod</SelectItem>
                  <SelectItem value="admin">⚡ Admin</SelectItem>
                  <SelectItem value="owner">👑 Owner</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedTheme} onValueChange={setSelectedTheme}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sakura">🌸 Sakura Dreams</SelectItem>
                  <SelectItem value="sunset">🌅 Sunset Romance</SelectItem>
                  <SelectItem value="starlight">⭐ Starlight Whispers</SelectItem>
                  <SelectItem value="ocean">🌊 Ocean Depths</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:grid-cols-12 bg-white/50 dark:bg-gray-800/50">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Panoramica</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profilo</span>
            </TabsTrigger>
            <TabsTrigger value="spectrum" className="flex items-center space-x-2">
              <Brain className="w-4 h-4" />
              <span className="hidden sm:inline">Spettro</span>
            </TabsTrigger>
            <TabsTrigger value="matches" className="flex items-center space-x-2">
              <Heart className="w-4 h-4" />
              <span className="hidden sm:inline">Match</span>
            </TabsTrigger>
            <TabsTrigger value="moments" className="flex items-center space-x-2">
              <Book className="w-4 h-4" />
              <span className="hidden sm:inline">Momenti</span>
            </TabsTrigger>
            <TabsTrigger value="goals" className="flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span className="hidden sm:inline">Obiettivi</span>
            </TabsTrigger>
            
            {userRole !== "user" && (
              <>
                <TabsTrigger value="analytics" className="flex items-center space-x-2">
                  <PieChart className="w-4 h-4" />
                  <span className="hidden sm:inline">Analytics</span>
                </TabsTrigger>
                <TabsTrigger value="moderation" className="flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span className="hidden sm:inline">Moderazione</span>
                </TabsTrigger>
                <TabsTrigger value="affinities" className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span className="hidden sm:inline">Affinità</span>
                </TabsTrigger>
              </>
            )}
            
            {userRole === "owner" && (
              <>
                <TabsTrigger value="permissions" className="flex items-center space-x-2">
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Permessi</span>
                </TabsTrigger>
                <TabsTrigger value="advanced" className="flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span className="hidden sm:inline">Avanzate</span>
                </TabsTrigger>
              </>
            )}
          </TabsList>

          {/* TAB 1: PANORAMICA GENERALE */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    I Tuoi Match
                  </CardTitle>
                  <Heart className="h-4 w-4 text-pink-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {userProfile?.matches || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    +3 questa settimana
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Interazioni Totali
                  </CardTitle>
                  <MessageCircle className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {userProfile?.interactions || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    +12 oggi
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-yellow-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Badge Sbloccati
                  </CardTitle>
                  <Star className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {userProfile?.badges?.length || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Nuovo: "Cuore Timido"
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-green-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Momenti Speciali
                  </CardTitle>
                  <Book className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {sharedMoments?.length || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Ultimo: 2 ore fa
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Sparkles className="w-5 h-5 text-pink-500 mr-3" />
                  Azioni Rapide
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  onClick={() => startMatchingMutation.mutate()}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Trova Anima Gemella
                </Button>
                <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                  <Music className="w-4 h-4 mr-2" />
                  Playlist Emotiva
                </Button>
                <Button variant="outline" className="border-pink-300 text-pink-700 hover:bg-pink-50">
                  <Coffee className="w-4 h-4 mr-2" />
                  Suggerimenti AI
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: PROFILO PERSONALE */}
          <TabsContent value="profile" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <UserHeart className="w-5 h-5 text-pink-500 mr-3" />
                    Informazioni Personali
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Bio Romantica
                    </label>
                    <Textarea 
                      placeholder="Scrivi qualcosa di carino su di te..."
                      className="mt-1"
                      defaultValue={userProfile?.bio}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      I tuoi Interessi
                    </label>
                    <Input 
                      placeholder="anime, musica, lettura, cucina..."
                      className="mt-1"
                      defaultValue={userProfile?.interests?.join(", ")}
                    />
                  </div>
                  <Button 
                    onClick={() => updateProfileMutation.mutate({})}
                    className="w-full bg-pink-500 hover:bg-pink-600"
                  >
                    💾 Salva Modifiche
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Palette className="w-5 h-5 text-purple-500 mr-3" />
                    Personalizzazione Tema
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Tema Profilo
                    </label>
                    <Select defaultValue={selectedTheme}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sakura">🌸 Sakura Dreams</SelectItem>
                        <SelectItem value="sunset">🌅 Sunset Romance</SelectItem>
                        <SelectItem value="starlight">⭐ Starlight Whispers</SelectItem>
                        <SelectItem value="ocean">🌊 Ocean Depths</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Preferenze Privacy
                    </label>
                    <div className="mt-2 space-y-2">
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" defaultChecked />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Mostra spettro emotivo
                        </span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" className="mr-2" defaultChecked />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Permetti suggerimenti AI
                        </span>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Partner Preferiti */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Users className="w-5 h-5 text-pink-500 mr-3" />
                  Partner Preferiti
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {userProfile?.favoritePartners?.map((partner: string, index: number) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-pink-50 dark:bg-gray-700 rounded-lg">
                      <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium">
                          {partner.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{partner}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Affinità: {Math.floor(Math.random() * 30) + 70}%
                        </p>
                      </div>
                    </div>
                  )) || (
                    <div className="col-span-3 text-center py-8 text-gray-500">
                      <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Nessun partner preferito ancora...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: SPETTRO EMOZIONALE */}
          <TabsContent value="spectrum" className="space-y-6">
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Brain className="w-5 h-5 text-pink-500 mr-3" />
                  Il Tuo Spettro Emozionale
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-400">
                  Analisi AI basata sulle tue interazioni e diari
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {spectrumLoading ? (
                  <div className="space-y-4">
                    {['Curiosità', 'Riflessione', 'Timidezza', 'Gioia', 'Romanticismo', 'Creatività'].map((emotion) => (
                      <div key={emotion} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{emotion}</span>
                          <div className="w-16 h-4 bg-gray-300 rounded animate-pulse"></div>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(emotionalSpectrum || {
                      curiosity: 75,
                      reflection: 68,
                      shyness: 45,
                      joy: 82,
                      romance: 90,
                      creativity: 73
                    }).map(([key, value]: [string, number]) => {
                      const emotions = {
                        curiosity: { label: '🔍 Curiosità', color: 'bg-blue-500' },
                        reflection: { label: '💭 Riflessione', color: 'bg-purple-500' },
                        shyness: { label: '😊 Timidezza', color: 'bg-pink-500' },
                        joy: { label: '✨ Gioia', color: 'bg-yellow-500' },
                        romance: { label: '💝 Romanticismo', color: 'bg-red-500' },
                        creativity: { label: '🌟 Creatività', color: 'bg-green-500' }
                      };
                      const emotion = emotions[key as keyof typeof emotions];
                      
                      return (
                        <div key={key} className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              {emotion.label}
                            </span>
                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                              {value}%
                            </span>
                          </div>
                          <Progress value={value} className="h-3" />
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <Button variant="outline" className="flex-1">
                    <Users className="w-4 h-4 mr-2" />
                    Trova Spettri Complementari
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Activity className="w-4 h-4 mr-2" />
                    Timeline Emotiva
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Suggerimenti Personalizzati */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Sparkles className="w-5 h-5 text-purple-500 mr-3" />
                  Suggerimenti Personalizzati AI
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <h4 className="font-medium text-purple-900 dark:text-purple-300 mb-2">
                      💡 Consiglio per Oggi
                    </h4>
                    <p className="text-sm text-purple-700 dark:text-purple-400">
                      Il tuo alto livello di romanticismo suggierisce di provare un icebreaker più diretto 
                      con i tuoi match attuali.
                    </p>
                  </div>
                  <div className="p-4 bg-pink-50 dark:bg-pink-900/20 rounded-lg">
                    <h4 className="font-medium text-pink-900 dark:text-pink-300 mb-2">
                      🎯 Obiettivo Settimanale
                    </h4>
                    <p className="text-sm text-pink-700 dark:text-pink-400">
                      Prova ad aumentare la tua creatività partecipando a più mini-giochi cooperativi.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: GESTIONE MATCH */}
          <TabsContent value="matches" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Match Attivi */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-gray-900 dark:text-white">
                    <div className="flex items-center">
                      <Heart className="w-5 h-5 text-pink-500 mr-3" />
                      Match Attivi
                    </div>
                    <Badge variant="secondary">{personalMatches?.active?.length || 0}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {matchesLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse">
                          <div className="h-4 bg-gray-300 rounded mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                        </div>
                      ))}
                    </div>
                  ) : personalMatches?.active?.length > 0 ? (
                    personalMatches.active.map((match: any) => (
                      <div key={match.id} className="p-4 bg-pink-50 dark:bg-pink-900/20 rounded-lg border border-pink-200 dark:border-pink-800">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-medium">
                                {match.username?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {match.username}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Compatibilità: {match.compatibility}%
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={match.status === 'active' ? 'default' : 'secondary'}
                            className="bg-green-100 text-green-800"
                          >
                            {match.status}
                          </Badge>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            <MessageCircle className="w-3 h-3 mr-1" />
                            Chat
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            <Gamepad2 className="w-3 h-3 mr-1" />
                            Mini-gioco
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Nessun match attivo al momento</p>
                      <Button 
                        onClick={() => startMatchingMutation.mutate()}
                        className="mt-3 bg-pink-500 hover:bg-pink-600"
                      >
                        Inizia Ricerca
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Preferenze di Matching */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Settings className="w-5 h-5 text-purple-500 mr-3" />
                    Preferenze di Match
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Fascia di Età Preferita
                    </label>
                    <Input 
                      placeholder="es. 18-25"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Tipo di Personalità
                    </label>
                    <Textarea 
                      placeholder="Descrivi il carattere della persona che cerchi..."
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Hobby Condivisi
                    </label>
                    <Input 
                      placeholder="anime, musica, arte..."
                      className="mt-1"
                    />
                  </div>
                  <Button className="w-full bg-purple-500 hover:bg-purple-600">
                    💾 Salva Preferenze
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Statistiche Match Dettagliate */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <BarChart3 className="w-5 h-5 text-pink-500 mr-3" />
                  Analisi Compatibilità Dettagliata
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-pink-500 mb-2">
                      {personalMatches?.stats?.successRate || 78}%
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Tasso di Successo
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-500 mb-2">
                      {personalMatches?.stats?.averageCompatibility || 85}%
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Compatibilità Media
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-500 mb-2">
                      {personalMatches?.stats?.activeTime || '2.5'}h
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Tempo Medio Conversazione
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 5: MOMENTI CONDIVISI */}
          <TabsContent value="moments" className="space-y-6">
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-gray-900 dark:text-white">
                  <div className="flex items-center">
                    <Book className="w-5 h-5 text-pink-500 mr-3" />
                    Timeline dei Momenti Speciali
                  </div>
                  <Button 
                    onClick={() => createSharedMomentMutation.mutate({
                      type: "Conversazione Speciale",
                      description: "Una bella chiacchierata sul futuro",
                      participants: ["Tu", "Partner"]
                    })}
                    size="sm"
                    className="bg-pink-500 hover:bg-pink-600"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Aggiungi Momento
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {momentsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse">
                        <div className="h-4 bg-gray-300 rounded mb-2"></div>
                        <div className="h-16 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : sharedMoments?.length > 0 ? (
                  <div className="space-y-4">
                    {sharedMoments.map((moment: SharedMoment) => (
                      <div key={moment.id} className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-lg border border-pink-200 dark:border-pink-800">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-sm">📖</span>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {moment.type}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {moment.date}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className="border-pink-300 text-pink-700">
                            {moment.participants.length} partecipanti
                          </Badge>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                          {moment.description}
                        </p>
                        <div className="flex items-center space-x-2">
                          <Button size="sm" variant="ghost" className="text-pink-600 hover:text-pink-700">
                            <Heart className="w-3 h-3 mr-1" />
                            Ama
                          </Button>
                          <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-700">
                            <MessageCircle className="w-3 h-3 mr-1" />
                            Commenta
                          </Button>
                          <Button size="sm" variant="ghost" className="text-purple-600 hover:text-purple-700">
                            <Star className="w-3 h-3 mr-1" />
                            Preferito
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Book className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">Nessun momento speciale ancora</h3>
                    <p className="text-gray-400 mb-4">
                      I tuoi momenti indimenticabili appariranno qui quando inizierai a interagire di più!
                    </p>
                    <Button 
                      onClick={() => createSharedMomentMutation.mutate({
                        type: "Primo Momento",
                        description: "L'inizio della mia avventura su Kyotaro",
                        participants: ["Tu"]
                      })}
                      className="bg-pink-500 hover:bg-pink-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Crea il Primo Momento
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Galleria dei Ricordi */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Image className="w-5 h-5 text-purple-500 mr-3" />
                  Galleria dei Ricordi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="aspect-square bg-gradient-to-br from-pink-200 to-purple-200 dark:from-pink-800 dark:to-purple-800 rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📸</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 6: OBIETTIVI E PROGRESSI */}
          <TabsContent value="goals" className="space-y-6">
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Target className="w-5 h-5 text-pink-500 mr-3" />
                  I Tuoi Obiettivi Relazionali
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {goalsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse">
                        <div className="h-4 bg-gray-300 rounded mb-2"></div>
                        <div className="h-2 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {[
                      { name: "Fai 5 nuovi match", progress: 60, icon: "💕" },
                      { name: "Completa 3 mini-giochi", progress: 33, icon: "🎮" },
                      { name: "Crea 10 momenti speciali", progress: 80, icon: "📖" },
                      { name: "Raggiungi badge 'Cuore Affidabile'", progress: 45, icon: "⭐" },
                      { name: "Mantieni un match per 1 settimana", progress: 85, icon: "🏆" }
                    ].map((goal, index) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-lg border border-pink-200 dark:border-pink-800">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <span className="text-2xl">{goal.icon}</span>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {goal.name}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Progresso: {goal.progress}%
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={goal.progress === 100 ? "default" : "secondary"}
                            className={goal.progress === 100 ? "bg-green-100 text-green-800" : ""}
                          >
                            {goal.progress === 100 ? "Completato" : "In corso"}
                          </Badge>
                        </div>
                        <Progress value={goal.progress} className="h-2" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Badge Achievement */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-yellow-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <Star className="w-5 h-5 text-yellow-500 mr-3" />
                  Galleria Badge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {[
                    { name: "Primo Match", icon: "💕", rarity: "comune", unlocked: true },
                    { name: "Cuore Timido", icon: "💓", rarity: "raro", unlocked: true },
                    { name: "Conversatore", icon: "💬", rarity: "comune", unlocked: true },
                    { name: "Anima Gemella", icon: "👥", rarity: "epico", unlocked: false },
                    { name: "Romantico", icon: "🌹", rarity: "raro", unlocked: false },
                    { name: "Leggendario", icon: "👑", rarity: "leggendario", unlocked: false }
                  ].map((badge, index) => (
                    <div 
                      key={index} 
                      className={`p-4 rounded-lg text-center border-2 transition-all ${
                        badge.unlocked 
                          ? badge.rarity === 'leggendario' ? 'bg-gradient-to-b from-yellow-100 to-orange-100 border-yellow-400' :
                            badge.rarity === 'epico' ? 'bg-gradient-to-b from-purple-100 to-blue-100 border-purple-400' :
                            badge.rarity === 'raro' ? 'bg-gradient-to-b from-blue-100 to-green-100 border-blue-400' :
                            'bg-gradient-to-b from-gray-100 to-gray-200 border-gray-400'
                          : 'bg-gray-50 dark:bg-gray-800 border-gray-300 opacity-50'
                      }`}
                    >
                      <div className="text-3xl mb-2">{badge.unlocked ? badge.icon : "🔒"}</div>
                      <h4 className="font-medium text-sm text-gray-900 dark:text-white mb-1">
                        {badge.name}
                      </h4>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          badge.rarity === 'leggendario' ? 'border-yellow-400 text-yellow-600' :
                          badge.rarity === 'epico' ? 'border-purple-400 text-purple-600' :
                          badge.rarity === 'raro' ? 'border-blue-400 text-blue-600' :
                          'border-gray-400 text-gray-600'
                        }`}
                      >
                        {badge.rarity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TABS STAFF - ANALYTICS */}
          {userRole !== "user" && (
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Utenti Totali
                    </CardTitle>
                    <Users className="h-4 w-4 text-blue-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {serverStats?.totalUsers || 1247}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      +23 questa settimana
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-green-200 dark:border-gray-600">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Match Totali
                    </CardTitle>
                    <Heart className="h-4 w-4 text-green-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {serverStats?.totalMatches || 856}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      +47 oggi
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Successo AI
                    </CardTitle>
                    <Brain className="h-4 w-4 text-purple-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {serverStats?.aiSuccessRate || 87}%
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      +2% dal mese scorso
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-yellow-200 dark:border-gray-600">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Canali Attivi
                    </CardTitle>
                    <MessageCircle className="h-4 w-4 text-yellow-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {serverStats?.activeChannels || 156}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      89 privati, 67 eventi
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Grafici Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-gray-900 dark:text-white">
                      <div className="flex items-center">
                        <TrendingUp className="w-5 h-5 text-blue-500 mr-3" />
                        Crescita Utenti
                      </div>
                      <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="week">Settimana</SelectItem>
                          <SelectItem value="month">Mese</SelectItem>
                          <SelectItem value="year">Anno</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">Grafico crescita utenti</p>
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          Tendenza: +15% {selectedPeriod === 'week' ? 'settimanale' : selectedPeriod === 'month' ? 'mensile' : 'annuale'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center text-gray-900 dark:text-white">
                      <PieChart className="w-5 h-5 text-pink-500 mr-3" />
                      Distribuzione Spettro Emotivo
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { emotion: "Romanticismo", percentage: 28, color: "bg-red-500" },
                        { emotion: "Gioia", percentage: 22, color: "bg-yellow-500" },
                        { emotion: "Curiosità", percentage: 18, color: "bg-blue-500" },
                        { emotion: "Riflessione", percentage: 15, color: "bg-purple-500" },
                        { emotion: "Creatività", percentage: 12, color: "bg-green-500" },
                        { emotion: "Timidezza", percentage: 5, color: "bg-pink-500" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <div className={`w-4 h-4 rounded ${item.color}`}></div>
                          <span className="text-sm flex-1 text-gray-700 dark:text-gray-300">
                            {item.emotion}
                          </span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {item.percentage}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Statistiche Avanzate */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Activity className="w-5 h-5 text-purple-500 mr-3" />
                    Metriche Performance Avanzate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-500 mb-2">94.2%</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Uptime Bot</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-500 mb-2">127ms</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Latenza Media</p>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-purple-500 mb-2">2.1M</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Interazioni Totali</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TABS STAFF - MODERAZIONE */}
          {userRole !== "user" && (
            <TabsContent value="moderation" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-red-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-gray-900 dark:text-white">
                      <div className="flex items-center">
                        <Shield className="w-5 h-5 text-red-500 mr-3" />
                        Coda Moderazione
                      </div>
                      <Badge variant="destructive">
                        {moderationQueue?.urgent?.length || 3}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {moderationLoading ? (
                      <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse">
                            <div className="h-4 bg-gray-300 rounded mb-2"></div>
                            <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {[
                          { id: 1, type: "Confessione", severity: "alta", user: "Utente#1234", reason: "Contenuto inappropriato" },
                          { id: 2, type: "Messaggio", severity: "media", user: "Utente#5678", reason: "Spam ripetuto" },
                          { id: 3, type: "Canale", severity: "bassa", user: "Utente#9012", reason: "Inattività prolungata" }
                        ].map((item) => (
                          <div key={item.id} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <Badge 
                                  variant={item.severity === 'alta' ? 'destructive' : item.severity === 'media' ? 'default' : 'secondary'}
                                >
                                  {item.severity}
                                </Badge>
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {item.type}
                                </span>
                              </div>
                              <span className="text-xs text-gray-600 dark:text-gray-400">
                                {item.user}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                              {item.reason}
                            </p>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline" className="border-green-300 text-green-700 hover:bg-green-50">
                                ✅ Approva
                              </Button>
                              <Button size="sm" variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                                ❌ Rifiuta
                              </Button>
                              <Button size="sm" variant="ghost" className="text-gray-600 hover:text-gray-700">
                                👁️ Dettagli
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center text-gray-900 dark:text-white">
                      <Eye className="w-5 h-5 text-blue-500 mr-3" />
                      Strumenti Moderazione
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      <Button variant="outline" className="justify-start h-12">
                        <Users className="w-4 h-4 mr-3" />
                        Gestione Utenti
                      </Button>
                      <Button variant="outline" className="justify-start h-12">
                        <MessageCircle className="w-4 h-4 mr-3" />
                        Monitor Canali
                      </Button>
                      <Button variant="outline" className="justify-start h-12">
                        <Shield className="w-4 h-4 mr-3" />
                        Blacklist
                      </Button>
                      <Button variant="outline" className="justify-start h-12">
                        <Activity className="w-4 h-4 mr-3" />
                        Log Attività
                      </Button>
                      <Button variant="outline" className="justify-start h-12">
                        <Bell className="w-4 h-4 mr-3" />
                        Notifiche Staff
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Statistiche Moderazione */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <BarChart3 className="w-5 h-5 text-purple-500 mr-3" />
                    Statistiche Moderazione
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500 mb-2">95%</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Contenuti Approvati</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-500 mb-2">3.2min</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Tempo Risposta Medio</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-500 mb-2">47</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Azioni Oggi</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-500 mb-2">12</div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Utenti Sanzionati</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TABS STAFF - GESTIONE AFFINITÀ */}
          {userRole !== "user" && (
            <TabsContent value="affinities" className="space-y-6">
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-pink-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-gray-900 dark:text-white">
                    <div className="flex items-center">
                      <Brain className="w-5 h-5 text-pink-500 mr-3" />
                      Simulazione Affinità AI
                    </div>
                    <Button 
                      onClick={() => simulateAffinityMutation.mutate({ user1: "user1", user2: "user2" })}
                      className="bg-pink-500 hover:bg-pink-600"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Nuova Simulazione
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                        Primo Utente
                      </label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona utente..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user1">Utente #1234</SelectItem>
                          <SelectItem value="user2">Utente #5678</SelectItem>
                          <SelectItem value="user3">Utente #9012</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                        Secondo Utente
                      </label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleziona utente..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user1">Utente #1234</SelectItem>
                          <SelectItem value="user2">Utente #5678</SelectItem>
                          <SelectItem value="user3">Utente #9012</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Risultato Simulazione */}
                  <div className="p-6 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-lg border border-pink-200 dark:border-pink-800">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-4">
                      🧬 Risultato Analisi Affinità
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-500 mb-2">87/100</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Punteggio Totale</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-500 mb-2">💕</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Livello: Ottima</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-purple-500 mb-2">92%</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Potenziale</p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-700 dark:text-gray-300">Sentiment Match</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">84%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-700 dark:text-gray-300">Pattern Sync</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">78%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-700 dark:text-gray-300">Interessi Comuni</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">anime, musica</span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800">
                      <p className="text-sm text-green-700 dark:text-green-400">
                        <strong>Raccomandazione AI:</strong> Match eccellente! Suggerisci un icebreaker immediato.
                      </p>
                    </div>

                    <div className="flex space-x-3 mt-4">
                      <Button size="sm" className="bg-red-500 hover:bg-red-600">
                        💖 Forza Match
                      </Button>
                      <Button size="sm" variant="outline">
                        🔄 Ricalcola
                      </Button>
                      <Button size="sm" variant="outline">
                        📥 Esporta Report
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Parametri AI */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Settings className="w-5 h-5 text-blue-500 mr-3" />
                    Parametri AI Matching
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { name: "Peso Interessi Comuni", value: 30 },
                      { name: "Peso Sentiment Match", value: 25 },
                      { name: "Peso Pattern Temporali", value: 20 },
                      { name: "Peso Spettro Emotivo", value: 15 },
                      { name: "Peso Compatibilità Età", value: 7 },
                      { name: "Peso Altri Fattori", value: 3 }
                    ].map((param, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {param.name}
                          </span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {param.value}%
                          </span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <input 
                            type="range" 
                            min="0" 
                            max="50" 
                            defaultValue={param.value}
                            className="flex-1"
                          />
                          <Button size="sm" variant="ghost">
                            💾
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TABS OWNER - PERMESSI */}
          {userRole === "owner" && (
            <TabsContent value="permissions" className="space-y-6">
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-yellow-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Settings className="w-5 h-5 text-yellow-500 mr-3" />
                    Gestione Permessi Modulare
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[
                      { module: "AI Matching", roles: ["Owner", "Admin"], description: "Controllo algoritmi di matching" },
                      { module: "Moderazione", roles: ["Owner", "Admin", "Mod"], description: "Gestione contenuti e utenti" },
                      { module: "Analytics", roles: ["Owner", "Admin"], description: "Accesso a statistiche avanzate" },
                      { module: "Gestione Eventi", roles: ["Owner", "Admin", "Event Manager"], description: "Creazione e gestione eventi" },
                      { module: "Configurazione Bot", roles: ["Owner"], description: "Impostazioni globali del bot" },
                      { module: "Backup e Ripristino", roles: ["Owner"], description: "Gestione backup dati" }
                    ].map((item, index) => (
                      <div key={index} className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {item.module}
                          </h4>
                          <Button size="sm" variant="outline">
                            ⚙️ Configura
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {item.description}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.roles.map((role, roleIndex) => (
                            <Badge key={roleIndex} variant="outline" className="border-yellow-400 text-yellow-700">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Configurazione Ruoli Discord */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Shield className="w-5 h-5 text-purple-500 mr-3" />
                    Integrazione Ruoli Discord
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { discord: "@Admin", kyotaro: "Admin", permissions: ["Tutte le funzioni", "Gestione utenti"] },
                      { discord: "@Moderator", kyotaro: "Mod", permissions: ["Moderazione", "Gestione contenuti"] },
                      { discord: "@Event Manager", kyotaro: "Event Manager", permissions: ["Solo eventi"] }
                    ].map((role, index) => (
                      <div key={index} className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                        <div className="text-center mb-3">
                          <div className="text-lg font-medium text-gray-900 dark:text-white">
                            {role.discord}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            ↓
                          </div>
                          <div className="text-lg font-medium text-purple-700 dark:text-purple-400">
                            {role.kyotaro}
                          </div>
                        </div>
                        <div className="space-y-1">
                          {role.permissions.map((perm, permIndex) => (
                            <div key={permIndex} className="text-xs text-gray-600 dark:text-gray-400 flex items-center">
                              <span className="w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                              {perm}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TABS OWNER - FUNZIONI AVANZATE */}
          {userRole === "owner" && (
            <TabsContent value="advanced" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-red-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center text-gray-900 dark:text-white">
                      <Eye className="w-5 h-5 text-red-500 mr-3" />
                      Modalità Stealth
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          🥷 Modalità Stealth
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Le tue azioni non verranno registrate nei log pubblici
                        </p>
                      </div>
                      <Button variant="outline" className="border-red-300 text-red-700 hover:bg-red-50">
                        🔴 Attiva
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="w-4 h-4 mr-3" />
                        Backup Completo Sistema
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <RefreshCw className="w-4 h-4 mr-3" />
                        Riavvio Bot
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Zap className="w-4 h-4 mr-3" />
                        Ottimizza Database
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center text-gray-900 dark:text-white">
                      <Globe className="w-5 h-5 text-blue-500 mr-3" />
                      Configurazione Globale
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                        Lingua Predefinita
                      </label>
                      <Select defaultValue="it">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="it">🇮🇹 Italiano</SelectItem>
                          <SelectItem value="en">🇺🇸 English</SelectItem>
                          <SelectItem value="ja">🇯🇵 日本語</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                        Messaggio di Benvenuto
                      </label>
                      <Textarea 
                        placeholder="Benvenuto nel mondo di Kyotaro..."
                        className="min-h-20"
                      />
                    </div>
                    
                    <Button className="w-full bg-blue-500 hover:bg-blue-600">
                      💾 Salva Configurazione
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Analisi del Flusso di Connessione */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-green-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <TrendingUp className="w-5 h-5 text-green-500 mr-3" />
                    Analisi del Flusso di Connessione
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-500 mb-2">
                        {connectionFlow?.matchesSuggested || 234}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Match Suggeriti</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500 mb-2">
                        {connectionFlow?.privateChannelsCreated || 89}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Canali Privati Creati</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-500 mb-2">
                        {connectionFlow?.lastingInteractions || 67}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Interazioni Durature</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-pink-500 mb-2">
                        {connectionFlow?.couplesFormed || 23}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Coppie Formate</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Button className="flex-1 bg-green-500 hover:bg-green-600">
                      <Download className="w-4 h-4 mr-2" />
                      📥 Scarica Report Completo
                    </Button>
                    <Button variant="outline" className="flex-1 border-green-300 text-green-700 hover:bg-green-50">
                      <Zap className="w-4 h-4 mr-2" />
                      ⚡ Ottimizza Algoritmo
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}