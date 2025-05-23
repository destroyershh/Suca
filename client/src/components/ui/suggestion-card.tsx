import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";

interface SuggestionCardProps {
  suggestion: {
    id: number;
    type: string;
    title: string;
    content: string;
    metadata?: any;
  };
  onAccept: () => void;
  onDismiss: () => void;
}

export default function SuggestionCard({ suggestion, onAccept, onDismiss }: SuggestionCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case "interaction":
        return "from-romantic-pink/10 to-yellow-500/10 border-romantic-pink/30";
      case "challenge":
        return "from-discord-blue/10 to-romantic-pink/10 border-discord-blue/30";
      case "activity":
        return "from-yellow-500/10 to-green-500/10 border-yellow-500/30";
      default:
        return "from-gray-500/10 to-gray-600/10 border-gray-500/30";
    }
  };

  return (
    <Card className={`bg-gradient-to-r ${getTypeColor(suggestion.type)} border`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-romantic-pink to-romantic-pink-dark rounded-full flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          
          <div className="flex-1">
            <h4 className="font-medium text-white mb-2">{suggestion.title}</h4>
            <p className="text-sm text-gray-300 mb-3 leading-relaxed">
              {suggestion.content}
            </p>
            
            <div className="flex space-x-2">
              <Button
                size="sm"
                onClick={onAccept}
                className="bg-romantic-pink hover:bg-romantic-pink-dark text-white text-xs px-3 py-1"
              >
                Accetta
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onDismiss}
                className="text-gray-400 hover:text-white text-xs px-3 py-1 border-gray-600 hover:border-gray-500"
              >
                Più tardi
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
