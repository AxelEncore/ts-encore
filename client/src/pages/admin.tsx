import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Users, 
  Folder, 
  CheckSquare, 
  AlertTriangle, 
  UserPlus, 
  List, 
  Key, 
  Download, 
  History, 
  Shield,
  Settings as SettingsIcon,
  Database,
  Activity
} from "lucide-react";

export default function AdminPage() {
  const { user, hasRole } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to login if not authenticated or not admin
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    } else if (!hasRole(["admin"])) {
      setLocation("/");
    }
  }, [user, hasRole, setLocation]);

  const { data: userStats } = useQuery({
    queryKey: ["/api/stats/user"],
  }) as { data: { totalTasks: number; inProgressTasks: number; completedTasks: number; overdueTasks: number; pendingTasks: number } | undefined };

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  }) as { data: any[] };

  // Mock admin stats - in real app this would come from dedicated admin API
  const adminStats = {
    totalUsers: 1,
    totalProjects: projects.length,
    totalTasks: userStats?.totalTasks || 0,
    systemErrors: 0,
  };

  const adminActions = [
    {
      category: "Управление пользователями",
      actions: [
        {
          icon: UserPlus,
          title: "Создать пользователя",
          description: "Добавить нового пользователя в систему",
          onClick: () => setLocation("/team"),
          testId: "action-create-user"
        },
        {
          icon: List,
          title: "Список пользователей",
          description: "Просмотр и управление всеми пользователями",
          onClick: () => setLocation("/team"),
          testId: "action-list-users"
        },
        {
          icon: Key,
          title: "Права доступа",
          description: "Управление ролями и разрешениями",
          onClick: () => setLocation("/team"),
          testId: "action-permissions"
        },
      ]
    },
    {
      category: "Системные настройки",
      actions: [
        {
          icon: Download,
          title: "Резервное копирование",
          description: "Создание резервной копии данных",
          onClick: () => alert("Функция резервного копирования будет реализована"),
          testId: "action-backup"
        },
        {
          icon: History,
          title: "Журнал событий",
          description: "Просмотр системных логов и событий",
          onClick: () => alert("Журнал событий будет реализован"),
          testId: "action-logs"
        },
        {
          icon: Shield,
          title: "Настройки безопасности",
          description: "Конфигурация параметров безопасности",
          onClick: () => setLocation("/settings"),
          testId: "action-security"
        },
      ]
    },
    {
      category: "Система",
      actions: [
        {
          icon: Database,
          title: "База данных",
          description: "Статус и обслуживание базы данных",
          onClick: () => alert("Управление БД будет реализовано"),
          testId: "action-database"
        },
        {
          icon: Activity,
          title: "Мониторинг",
          description: "Системные метрики и производительность", 
          onClick: () => alert("Мониторинг будет реализован"),
          testId: "action-monitoring"
        },
        {
          icon: SettingsIcon,
          title: "Конфигурация",
          description: "Общие настройки системы",
          onClick: () => setLocation("/settings"),
          testId: "action-config"
        },
      ]
    }
  ];

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Администрирование"
          subtitle="Управление системой и пользователями"
        />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold" data-testid="admin-title">Администрирование</h1>
            <p className="text-muted-foreground">Управление системой и пользователями</p>
          </div>

          {/* Admin Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="glass-card" data-testid="stat-card-users">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Пользователи</p>
                    <p className="text-2xl font-bold" data-testid="stat-users">
                      {adminStats.totalUsers}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card" data-testid="stat-card-projects">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Проекты</p>
                    <p className="text-2xl font-bold" data-testid="stat-projects">
                      {adminStats.totalProjects}
                    </p>
                  </div>
                  <Folder className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card" data-testid="stat-card-tasks">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Задачи</p>
                    <p className="text-2xl font-bold" data-testid="stat-tasks">
                      {adminStats.totalTasks}
                    </p>
                  </div>
                  <CheckSquare className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card" data-testid="stat-card-errors">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Системные ошибки</p>
                    <p className="text-2xl font-bold text-red-500" data-testid="stat-errors">
                      {adminStats.systemErrors}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Admin Actions */}
          <div className="space-y-8">
            {adminActions.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h2 className="text-lg font-semibold mb-4" data-testid={`section-${sectionIndex}`}>
                  {section.category}
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {section.actions.map((action, actionIndex) => {
                    const Icon = action.icon;
                    return (
                      <Card 
                        key={actionIndex}
                        className="glass-card hover:bg-accent/50 transition-colors cursor-pointer"
                        onClick={action.onClick}
                        data-testid={action.testId}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Icon className="w-6 h-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold mb-2">{action.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                {action.description}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* System Status */}
          <div className="mt-8">
            <Card className="glass-card" data-testid="system-status-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-green-500" />
                  Статус системы
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-2"></div>
                    <p className="text-sm font-medium">База данных</p>
                    <p className="text-xs text-muted-foreground">Подключена</p>
                  </div>
                  <div className="text-center">
                    <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-2"></div>
                    <p className="text-sm font-medium">API сервер</p>
                    <p className="text-xs text-muted-foreground">Работает</p>
                  </div>
                  <div className="text-center">
                    <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-2"></div>
                    <p className="text-sm font-medium">Веб приложение</p>
                    <p className="text-xs text-muted-foreground">Активно</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
