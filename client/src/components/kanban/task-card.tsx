import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    tags?: string[];
    assignee?: {
      id: string;
      name: string;
      avatar?: string;
    };
    dueDate?: string;
    createdAt: string;
  };
}

const priorityColors = {
  low: "bg-blue-500",
  medium: "bg-yellow-500", 
  high: "bg-red-500",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export default function TaskCard({ task }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  return (
    <Card 
      className="task-card cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`task-card-${task.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <Badge 
            className={cn(
              "text-white text-xs px-2 py-1",
              priorityColors[task.priority]
            )}
            data-testid={`task-priority-${task.id}`}
          >
            {priorityLabels[task.priority]}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "p-1 h-auto opacity-0 transition-opacity",
              isHovered && "opacity-100"
            )}
            data-testid={`task-menu-${task.id}`}
          >
            <MoreHorizontal className="w-3 h-3" />
          </Button>
        </div>
        
        <h4 className="font-medium mb-2 line-clamp-2" data-testid={`task-title-${task.id}`}>
          {task.title}
        </h4>
        
        {task.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`task-description-${task.id}`}>
            {task.description}
          </p>
        )}
        
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3" data-testid={`task-tags-${task.id}`}>
            {task.tags.map((tag, index) => (
              <Badge 
                key={index}
                variant="secondary"
                className="text-xs"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
        
        <div className="flex items-center justify-between">
          {task.assignee && (
            <div className="flex items-center space-x-2" data-testid={`task-assignee-${task.id}`}>
              <Avatar className="w-6 h-6">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {getUserInitials(task.assignee.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate">
                {task.assignee.name}
              </span>
            </div>
          )}
          
          <span className="text-xs text-muted-foreground" data-testid={`task-date-${task.id}`}>
            {task.dueDate ? formatDate(task.dueDate) : formatDate(task.createdAt)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
