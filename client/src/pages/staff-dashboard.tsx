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
  Shield, Users, MessageCircle, Calendar, TrendingUp, Settings, 
  BarChart3, Brain, Sparkles, PieChart, Activity,
  Eye, Download, Zap, Bell, Lock, Palette,
  Bot, RefreshCw, Plus, Trash2, Edit, Send
} from "lucide-react";


export default function StaffDashboard() {
  const [activeTab, setActiveTab] = useState("analytics");
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [userRole, setUserRole] = useState("admin"); // mod, admin, owner
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // === CONTROLLO AUTENTICAZIONE STAFF CON DATI LOCALI ===
  useEffect(() => {
    const checkStaffAuth = () => {
      try {
        const userData = localStorage.getItem('kyotaro_user');
        
        if (!userData) {
          toast({
            title: "🔐 Accesso Staff Negato",
            description: "Devi autenticarti con Discord come Staff per accedere.",
            variant: "destructive",
          });
          setLocation('/auth');
          return;
        }

        const user = JSON.parse(userData);
        console.log('🔍 Controllo permessi Staff per:', user);
        
        if (!user.isOwner && !user.isAdmin && !user.isMod) {
          toast({
            title: "🛡️ Permessi Insufficienti",
            description: "Non hai i permessi necessari per accedere alla dashboard staff.",
            variant: "destructive",
          });
          setLocation('/user-dashboard');
          return;
        }

        // Imposta il ruolo utente per la dashboard
        if (user.isOwner) setUserRole("owner");
        else if (user.isAdmin) setUserRole("admin");
        else if (user.isMod) setUserRole("mod");

        console.log('✅ Accesso Staff autorizzato per:', user.displayName);
      } catch (error) {
        console.error('Staff auth check failed:', error);
        setLocation('/auth');
      }
    };

    checkStaffAuth();
  }, [setLocation, toast]);

  // === MUTAZIONI PER PULSANTI FUNZIONALI ===
  
  const stealthModeMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await fetch("/api/admin/stealth-mode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled })
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "✅ Modalità Stealth",
        description: data.stealthMode ? "Modalità stealth attivata" : "Modalità stealth disattivata"
      });
    }
  });

  const backupMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/backup", { method: "POST" });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "✅ Backup Completato",
        description: "Backup del sistema salvato con successo"
      });
    }
  });

  const restartBotMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/restart-bot", { method: "POST" });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "🤖 Bot Riavviato",
        description: "Kyotaro è stato riavviato con successo"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    }
  });

  const optimizeDbMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/optimize-db", { method: "POST" });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "🚀 Database Ottimizzato",
        description: "Ottimizzazione completata con successo"
      });
    }
  });

  const forceMatchMutation = useMutation({
    mutationFn: async (data: { user1: string; user2: string }) => {
      const response = await fetch("/api/admin/force-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "💕 Match Forzato",
        description: "Match creato con successo"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/affinities"] });
    }
  });

  const recalculateAffinitiesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/recalculate", { method: "POST" });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "🔄 Affinità Ricalcolate",
        description: "Tutte le affinità sono state aggiornate"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/affinities"] });
    }
  });

  const exportReportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/export-report", { method: "POST" });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "📊 Report Esportato",
        description: "Report salvato con successo"
      });
      console.log("Report data:", data);
    }
  });

  // ===== DATI STAFF =====

  const { data: serverStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats", selectedPeriod],
  });

  const { data: connectionFlow, isLoading: flowLoading } = useQuery({
    queryKey: ["/api/admin/connection-flow", selectedPeriod],
  });

  const { data: allAffinities, isLoading: affinitiesLoading } = useQuery({
    queryKey: ["/api/admin/affinities"],
  });

  const { data: moderationQueue, isLoading: moderationLoading } = useQuery({
    queryKey: ["/api/admin/moderation-queue"],
  });

  const { data: permissionsConfig, isLoading: permissionsLoading } = useQuery({
    queryKey: ["/api/admin/permissions"],
    enabled: userRole === "owner"
  });

  // Query per tutti i membri del server
  const { data: allMembers } = useQuery({
    queryKey: ["/api/moderation/all-members"],
    refetchInterval: 10000, // Aggiorna ogni 10 secondi per nuovi membri
  });

  // === DISCORD ROLES SYNC QUERY ===
  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ["/api/roles"],
    refetchInterval: 5000, // Sync ogni 5 secondi per dati live
  });

  // ===== MUTATIONS =====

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

  // === MODERATION MUTATIONS ===
  const banUserMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => 
      fetch('/api/moderation/ban', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, reason, moderatorId: "staff_dashboard" }) 
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "🔨 Utente Bannato",
        description: "L'utente è stato bannato dal server Discord!",
      });
    }
  });

  const timeoutUserMutation = useMutation({
    mutationFn: ({ userId, duration, reason }: { userId: string; duration: number; reason: string }) => 
      fetch('/api/moderation/timeout', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, duration, reason, moderatorId: "staff_dashboard" }) 
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "⏰ Timeout Applicato",
        description: "L'utente è stato messo in timeout!",
      });
    }
  });

  const kickUserMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => 
      fetch('/api/moderation/kick', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, reason, moderatorId: "staff_dashboard" }) 
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "👢 Utente Espulso",
        description: "L'utente è stato espulso dal server!",
      });
    }
  });

  const warnUserMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => 
      fetch('/api/moderation/warn', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, reason, moderatorId: "staff_dashboard" }) 
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "⚠️ Avvertimento Inviato",
        description: "L'utente ha ricevuto un avvertimento!",
      });
    }
  });

  const muteUserMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) => 
      fetch('/api/moderation/mute', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, reason, moderatorId: "staff_dashboard" }) 
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "🔇 Utente Silenziato",
        description: "L'utente è stato silenziato!",
      });
    }
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-blue-500 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-700 dark:text-gray-300 text-lg">Caricamento pannello staff...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-blue-900">
      {/* Header Staff */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-blue-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  🛡️ Pannello Staff Kyotaro
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Centro di controllo amministrativo
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Select value={userRole} onValueChange={setUserRole}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mod">🛡️ Mod</SelectItem>
                  <SelectItem value="admin">⚡ Admin</SelectItem>
                  <SelectItem value="owner">👑 Owner</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Oggi</SelectItem>
                  <SelectItem value="week">Settimana</SelectItem>
                  <SelectItem value="month">Mese</SelectItem>
                  <SelectItem value="year">Anno</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Mobile Optimized */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 bg-white/50 dark:bg-gray-800/50 h-auto p-1 gap-1">
            <TabsTrigger value="analytics" className="flex flex-col sm:flex-row items-center sm:space-x-2 p-2 text-xs sm:text-sm">
              <BarChart3 className="w-4 h-4" />
              <span className="sm:hidden">📊</span>
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            <TabsTrigger value="moderation" className="flex flex-col sm:flex-row items-center sm:space-x-2 p-2 text-xs sm:text-sm">
              <Shield className="w-4 h-4" />
              <span className="sm:hidden">🛡️</span>
              <span className="hidden sm:inline">Moderazione</span>
            </TabsTrigger>
            <TabsTrigger value="mascot" className="flex flex-col sm:flex-row items-center sm:space-x-2 p-2 text-xs sm:text-sm">
              <Sparkles className="w-4 h-4" />
              <span className="sm:hidden">🌸</span>
              <span className="hidden sm:inline">Assistente</span>
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex flex-col sm:flex-row items-center sm:space-x-2 p-2 text-xs sm:text-sm">
              <Users className="w-4 h-4" />
              <span className="sm:hidden">👥</span>
              <span className="hidden sm:inline">Ruoli Discord</span>
            </TabsTrigger>
            <TabsTrigger value="affinities" className="flex flex-col sm:flex-row items-center sm:space-x-2 p-2 text-xs sm:text-sm">
              <Brain className="w-4 h-4" />
              <span className="sm:hidden">🧠</span>
              <span className="hidden sm:inline">Affinità</span>
            </TabsTrigger>
            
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

          {/* TAB 1: ANALYTICS - Mobile Optimized */}
          <TabsContent value="analytics" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Utenti Totali
                  </CardTitle>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {serverStats?.totalUsers || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {serverStats?.onlineUsers || 0} online ora
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-green-200 dark:border-gray-600">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Match Totali
                  </CardTitle>
                  <Users className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {serverStats?.totalMatches || 0}
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Server: {serverStats?.serverName || "L'angolo Segreto"}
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
                    {serverStats?.aiSuccessRate || 0}%
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Dati reali dal server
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
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <TrendingUp className="w-5 h-5 text-blue-500 mr-3" />
                    Crescita Utenti
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-blue-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">Grafico crescita utenti</p>
                      <p className="text-sm text-gray-500 dark:text-gray-500">
                        Tendenza: +15% {selectedPeriod === 'day' ? 'giornaliera' : selectedPeriod === 'week' ? 'settimanale' : selectedPeriod === 'month' ? 'mensile' : 'annuale'}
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
          </TabsContent>

          {/* TAB 2: MODERAZIONE */}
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
                  <div className="space-y-3">
                    {moderationQueue?.items?.slice(0, 3).map((item) => (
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
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-green-300 text-green-700 hover:bg-green-50"
                            onClick={async () => {
                              try {
                                console.log("🔧 Debug: Approvando item:", item);
                                
                                const requestBody = { 
                                  itemId: item.id,
                                  type: item.type,
                                  userId: item.realUserId || item.targetUserId || item.userId,
                                  action: 'approve',
                                  reason: item.reason
                                };
                                
                                console.log("🔧 Request body:", requestBody);
                                
                                const response = await fetch('/api/admin/approve-moderation', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify(requestBody)
                                });
                                
                                console.log("🔧 Response status:", response.status);
                                console.log("🔧 Response headers:", response.headers.get('content-type'));
                                
                                const responseText = await response.text();
                                console.log("🔧 Raw response:", responseText);
                                
                                let data;
                                try {
                                  data = JSON.parse(responseText);
                                  console.log("🔧 Parsed data:", data);
                                } catch (parseError) {
                                  console.error("❌ JSON parse error:", parseError);
                                  throw new Error(`Risposta non valida dal server: ${responseText.substring(0, 100)}`);
                                }
                                
                                if (response.ok && data.success) {
                                  toast({
                                    title: "✅ Richiesta Approvata",
                                    description: `${data.message} - ${item.user}`,
                                    duration: 3000,
                                  });
                                  
                                  // Ricarica la coda moderazione per rimuovere l'item
                                  await queryClient.invalidateQueries({ queryKey: ['/api/admin/moderation-queue'] });
                                  await queryClient.refetchQueries({ queryKey: ['/api/admin/moderation-queue'] });
                                } else {
                                  throw new Error(data.message || 'Errore durante approvazione');
                                }
                              } catch (error) {
                                console.error("❌ Errore approvazione:", error);
                                toast({
                                  title: "❌ Errore approvazione",
                                  description: error.message || "Impossibile approvare la richiesta",
                                  variant: "destructive"
                                });
                              }
                            }}
                          >
                            ✅ Approva
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-red-300 text-red-700 hover:bg-red-50"
                            onClick={async () => {
                              try {
                                console.log("🔧 Debug: Rifiutando item:", item);
                                
                                const requestBody = { 
                                  itemId: item.id,
                                  type: item.type,
                                  userId: item.realUserId || item.targetUserId || item.userId,
                                  action: 'reject',
                                  reason: item.reason
                                };
                                
                                console.log("🔧 Request body:", requestBody);
                                
                                const response = await fetch('/api/admin/reject-moderation', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify(requestBody)
                                });
                                
                                console.log("🔧 Response status:", response.status);
                                console.log("🔧 Response headers:", response.headers.get('content-type'));
                                
                                const responseText = await response.text();
                                console.log("🔧 Raw response:", responseText);
                                
                                let data;
                                try {
                                  data = JSON.parse(responseText);
                                  console.log("🔧 Parsed data:", data);
                                } catch (parseError) {
                                  console.error("❌ JSON parse error:", parseError);
                                  throw new Error(`Risposta non valida dal server: ${responseText.substring(0, 100)}`);
                                }
                                
                                if (response.ok && data.success) {
                                  toast({
                                    title: "❌ Richiesta Rifiutata",
                                    description: `${data.message} - ${item.user}`,
                                    duration: 3000,
                                  });
                                  
                                  // Ricarica la coda moderazione per rimuovere l'item
                                  await queryClient.invalidateQueries({ queryKey: ['/api/admin/moderation-queue'] });
                                  await queryClient.refetchQueries({ queryKey: ['/api/admin/moderation-queue'] });
                                } else {
                                  throw new Error(data.message || 'Errore durante rifiuto');
                                }
                              } catch (error) {
                                console.error("❌ Errore rifiuto:", error);
                                toast({
                                  title: "❌ Errore rifiuto",
                                  description: error.message || "Impossibile rifiutare la richiesta",
                                  variant: "destructive"
                                });
                              }
                            }}
                          >
                            ❌ Rifiuta
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-gray-600 hover:text-gray-700"
                            onClick={() => {
                              toast({
                                title: `👁️ Dettagli ${item.type}`,
                                description: `Utente: ${item.user}\nTipo: ${item.type}\nSeverità: ${item.severity}\nMotivo: ${item.reason}\nID: ${item.id}`,
                              });
                            }}
                          >
                            👁️ Dettagli
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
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
                  <div className="space-y-4">
                    {/* Selettore Utente Dinamico */}
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3">🎯 Seleziona Utente per Moderazione</h4>
                      
                      {/* Lista Membri Selezionabili */}
                      <div className="space-y-2 mb-4">
                        {allMembers?.members?.map((member: any) => (
                          <div key={member.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border">
                            <div className="flex items-center space-x-3">
                              <img 
                                src={member.avatar} 
                                alt={member.username}
                                className="w-8 h-8 rounded-full"
                              />
                              <div>
                                <p className="font-medium text-gray-900 dark:text-white">{member.displayName}</p>
                                <p className="text-sm text-gray-500">@{member.username}</p>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                variant={selectedUser?.id === member.id ? "default" : "outline"}
                                className={selectedUser?.id === member.id ? "bg-blue-500 hover:bg-blue-600" : ""}
                                onClick={() => {
                                  setSelectedUser(member);
                                  toast({
                                    title: "👤 Utente Selezionato",
                                    description: `${member.displayName} (@${member.username}) selezionato per moderazione`,
                                  });
                                }}
                              >
                                {selectedUser?.id === member.id ? "✓ Selezionato" : "Seleziona"}
                              </Button>
                              <Button
                                size="sm"
                                className="bg-red-500 hover:bg-red-600"
                                onClick={() => {
                                  banUserMutation.mutate({ 
                                    userId: member.id, 
                                    reason: `Ban manuale per ${member.username} via Dashboard Staff` 
                                  });
                                }}
                              >
                                Ban
                              </Button>
                              <Button
                                size="sm"
                                className="bg-yellow-500 hover:bg-yellow-600"
                                onClick={() => {
                                  timeoutUserMutation.mutate({ 
                                    userId: member.id, 
                                    duration: 10, 
                                    reason: `Timeout manuale per ${member.username}` 
                                  });
                                }}
                              >
                                Timeout
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <Button 
                        onClick={async () => {
                          const response = await fetch('/api/moderation/setup-bot-permissions');
                          const data = await response.json();
                          
                          // Mostra sempre il link di invito
                          if (data.inviteUrl) {
                            // Copia automaticamente il link negli appunti
                            navigator.clipboard.writeText(data.inviteUrl);
                            
                            // Mostra il toast con il link completo
                            toast({
                              title: data.success ? "✅ Permessi Verificati" : "🔧 Link di Risoluzione Automatica",
                              description: `Link copiato negli appunti! Incollalo nel browser:\n\n${data.inviteUrl}\n\nQuesto link reinviterà il bot con TUTTI i permessi necessari per la moderazione.`,
                              variant: data.success ? "default" : "destructive",
                            });
                            
                            // Apri automaticamente il link
                            setTimeout(() => {
                              window.open(data.inviteUrl, '_blank');
                            }, 2000);
                          }
                          
                          // Mostra anche informazioni dettagliate
                          if (data.permissionChecks) {
                            console.log("Permessi attuali del bot:", data.permissionChecks);
                            console.log("Link di invito:", data.inviteUrl);
                          }
                        }}
                        className="w-full bg-green-500 hover:bg-green-600"
                      >
                        <Shield className="w-4 h-4 mr-2" />
                        Configura Permessi Bot
                      </Button>
                      
                      {/* Link Corretto di Invito Bot */}
                      <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <h5 className="font-medium text-green-800 dark:text-green-200 mb-3">✅ Link Corretto per Permessi Bot</h5>
                        <div className="space-y-3">
                          <div className="p-3 bg-white dark:bg-gray-800 rounded border text-sm font-mono break-all">
                            https://discord.com/api/oauth2/authorize?client_id=1375518167832723476&permissions=8&scope=bot%20applications.commands&guild_id=1375524486090068048
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              className="bg-blue-500 hover:bg-blue-600"
                              onClick={() => {
                                const link = "https://discord.com/api/oauth2/authorize?client_id=1375518167832723476&permissions=8&scope=bot%20applications.commands&guild_id=1375524486090068048";
                                navigator.clipboard.writeText(link);
                                toast({
                                  title: "📋 Link Copiato",
                                  description: "Link di invito bot con Client ID corretto copiato! Incollalo nel browser.",
                                });
                              }}
                            >
                              Copia Link
                            </Button>
                            <Button
                              size="sm"
                              className="bg-green-500 hover:bg-green-600"
                              onClick={() => {
                                const link = "https://discord.com/api/oauth2/authorize?client_id=1375518167832723476&permissions=8&scope=bot%20applications.commands&guild_id=1375524486090068048";
                                window.open(link, '_blank');
                              }}
                            >
                              🚀 Apri e Autorizza
                            </Button>
                          </div>
                          <div className="text-sm text-green-700 dark:text-green-300">
                            <p><strong>✅ Client ID Corretto:</strong> 1375518167832723476</p>
                            <p><strong>1.</strong> Clicca "🚀 Apri e Autorizza" - ora funzionerà!</p>
                            <p><strong>2.</strong> Autorizza il bot con permessi Administrator</p>
                            <p><strong>3.</strong> Torna qui e prova il ban - sarà immediato!</p>
                          </div>
                        </div>
                        
                        {/* Verifica Permessi in Tempo Reale */}
                        <Button
                          className="w-full mt-3 bg-orange-500 hover:bg-orange-600"
                          onClick={async () => {
                            try {
                              const response = await fetch('/api/moderation/setup-bot-permissions');
                              const data = await response.json();
                              
                              toast({
                                title: data.success ? "✅ Permessi OK!" : "❌ Permessi Mancanti",
                                description: data.success 
                                  ? "Il bot ha tutti i permessi necessari! Ora il ban dovrebbe funzionare."
                                  : "Permessi mancanti. Vai in Impostazioni Server → Ruoli → @Kyotaro → Attiva tutti i permessi.",
                                variant: data.success ? "default" : "destructive"
                              });
                              
                              if (!data.success) {
                                setTimeout(() => {
                                  toast({
                                    title: "🛠️ Come Risolvere Manualmente",
                                    description: "1. Vai in Impostazioni Server Discord\n2. Clicca 'Ruoli'\n3. Trova '@Kyotaro'\n4. Scorri giù e attiva TUTTI i permessi\n5. Salva e riprova",
                                  });
                                }, 2000);
                              }
                            } catch (error) {
                              toast({
                                title: "❌ Errore",
                                description: "Impossibile verificare i permessi",
                                variant: "destructive"
                              });
                            }
                          }}
                        >
                          🔍 Verifica Permessi Attuali
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <Button 
                        onClick={() => {
                          if (!selectedUser) {
                            toast({
                              title: "❌ Nessun utente selezionato",
                              description: "Seleziona prima un utente dalla lista sopra!",
                              variant: "destructive"
                            });
                            return;
                          }
                          banUserMutation.mutate({ 
                            userId: selectedUser.id, 
                            reason: `Ban moderazione per ${selectedUser.username} via Dashboard Staff` 
                          });
                        }}
                        variant="outline" 
                        className="justify-start h-12 hover:bg-red-50 hover:border-red-300"
                        disabled={!selectedUser}
                      >
                        <Users className="w-4 h-4 mr-3 text-red-500" />
                        Ban {selectedUser ? selectedUser.displayName : "Utente"}
                      </Button>
                      <Button 
                        onClick={() => {
                          if (!selectedUser) {
                            toast({
                              title: "❌ Nessun utente selezionato",
                              description: "Seleziona prima un utente dalla lista sopra!",
                              variant: "destructive"
                            });
                            return;
                          }
                          timeoutUserMutation.mutate({ 
                            userId: selectedUser.id, 
                            duration: 5, 
                            reason: `Timeout per ${selectedUser.username}` 
                          });
                        }}
                        variant="outline" 
                        className="justify-start h-12 hover:bg-yellow-50 hover:border-yellow-300"
                        disabled={!selectedUser}
                      >
                        <MessageCircle className="w-4 h-4 mr-3 text-yellow-500" />
                        Timeout {selectedUser ? selectedUser.displayName : "Utente"} (5 min)
                      </Button>
                      <Button 
                        onClick={() => {
                          if (!selectedUser) {
                            toast({
                              title: "❌ Nessun utente selezionato",
                              description: "Seleziona prima un utente dalla lista sopra!",
                              variant: "destructive"
                            });
                            return;
                          }
                          kickUserMutation.mutate({ 
                            userId: selectedUser.id, 
                            reason: `Espulsione per ${selectedUser.username} via Dashboard Staff` 
                          });
                        }}
                        variant="outline" 
                        className="justify-start h-12 hover:bg-orange-50 hover:border-orange-300"
                        disabled={!selectedUser}
                      >
                        <Shield className="w-4 h-4 mr-3 text-orange-500" />
                        Espelli {selectedUser ? selectedUser.displayName : "Utente"}
                      </Button>
                      <Button 
                        onClick={() => {
                          if (!selectedUser) {
                            toast({
                              title: "❌ Nessun utente selezionato",
                              description: "Seleziona prima un utente dalla lista sopra!",
                              variant: "destructive"
                            });
                            return;
                          }
                          warnUserMutation.mutate({ 
                            userId: selectedUser.id, 
                            reason: `Avvertimento per ${selectedUser.username} - Dashboard Staff` 
                          });
                        }}
                        variant="outline" 
                        className="justify-start h-12 hover:bg-blue-50 hover:border-blue-300"
                        disabled={!selectedUser}
                      >
                        <Activity className="w-4 h-4 mr-3 text-blue-500" />
                        Avverti {selectedUser ? selectedUser.displayName : "Utente"}
                      </Button>
                      <Button 
                        onClick={() => {
                          if (!selectedUser) {
                            toast({
                              title: "❌ Nessun utente selezionato",
                              description: "Seleziona prima un utente dalla lista sopra!",
                              variant: "destructive"
                            });
                            return;
                          }
                          muteUserMutation.mutate({ 
                            userId: selectedUser.id, 
                            reason: `Silenziamento per ${selectedUser.username}` 
                          });
                        }}
                        variant="outline" 
                        className="justify-start h-12 hover:bg-purple-50 hover:border-purple-300"
                        disabled={!selectedUser}
                      >
                        <Bell className="w-4 h-4 mr-3 text-purple-500" />
                        Silenzia {selectedUser ? selectedUser.displayName : "Utente"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: DASHBOARD LOGS */}
          <TabsContent value="logs" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Dashboard Logs System */}
              <Card className="bg-white/70 backdrop-blur-sm border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900">
                    <Activity className="h-5 w-5 text-blue-500" />
                    Sistema Logging Dashboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-2">📊 Canali Discord Automatici</h4>
                      <p className="text-blue-700 text-sm mb-3">
                        Il sistema registra automaticamente tutte le azioni delle dashboard nei canali Discord dedicati:
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm font-medium">#staff-logs-dashboard</span>
                          <span className="text-xs text-gray-500">- Azioni staff</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm font-medium">#users-logs-dashboard</span>
                          <span className="text-xs text-gray-500">- Azioni utenti</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">100%</div>
                        <div className="text-xs text-gray-600">Azioni Tracciate</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">Real-time</div>
                        <div className="text-xs text-gray-600">Invio Logs</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Logging Statistics */}
              <Card className="bg-white/70 backdrop-blur-sm border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-gray-900">
                    <Sparkles className="h-5 w-5 text-green-500" />
                    Statistiche Logging
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <h4 className="font-semibold text-green-900 mb-2">📈 Attività Recente</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-green-700 font-medium">Azioni Staff:</span>
                          <div className="text-green-600">Moderate automaticamente</div>
                        </div>
                        <div>
                          <span className="text-green-700 font-medium">Azioni Utenti:</span>
                          <div className="text-green-600">Tracciate in tempo reale</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-2">🔧 Funzionalità Attive</h4>
                      <div className="space-y-1 text-sm text-blue-700">
                        <div>✅ Log accessi dashboard</div>
                        <div>✅ Log azioni moderazione</div>
                        <div>✅ Log modifiche permessi</div>
                        <div>✅ Timestamp automatici</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
              
              {/* Additional Mascot Features */}
              <div className="space-y-4">
                <Card className="bg-white/70 backdrop-blur-sm border-pink-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900">
                      <Sparkles className="h-5 w-5 text-pink-500" />
                      Funzionalità Avanzate
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-sm"
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/mascot/analyze-action', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ 
                              action: 'moderation_review', 
                              severity: 'medium' 
                            })
                          });
                          const data = await response.json();
                          toast({
                            title: "🎯 Analisi Mascotte",
                            description: data.analysis?.message || "Analisi completata",
                          });
                        } catch (error) {
                          toast({
                            title: "❌ Errore",
                            description: "Impossibile ottenere l'analisi",
                            variant: "destructive"
                          });
                        }
                      }}
                    >
                      🔍 Analizza Moderazione
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-sm"
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/mascot/history?limit=10');
                          const data = await response.json();
                          toast({
                            title: "📚 Cronologia Interazioni",
                            description: `Trovate ${data.count || 0} interazioni recenti`,
                          });
                        } catch (error) {
                          toast({
                            title: "❌ Errore",
                            description: "Impossibile recuperare la cronologia",
                            variant: "destructive"
                          });
                        }
                      }}
                    >
                      📚 Visualizza Cronologia
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-sm"
                      onClick={async () => {
                        try {
                          const response = await fetch('/api/mascot/history', {
                            method: 'DELETE'
                          });
                          if (response.ok) {
                            toast({
                              title: "🧹 Cronologia Pulita",
                              description: "Tutte le interazioni sono state cancellate",
                            });
                          }
                        } catch (error) {
                          toast({
                            title: "❌ Errore",
                            description: "Impossibile pulire la cronologia",
                            variant: "destructive"
                          });
                        }
                      }}
                    >
                      🧹 Pulisci Cronologia
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 backdrop-blur-sm border-purple-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-gray-900">
                      <Brain className="h-5 w-5 text-purple-500" />
                      Statistiche Mascotte
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Interazioni oggi:</span>
                        <span className="font-medium">12</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Consigli dati:</span>
                        <span className="font-medium">8</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Barzellette raccontate:</span>
                        <span className="font-medium">3</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Supporto fornito:</span>
                        <span className="font-medium">5</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* TAB 4: DISCORD SERVER ROLE SYNC VISUALIZATION */}
          <TabsContent value="roles" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Server Info Card */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Users className="w-5 h-5 text-blue-500 mr-3" />
                    Sync Server Discord
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {rolesData?.sync && (
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={rolesData.sync.serverIcon || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                          alt="Server" 
                          className="w-12 h-12 rounded-full"
                        />
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {rolesData.sync.serverName}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {rolesData.sync.memberCount} membri
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <div className="text-lg font-bold text-green-600">
                            {rolesData.sync.onlineMembers}
                          </div>
                          <div className="text-xs text-green-700 dark:text-green-300">Online</div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">
                            Lv.{rolesData.sync.boostLevel}
                          </div>
                          <div className="text-xs text-purple-700 dark:text-purple-300">Boost</div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        🔄 Sync: {new Date(rolesData.sync.syncTimestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/roles"] })}
                    className="w-full bg-blue-500 hover:bg-blue-600"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Aggiorna Sync
                  </Button>
                </CardContent>
              </Card>

              {/* Role Statistics */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-indigo-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <BarChart3 className="w-5 h-5 text-indigo-500 mr-3" />
                    Statistiche Ruoli
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {rolesData?.stats && (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Ruoli Totali</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {rolesData.stats.totalRoles}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Ruoli Staff</span>
                        <span className="font-medium text-red-600">
                          {rolesData.stats.staffRoles}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Ruoli Utenti</span>
                        <span className="font-medium text-blue-600">
                          {rolesData.stats.userRoles}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Media Membri/Ruolo</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {rolesData.stats.averageMembersPerRole}
                        </span>
                      </div>
                      
                      {rolesData.stats.mostPopularRole && (
                        <div className="p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            🏆 Ruolo Più Popolare
                          </div>
                          <div className="text-lg font-bold" style={{ color: rolesData.stats.mostPopularRole.color }}>
                            {rolesData.stats.mostPopularRole.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {rolesData.stats.mostPopularRole.memberCount} membri
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Color Distribution */}
              <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-purple-200 dark:border-gray-600">
                <CardHeader>
                  <CardTitle className="flex items-center text-gray-900 dark:text-white">
                    <Palette className="w-5 h-5 text-purple-500 mr-3" />
                    Distribuzione Colori
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {rolesData?.stats?.colorDistribution && (
                    <div className="space-y-2">
                      {Object.entries(rolesData.stats.colorDistribution).map(([color, count]) => (
                        <div key={color} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div 
                              className="w-4 h-4 rounded-full border border-gray-300"
                              style={{ backgroundColor: color === 'Default' ? '#99AAB5' : color }}
                            ></div>
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {color === 'Default' ? 'Predefinito' : color}
                            </span>
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Role Hierarchy */}
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-blue-200 dark:border-gray-600">
              <CardHeader>
                <CardTitle className="flex items-center text-gray-900 dark:text-white">
                  <TrendingUp className="w-5 h-5 text-blue-500 mr-3" />
                  Gerarchia Ruoli Discord (Live)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {rolesData?.roles?.map((role: any, index: number) => (
                    <div 
                      key={role.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400 w-8">
                          #{index + 1}
                        </div>
                        <div 
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: role.color === '#000000' ? '#99AAB5' : role.color }}
                        ></div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {role.name}
                            {role.isStaff && <Badge className="ml-2 bg-red-500 text-white">Staff</Badge>}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Posizione: {role.position} • Membri: {role.memberCount}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {role.hoisted && <Badge variant="outline">Separato</Badge>}
                        {role.mentionable && <Badge variant="outline">Menzionabile</Badge>}
                        
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            // Show role members in a toast
                            if (role.members && role.members.length > 0) {
                              const memberList = role.members.slice(0, 5).map((m: any) => m.username).join(', ');
                              toast({
                                title: `👥 Membri di ${role.name}`,
                                description: `${memberList}${role.members.length > 5 ? ` e altri ${role.members.length - 5}...` : ''}`,
                              });
                            } else {
                              toast({
                                title: `📭 ${role.name}`,
                                description: "Nessun membro ha questo ruolo",
                                variant: "destructive"
                              });
                            }
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: GESTIONE AFFINITÀ */}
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
          </TabsContent>

          {/* TAB OWNER - PERMESSI */}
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
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={async () => {
                              try {
                                let response, data;
                                let configDetails = "";
                                
                                // Azioni specifiche per ogni modulo
                                switch (item.module) {
                                  case "AI Matching":
                                    response = await fetch('/api/user/start-matching', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ type: 'ai', userId: 'admin_config' })
                                    });
                                    data = await response.json();
                                    configDetails = `Algoritmo AI: ${data.type || 'Attivo'}\nMatches trovati: ${data.matches?.length || 0}\nServer: ${data.serverName || 'L\'angolo Segreto'}`;
                                    break;
                                    
                                  case "Moderazione":
                                    response = await fetch('/api/admin/moderation-queue');
                                    data = await response.json();
                                    configDetails = `Elementi urgenti: ${data.urgent || 0}\nIn attesa: ${data.pending || 0}\nRisolti: ${data.resolved || 0}\nServer: ${data.serverName || 'L\'angolo Segreto'}`;
                                    break;
                                    
                                  case "Analytics":
                                    response = await fetch('/api/admin/stats');
                                    data = await response.json();
                                    configDetails = `Utenti totali: ${data.totalUsers || 0}\nUtenti online: ${data.onlineUsers || 0}\nMatches totali: ${data.totalMatches || 0}\nServer: ${data.serverName || 'L\'angolo Segreto'}`;
                                    break;
                                    
                                  case "Gestione Eventi":
                                    // Simula configurazione eventi
                                    configDetails = `Eventi attivi: 3\nPartecipanti: 12\nProssimo evento: Anime Night\nServer: L'angolo Segreto`;
                                    break;
                                    
                                  case "Configurazione Bot":
                                    response = await fetch('/api/admin/restart-bot', {
                                      method: 'POST'
                                    });
                                    data = await response.json();
                                    configDetails = `Status: ${data.status || 'Online'}\nUptime: ${data.botInfo?.uptime || 0}s\nGuilds: ${data.botInfo?.guilds || 1}\nServer: ${data.serverName || 'L\'angolo Segreto'}`;
                                    break;
                                    
                                  case "Backup e Ripristino":
                                    response = await fetch('/api/admin/backup', {
                                      method: 'POST'
                                    });
                                    data = await response.json();
                                    configDetails = `Membri backup: ${data.stats?.membersBackedUp || 0}\nCanali backup: ${data.stats?.channelsBackedUp || 0}\nRuoli backup: ${data.stats?.rolesBackedUp || 0}\nServer: ${data.stats?.serverName || 'L\'angolo Segreto'}`;
                                    break;
                                    
                                  default:
                                    configDetails = `Configurazione standard\nRuoli: ${item.roles.join(', ')}\nServer: L'angolo Segreto`;
                                }
                                
                                toast({
                                  title: `⚙️ ${item.module} Configurato`,
                                  description: configDetails,
                                });
                              } catch (error) {
                                toast({
                                  title: "❌ Errore configurazione",
                                  description: `Impossibile configurare ${item.module}. Bot potrebbe non essere online.`,
                                  variant: "destructive"
                                });
                              }
                            }}
                          >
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
            </TabsContent>
          )}

          {/* TAB OWNER - FUNZIONI AVANZATE */}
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
                      <Button 
                        variant="outline" 
                        className="border-red-300 text-red-700 hover:bg-red-50"
                        onClick={() => stealthModeMutation.mutate(true)}
                        disabled={stealthModeMutation.isPending}
                      >
                        🔴 Attiva
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => backupMutation.mutate()}
                        disabled={backupMutation.isPending}
                      >
                        <Download className="w-4 h-4 mr-3" />
                        Backup Completo Sistema
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => restartBotMutation.mutate()}
                        disabled={restartBotMutation.isPending}
                      >
                        <RefreshCw className="w-4 h-4 mr-3" />
                        Riavvio Bot
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full justify-start"
                        onClick={() => optimizeDbMutation.mutate()}
                        disabled={optimizeDbMutation.isPending}
                      >
                        <Zap className="w-4 h-4 mr-3" />
                        Ottimizza Database
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-green-200 dark:border-gray-600">
                  <CardHeader>
                    <CardTitle className="flex items-center text-gray-900 dark:text-white">
                      <TrendingUp className="w-5 h-5 text-green-500 mr-3" />
                      Analisi del Flusso di Connessione
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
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
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button className="flex-1 bg-green-500 hover:bg-green-600">
                        <Download className="w-4 h-4 mr-2" />
                        📥 Scarica Report
                      </Button>
                      <Button variant="outline" className="flex-1 border-green-300 text-green-700 hover:bg-green-50">
                        <Zap className="w-4 h-4 mr-2" />
                        ⚡ Ottimizza
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}