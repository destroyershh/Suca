import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
  Target, Star, Music, Coffee, Book, Gamepad2,
  Bell, Lock, Image, Palette, Globe, Filter,
  Bot, RefreshCw, Plus, Trash2, Edit, Send, Shield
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

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedTheme, setSelectedTheme] = useState("sakura");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // === CONTROLLO AUTENTICAZIONE OAUTH2 ===
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          toast({
            title: "🔐 Accesso Negato",
            description: "Devi autenticarti con Discord per accedere alla dashboard.",
            variant: "destructive",
          });
          setLocation('/auth');
          return;
        }

        const data = await response.json();
        if (!data.authenticated) {
          setLocation('/auth');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setLocation('/auth');
      }
    };

    checkAuth();
  }, [setLocation, toast]);

  // ===== DATI UTENTE =====
  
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

  // === MUTAZIONI FUNZIONALI ===
  
  const findSoulmateMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/find-soulmate", { method: "POST" });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "💕 Anima Gemella Trovata!",
        description: `Match con ${data.match?.username} (${data.match?.compatibility}% compatibilità)`
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/matches"] });
    }
  });

  const emotionalPlaylistMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/emotional-playlist", { method: "POST" });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "🎵 Playlist Emotiva Creata!",
        description: `Generata playlist con ${data.playlist?.length} brani personalizzati`
      });
    }
  });

  const aiSuggestionsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/ai-suggestions", { method: "POST" });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "🤖 Suggerimenti AI Pronti!",
        description: `Ricevuti ${data.suggestions?.length} consigli personalizzati`
      });
    }
  });



  // ===== MUTATIONS =====

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Profilo Aggiornato",
        description: "Le tue informazioni sono state salvate con successo!"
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

  const startMatchingMutation2 = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/start-matching", { method: "POST" });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "💕 Ricerca Anima Gemella Avviata",
        description: "Kyotaro sta analizzando le compatibilità...",
      });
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
                  🌸 Il Mio Angolo Segreto
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Dashboard personale di Kyotaro
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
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
          <TabsList className="grid w-full grid-cols-6 bg-white/50 dark:bg-gray-800/50">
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
                    <User className="w-5 h-5 text-pink-500 mr-3" />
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
                  Analisi AI basata sulle tue interazioni
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {Object.entries({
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: GESTIONE MATCH */}
          <TabsContent value="matches" className="space-y-6">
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
              <CardContent>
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
              <CardContent>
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
        </Tabs>
      </div>
    </div>
  );
}