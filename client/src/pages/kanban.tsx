import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import KanbanBoard from "@/components/kanban/kanban-board";
import TaskModal from "@/components/modals/task-modal";
import { Button } from "@/components/ui/button";
import { Plus, Filter, SortAsc, Users } from "lucide-react";

export default function KanbanPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  }) as { data: any[] };

  const { data: boards = [] } = useQuery({
    queryKey: ["/api/projects", selectedProject || projects[0]?.id, "boards"],
    enabled: !!(selectedProject || projects[0]?.id),
  }) as { data: any[] };

  const currentProject = projects.find((p: any) => p.id === selectedProject) || projects[0];
  const currentBoard = boards[0];

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Канбан доска" />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold" data-testid="kanban-title">Канбан доска</h1>
              <div className="flex items-center space-x-4 mt-2">
                {currentProject && (
                  <span className="flex items-center space-x-2" data-testid="current-project">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: currentProject.color || "#6366f1" }}
                    />
                    <span className="text-sm">{currentProject.name}</span>
                  </span>
                )}
                <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <Filter className="w-4 h-4 mr-1 inline" />
                  Фильтры
                </button>
                <button className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  <SortAsc className="w-4 h-4 mr-1 inline" />
                  created
                </button>
                <span className="text-sm text-muted-foreground">
                  <Users className="w-4 h-4 mr-1 inline" />
                  Команда (3)
                </span>
              </div>
            </div>
            <Button 
              onClick={() => setIsTaskModalOpen(true)}
              className="btn-primary flex items-center space-x-2"
              data-testid="button-create-task"
            >
              <Plus className="w-4 h-4" />
              <span>Создать задачу</span>
            </Button>
          </div>

          {currentBoard ? (
            <KanbanBoard boardId={currentBoard.id} />
          ) : (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold mb-2">Нет досок</h3>
              <p className="text-muted-foreground mb-4">
                Создайте проект и доску для начала работы с задачами
              </p>
              <Button 
                className="btn-primary"
                onClick={() => setLocation("/")}
                data-testid="button-create-project"
              >
                Создать проект
              </Button>
            </div>
          )}

          <TaskModal 
            isOpen={isTaskModalOpen}
            onClose={() => setIsTaskModalOpen(false)}
            boardId={currentBoard?.id}
          />
        </main>
      </div>
    </div>
  );
}
