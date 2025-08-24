import { useQuery } from "@tanstack/react-query";
import TaskCard from "./task-card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface KanbanBoardProps {
  boardId: string;
}

const columns = [
  { id: "todo", name: "К выполнению", color: "bg-gray-500" },
  { id: "inprogress", name: "В работе", color: "bg-yellow-500" },
  { id: "review", name: "На проверке", color: "bg-orange-500" },
  { id: "done", name: "Выполнено", color: "bg-green-500" },
];

export default function KanbanBoard({ boardId }: KanbanBoardProps) {
  const { data: tasks = [] } = useQuery({
    queryKey: ["/api/boards", boardId, "tasks"],
    enabled: !!boardId,
  }) as { data: any[] };

  const getTasksByStatus = (status: string) => {
    return tasks.filter((task: any) => task.status === status);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full" data-testid="kanban-board">
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.id);
        
        return (
          <div 
            key={column.id} 
            className="kanban-column p-4"
            data-testid={`column-${column.id}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className={cn("w-3 h-3 rounded-full", column.color)} />
                <h3 className="font-semibold">{column.name}</h3>
                <span 
                  className="bg-muted text-xs px-2 py-1 rounded-full"
                  data-testid={`count-${column.id}`}
                >
                  {columnTasks.length}
                </span>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                className="p-1 h-auto hover:bg-accent"
                data-testid={`button-add-${column.id}`}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-3 min-h-[500px]">
              {columnTasks.map((task: any) => (
                <TaskCard key={task.id} task={task} />
              ))}
              
              {/* Add task placeholder */}
              <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <div className="text-muted-foreground">
                  <Plus className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-sm">Добавить задачу</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
