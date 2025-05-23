import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle } from "lucide-react";

interface ConfessionCardProps {
  confession: {
    id: number;
    content: string;
    tags: string[];
    reactions: number;
    responses: number;
    createdAt: string;
  };
}

export default function ConfessionCard({ confession }: ConfessionCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Ora";
    if (diffInHours < 24) return `${diffInHours} ore fa`;
    return `${Math.floor(diffInHours / 24)} giorni fa`;
  };

  return (
    <Card className="bg-discord-gray-light border-l-4 border-romantic-pink">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <span className="text-xs text-gray-400">
            Anonimo • {formatDate(confession.createdAt)}
          </span>
          <div className="flex space-x-2">
            <button className="text-gray-400 hover:text-romantic-pink transition-colors">
              <Heart className="w-4 h-4" />
            </button>
            <span className="text-xs text-gray-400">{confession.reactions}</span>
          </div>
        </div>
        
        <p className="font-handwritten text-romantic-blush leading-relaxed text-sm mb-3">
          {confession.content}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {confession.tags?.slice(0, 3).map((tag, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="bg-romantic-pink/20 text-romantic-pink text-xs"
              >
                #{tag}
              </Badge>
            ))}
          </div>
          
          <div className="flex items-center space-x-4 text-xs text-gray-400">
            <span className="flex items-center">
              <Heart className="w-3 h-3 mr-1 text-romantic-pink" />
              {confession.reactions}
            </span>
            <span className="flex items-center">
              <MessageCircle className="w-3 h-3 mr-1" />
              {confession.responses} risposte
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
