import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Play, CheckCircle, AlertTriangle, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  const { data: userStats } = useQuery({
    queryKey: ["/api/stats/user"],
  }) as { data: { totalTasks: number; inProgressTasks: number; completedTasks: number; overdueTasks: number; pendingTasks: number } | undefined };

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  }) as { data: any[] };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit", 
      year: "numeric"
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Доброе утро";
    if (hour < 18) return "Добрый день";
    return "Добрый вечер";
  };

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Главная"
          subtitle={`Сегодня ${getCurrentDate()}, У вас: ${userStats?.totalTasks || 0} активных задач`}
        />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2" data-testid="welcome-title">
              {getGreeting()}, {user?.name || "Пользователь"}!
            </h1>
            <p className="text-muted-foreground" data-testid="welcome-subtitle">
              Сегодня {getCurrentDate()}, У вас: {userStats?.totalTasks || 0} активных задач
            </p>
          </div>

          {/* Task Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-card" data-testid="stat-card-total">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-bold" data-testid="stat-total-tasks">
                    {userStats?.totalTasks || 0}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Всего задач</h3>
              </CardContent>
            </Card>
            
            <Card className="glass-card" data-testid="stat-card-progress">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-yellow-600 rounded-xl flex items-center justify-center">
                    <Play className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-bold" data-testid="stat-in-progress">
                    {userStats?.inProgressTasks || 0}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">В работе</h3>
              </CardContent>
            </Card>
            
            <Card className="glass-card" data-testid="stat-card-completed">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-bold" data-testid="stat-completed">
                    {userStats?.completedTasks || 0}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Выполнено</h3>
              </CardContent>
            </Card>
            
            <Card className="glass-card" data-testid="stat-card-overdue">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-bold" data-testid="stat-overdue">
                    {userStats?.overdueTasks || 0}
                  </span>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground">Просрочено</h3>
              </CardContent>
            </Card>
          </div>

          {/* Recent Tasks and Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Tasks */}
            <Card className="glass-card" data-testid="recent-tasks-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-red-500" />
                  Недавние задачи
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <p>Создайте задачи для начала работы.</p>
                  <Button 
                    className="mt-4 btn-primary"
                    onClick={() => setLocation("/kanban")}
                    data-testid="button-create-first-task"
                  >
                    Создать задачу
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Attention Required */}
            <Card className="glass-card" data-testid="attention-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-red-500" />
                  Требуют внимания
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <p>Все задачи под контролем</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Project Overview */}
          <div className="mt-6">
            <Card className="glass-card" data-testid="project-overview-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
                  Обзор проектов
                </CardTitle>
              </CardHeader>
              <CardContent>
                {projects.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Создайте свой первый проект для начала работы</p>
                    <Button 
                      className="mt-4 btn-primary"
                      data-testid="button-create-first-project"
                    >
                      Создать проект
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((project: any) => (
                      <div 
                        key={project.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                        data-testid={`project-overview-${project.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: project.color || "#6366f1" }}
                          />
                          <div>
                            <h4 className="font-medium">{project.name}</h4>
                            <p className="text-sm text-muted-foreground">{project.description}</p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setLocation("/kanban")}
                          data-testid={`button-open-project-${project.id}`}
                        >
                          Открыть
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
