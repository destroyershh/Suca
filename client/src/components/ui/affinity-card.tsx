import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Star, Leaf } from "lucide-react";

interface AffinityCardProps {
  affinity: {
    id: number;
    user1: { username: string; avatar?: string };
    user2: { username: string; avatar?: string };
    score: number;
    factors: string[];
    status: string;
  };
}

export default function AffinityCard({ affinity }: AffinityCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-romantic-pink";
    if (score >= 75) return "text-green-500";
    return "text-discord-blue";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 90) return Heart;
    if (score >= 75) return Star;
    return Leaf;
  };

  const ScoreIcon = getScoreIcon(affinity.score);

  return (
    <Card className="bg-discord-gray-light border-discord-gray-lighter hover:bg-discord-gray-lighter/50 transition-colors cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3 mb-3">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full border-2 border-discord-gray-light"></div>
            <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full border-2 border-discord-gray-light"></div>
          </div>
          <div className={`${getScoreColor(affinity.score)}`}>
            <ScoreIcon className="w-4 h-4" />
          </div>
        </div>
        
        <div className="mb-3">
          <h4 className="font-medium text-white text-sm">
            {affinity.user1?.username} ↔ {affinity.user2?.username}
          </h4>
          <p className="text-xs text-gray-400">
            Affinità: <span className={getScoreColor(affinity.score)}>{affinity.score}%</span>
          </p>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {affinity.factors?.slice(0, 3).map((factor, index) => (
            <Badge
              key={index}
              variant="secondary"
              className={`text-xs ${
                affinity.score >= 90 
                  ? "bg-romantic-pink/20 text-romantic-pink" 
                  : "bg-discord-blue/20 text-discord-blue"
              }`}
            >
              {factor}
            </Badge>
          ))}
        </div>
        
        <Button
          size="sm"
          className={`w-full text-xs ${
            affinity.score >= 90
              ? "bg-romantic-pink/20 hover:bg-romantic-pink/30 text-romantic-pink"
              : "bg-discord-blue/20 hover:bg-discord-blue/30 text-discord-blue"
          }`}
          variant="ghost"
        >
          {affinity.score >= 90 ? "Connessione Profonda" : "Suggerisci Interazione"}
        </Button>
      </CardContent>
    </Card>
  );
}
