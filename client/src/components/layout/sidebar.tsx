import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Home, 
  Columns, 
  Calendar, 
  Users, 
  Settings, 
  Shield,
  CheckSquare,
  Plus,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
}

const menuItems = [
  { path: "/", label: "Главная", icon: Home },
  { path: "/kanban", label: "Доски", icon: Columns },
  { path: "/calendar", label: "Календарь", icon: Calendar },
  { path: "/team", label: "Команда", icon: Users },
  { path: "/settings", label: "Настройки", icon: Settings },
];

export default function Sidebar({ className }: SidebarProps) {
  const [location, setLocation] = useLocation();
  const { user, hasRole } = useAuth();
  const [projectsExpanded, setProjectsExpanded] = useState(true);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
    enabled: !!user,
  }) as { data: any[] };

  const { data: userStats } = useQuery({
    queryKey: ["/api/stats/user"],
    enabled: !!user,
  }) as { data: { totalTasks: number; inProgressTasks: number; completedTasks: number; overdueTasks: number; pendingTasks: number } | undefined };

  return (
    <div className={cn("w-64 glass-sidebar flex flex-col", className)}>
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-chart-2 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold">ENCORE</h1>
            <p className="text-xs text-muted-foreground">TASKS</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "sidebar-item w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all",
                isActive && "active bg-sidebar-accent border-l-4 border-sidebar-primary"
              )}
              data-testid={`nav-${item.path.slice(1) || 'home'}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
        
        {hasRole(["admin"]) && (
          <button
            onClick={() => setLocation("/admin")}
            className={cn(
              "sidebar-item w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all",
              location === "/admin" && "active bg-sidebar-accent border-l-4 border-sidebar-primary"
            )}
            data-testid="nav-admin"
          >
            <Shield className="w-5 h-5" />
            <span>Администрирование</span>
            <span className="ml-auto bg-red-500 text-xs px-2 py-1 rounded-full">0</span>
          </button>
        )}
      </nav>

      {/* Projects Section */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => setProjectsExpanded(!projectsExpanded)}
            className="flex items-center space-x-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-toggle-projects"
          >
            {projectsExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            <span>Проекты</span>
          </button>
          <Button
            size="sm"
            className="w-6 h-6 p-0 bg-primary hover:bg-primary/80"
            data-testid="button-add-project"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        
        {projectsExpanded && (
          <div className="space-y-2" data-testid="projects-list">
            {projects.map((project: any) => (
              <div
                key={project.id}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-sidebar-accent/50 cursor-pointer transition-colors"
                data-testid={`project-${project.id}`}
              >
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: project.color || "#6366f1" }}
                />
                <span className="text-sm truncate">{project.name}</span>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="text-center py-4 text-muted-foreground text-sm">
                Нет проектов
              </div>
            )}
          </div>
        )}
        
        {/* Statistics */}
        {userStats && (
          <div className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Всего задач:</span>
              <span data-testid="stats-total">{userStats.totalTasks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">В работе:</span>
              <span data-testid="stats-in-progress">{userStats.inProgressTasks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Выполнено:</span>
              <span data-testid="stats-completed">{userStats.completedTasks}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
