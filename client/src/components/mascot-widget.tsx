import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Heart, Brain, Moon, RefreshCw, MessageCircle, Lightbulb, Smile } from 'lucide-react';

interface MascotPersonality {
  name: string;
  emoji: string;
  personality: 'cheerful' | 'wise' | 'playful' | 'mysterious';
}

interface MascotInteraction {
  id: string;
  type: 'greeting' | 'advice' | 'celebration' | 'warning' | 'joke' | 'tip';
  message: string;
  emoji: string;
  timestamp: string;
  context?: string;
}

const personalityIcons = {
  cheerful: Heart,
  wise: Brain,
  playful: Sparkles,
  mysterious: Moon
};

const personalityColors = {
  cheerful: 'bg-pink-100 text-pink-800 border-pink-200',
  wise: 'bg-blue-100 text-blue-800 border-blue-200',
  playful: 'bg-purple-100 text-purple-800 border-purple-200',
  mysterious: 'bg-gray-100 text-gray-800 border-gray-200'
};

const interactionTypeIcons = {
  greeting: MessageCircle,
  advice: Lightbulb,
  celebration: Sparkles,
  warning: RefreshCw,
  joke: Smile,
  tip: Brain
};

export function MascotWidget() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedMascot, setSelectedMascot] = useState<string>('');

  // Get mascot status
  const { data: mascotStatus, isLoading } = useQuery({
    queryKey: ['/api/mascot/status'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Static mascots data (fallback for reliable functionality)
  const staticMascots = [
    { id: 'anna', name: 'Anna', emoji: '🌸', personality: 'cheerful' },
    { id: 'kyotaro', name: 'Kyotaro', emoji: '📚', personality: 'wise' },
    { id: 'sakura', name: 'Sakura', emoji: '🌺', personality: 'playful' },
    { id: 'luna', name: 'Luna', emoji: '🌙', personality: 'mysterious' }
  ];

  // Get available mascots
  const { data: availableMascots, isLoading: mascotsLoading } = useQuery({
    queryKey: ['/api/mascot/available']
  });

  // Use static data as reliable fallback
  const mascotsToDisplay = availableMascots?.mascots || staticMascots;

  // Switch mascot mutation
  const switchMascotMutation = useMutation({
    mutationFn: async (mascotName: string) => {
      const response = await fetch('/api/mascot/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mascotName })
      });
      if (!response.ok) throw new Error('Failed to switch mascot');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/mascot/status'] });
    }
  });

  // Get daily tip mutation
  const getDailyTipMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/mascot/daily-tip');
      if (!response.ok) throw new Error('Failed to get daily tip');
      const data = await response.json();
      console.log('🎭 Daily tip response:', data);
      return data;
    },
    onSuccess: (data) => {
      console.log('🎭 Daily tip success:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/mascot/status'] });
      
      // Multiple fallbacks to handle different response formats
      const message = data?.tip?.message || 
                     data?.message || 
                     data?.tip || 
                     "💡 Suggerimento del giorno: Controlla sempre il contesto prima di moderare!";
      
      toast({
        title: "💡 Consiglio del Giorno",
        description: message,
      });
    },
    onError: (error) => {
      console.error('🎭 Daily tip error:', error);
      toast({
        title: "❌ Errore",
        description: "Impossibile ottenere il consiglio",
        variant: "destructive"
      });
    }
  });

  // Get joke mutation
  const getJokeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/mascot/joke');
      if (!response.ok) throw new Error('Failed to get joke');
      const data = await response.json();
      console.log('🎭 Joke response:', data);
      return data;
    },
    onSuccess: (data) => {
      console.log('🎭 Joke success:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/mascot/status'] });
      
      // Multiple fallbacks to handle different response formats
      const message = data?.joke?.message || 
                     data?.message || 
                     data?.joke || 
                     "😄 Perché i moderatori amano i fiori? Perché sanno quando è il momento di 'potare'! 🌸✂️";
      
      toast({
        title: "😄 Barzelletta",
        description: message,
      });
    },
    onError: (error) => {
      console.error('🎭 Joke error:', error);
      toast({
        title: "❌ Errore",
        description: "Impossibile ottenere la barzelletta",
        variant: "destructive"
      });
    }
  });

  // Get contextual response mutation
  const getContextualResponseMutation = useMutation({
    mutationFn: async (context: string) => {
      const response = await fetch('/api/mascot/contextual-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context })
      });
      if (!response.ok) throw new Error('Failed to get contextual response');
      return response.json();
    },
    onSuccess: (data, context) => {
      console.log('🎭 Contextual response success:', data, context);
      queryClient.invalidateQueries({ queryKey: ['/api/mascot/status'] });
      const contextNames = {
        happy: "😊 Supporto per stato felice",
        stressed: "😰 Supporto per stress",
        confused: "🤔 Aiuto per confusione",
        bored: "😴 Supporto per noia"
      };
      
      // Multiple fallbacks to handle different response formats
      const message = data?.response?.message || 
                     data?.message || 
                     data?.response || 
                     "🌸 Ecco una risposta personalizzata per il tuo stato emotivo!";
      
      toast({
        title: contextNames[context as keyof typeof contextNames] || "🤖 Risposta Mascotte",
        description: message,
      });
    },
    onError: () => {
      toast({
        title: "❌ Errore",
        description: "Impossibile ottenere la risposta personalizzata",
        variant: "destructive"
      });
    }
  });

  const handleSwitchMascot = () => {
    if (selectedMascot && selectedMascot !== mascotStatus?.mascot?.name?.toLowerCase()) {
      switchMascotMutation.mutate(selectedMascot);
    }
  };

  const handleMoodRequest = (mood: string) => {
    getContextualResponseMutation.mutate(mood);
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-pink-500" />
            Assistente Mascotte
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-4">
            <RefreshCw className="h-6 w-6 animate-spin text-pink-500" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentMascot = mascotStatus?.mascot;
  const recentInteractions = mascotStatus?.recentInteractions || [];
  const PersonalityIcon = currentMascot ? personalityIcons[currentMascot.personality] : Sparkles;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-pink-500" />
          Assistente Mascotte
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Mascot Display */}
        {currentMascot && (
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg border">
            <div className="text-2xl">{currentMascot.emoji}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{currentMascot.name}</h3>
                <Badge className={personalityColors[currentMascot.personality]}>
                  <PersonalityIcon className="h-3 w-3 mr-1" />
                  {currentMascot.personality}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                La tua assistente di moderazione personale
              </p>
            </div>
          </div>
        )}

        {/* Mascot Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Cambia Mascotte
          </label>
          <div className="flex gap-2">
            <Select value={selectedMascot} onValueChange={setSelectedMascot}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Seleziona una mascotte..." />
              </SelectTrigger>
              <SelectContent>
                {mascotsToDisplay.map((mascot: any) => (
                  <SelectItem key={mascot.id} value={mascot.id}>
                    <div className="flex items-center gap-2">
                      <span>{mascot.emoji}</span>
                      <span>{mascot.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {mascot.personality}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleSwitchMascot}
              disabled={!selectedMascot || switchMascotMutation.isPending}
              size="sm"
            >
              {switchMascotMutation.isPending ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                'Cambia'
              )}
            </Button>
          </div>
        </div>

        <Separator />

        {/* Quick Actions */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Azioni Rapide</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => getDailyTipMutation.mutate()}
              disabled={getDailyTipMutation.isPending}
              className="text-xs"
            >
              <Lightbulb className="h-3 w-3 mr-1" />
              Consiglio
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => getJokeMutation.mutate()}
              disabled={getJokeMutation.isPending}
              className="text-xs"
            >
              <Smile className="h-3 w-3 mr-1" />
              Barzelletta
            </Button>
          </div>
        </div>

        {/* Mood Buttons */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Come ti senti?</h4>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoodRequest('happy')}
              disabled={getContextualResponseMutation.isPending}
              className="text-xs bg-green-50 hover:bg-green-100"
            >
              😊 Felice
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoodRequest('stressed')}
              disabled={getContextualResponseMutation.isPending}
              className="text-xs bg-red-50 hover:bg-red-100"
            >
              😰 Stressato
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoodRequest('confused')}
              disabled={getContextualResponseMutation.isPending}
              className="text-xs bg-yellow-50 hover:bg-yellow-100"
            >
              🤔 Confuso
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoodRequest('bored')}
              disabled={getContextualResponseMutation.isPending}
              className="text-xs bg-blue-50 hover:bg-blue-100"
            >
              😴 Annoiato
            </Button>
          </div>
        </div>

        <Separator />

        {/* Recent Interactions */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Interazioni Recenti</h4>
          <ScrollArea className="h-48">
            <div className="space-y-2">
              {recentInteractions.length > 0 ? (
                recentInteractions.map((interaction: MascotInteraction) => {
                  const InteractionIcon = interactionTypeIcons[interaction.type];
                  return (
                    <div
                      key={interaction.id}
                      className="p-2 bg-gray-50 rounded-lg border text-sm"
                    >
                      <div className="flex items-start gap-2">
                        <div className="text-lg">{interaction.emoji}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1 mb-1">
                            <InteractionIcon className="h-3 w-3 text-gray-500" />
                            <Badge variant="outline" className="text-xs">
                              {interaction.type}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(interaction.timestamp).toLocaleTimeString('it-IT', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-gray-700 leading-relaxed">
                            {interaction.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-4 text-gray-500 text-sm">
                  Nessuna interazione recente
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Ultimo aggiornamento:</span>
          <span>
            {mascotStatus?.lastUpdate 
              ? new Date(mascotStatus.lastUpdate).toLocaleTimeString('it-IT', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })
              : 'Mai'
            }
          </span>
        </div>
      </CardContent>
    </Card>
  );
}