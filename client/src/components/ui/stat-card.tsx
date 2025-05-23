import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  trend?: string;
}

export default function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  const getColorClasses = (color: string) => {
    switch (color) {
      case "discord-blue":
        return "bg-discord-blue/20 text-discord-blue";
      case "romantic-pink":
        return "bg-romantic-pink/20 text-romantic-pink";
      case "yellow":
        return "bg-yellow-500/20 text-yellow-500";
      case "green":
        return "bg-green-500/20 text-green-500";
      default:
        return "bg-gray-500/20 text-gray-500";
    }
  };

  const getTrendColor = (color: string) => {
    switch (color) {
      case "discord-blue":
        return "text-discord-blue";
      case "romantic-pink":
        return "text-romantic-pink";
      case "yellow":
        return "text-yellow-500";
      case "green":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <Card className="bg-discord-gray border-discord-gray-light">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorClasses(color)}`}>
            <Icon className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold text-white">{value}</span>
        </div>
        <h3 className="font-medium text-gray-300 mb-1">{title}</h3>
        {trend && (
          <p className={`text-sm ${getTrendColor(color)}`}>{trend}</p>
        )}
      </CardContent>
    </Card>
  );
}
