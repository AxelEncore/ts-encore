import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function TeamPage() {
  const { user, hasRole } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMemberData, setNewMemberData] = useState({
    email: "",
    name: "",
    password: "",
    role: "user"
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  }) as { data: any[] };

  const { data: teamMembers = [] } = useQuery({
    queryKey: ["/api/team/members"],
    enabled: hasRole(["admin", "manager"]),
  }) as { data: any[] };

  const createUserMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/auth/register", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team/members"] });
      toast({
        title: "Участник добавлен",
        description: "Новый участник успешно добавлен в команду",
      });
      setIsAddMemberOpen(false);
      setNewMemberData({ email: "", name: "", password: "", role: "user" });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось добавить участника",
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => apiRequest("DELETE", `/api/users/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/team/members"] });
      toast({
        title: "Участник удален",
        description: "Участник успешно удален из команды",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось удалить участника",
        variant: "destructive",
      });
    },
  });

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberData.email || !newMemberData.name || !newMemberData.password) {
      toast({
        title: "Ошибка",
        description: "Заполните все обязательные поля",
        variant: "destructive",
      });
      return;
    }
    createUserMutation.mutate(newMemberData);
  };

  const handleDeleteMember = (userId: string) => {
    if (userId === user.id) {
      toast({
        title: "Ошибка", 
        description: "Вы не можете удалить себя",
        variant: "destructive",
      });
      return;
    }
    if (confirm("Вы уверены, что хотите удалить этого участника?")) {
      deleteUserMutation.mutate(userId);
    }
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500 text-white";
      case "manager":
        return "bg-blue-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Админ";
      case "manager":
        return "Менеджер";
      default:
        return "Пользователь";
    }
  };

  // Mock data for demonstration - in real app this would come from API
  const mockTeamMembers = [
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      projectsCount: projects.length,
      tasksCount: 0,
    },
  ];

  const displayMembers = teamMembers.length > 0 ? teamMembers : mockTeamMembers;

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Команда"
          subtitle="Управление участниками проекта"
        />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold" data-testid="team-title">Команда</h1>
              <p className="text-muted-foreground">Управление участниками проекта</p>
            </div>
            {hasRole(["admin", "manager"]) && (
              <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
                <DialogTrigger asChild>
                  <Button 
                    className="btn-primary flex items-center space-x-2"
                    data-testid="button-add-member"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Добавить участника</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="glass-card">
                  <DialogHeader>
                    <DialogTitle>Добавить участника</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddMember} className="space-y-4" data-testid="form-add-member">
                    <div className="space-y-2">
                      <Label htmlFor="member-name">Имя</Label>
                      <Input
                        id="member-name"
                        value={newMemberData.name}
                        onChange={(e) => setNewMemberData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Введите имя участника"
                        required
                        data-testid="input-member-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-email">Email</Label>
                      <Input
                        id="member-email"
                        type="email"
                        value={newMemberData.email}
                        onChange={(e) => setNewMemberData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="Введите email участника"
                        required
                        data-testid="input-member-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="member-password">Пароль</Label>
                      <Input
                        id="member-password"
                        type="password"
                        value={newMemberData.password}
                        onChange={(e) => setNewMemberData(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="Создайте пароль"
                        required
                        data-testid="input-member-password"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Роль</Label>
                      <Select 
                        value={newMemberData.role} 
                        onValueChange={(value) => setNewMemberData(prev => ({ ...prev, role: value }))}
                      >
                        <SelectTrigger data-testid="select-member-role">
                          <SelectValue placeholder="Выберите роль" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">Пользователь</SelectItem>
                          {hasRole(["admin"]) && <SelectItem value="manager">Менеджер</SelectItem>}
                          {hasRole(["admin"]) && <SelectItem value="admin">Администратор</SelectItem>}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex space-x-4">
                      <Button 
                        type="submit" 
                        className="flex-1 btn-primary"
                        disabled={createUserMutation.isPending}
                        data-testid="button-save-member"
                      >
                        {createUserMutation.isPending ? "Добавление..." : "Добавить"}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsAddMemberOpen(false)}
                        data-testid="button-cancel-member"
                      >
                        Отмена
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Team Members */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayMembers.map((member: any) => (
              <Card key={member.id} className="glass-card" data-testid={`member-card-${member.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                        {getUserInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-semibold" data-testid={`member-name-${member.id}`}>
                        {member.name}
                      </h3>
                      <p className="text-sm text-muted-foreground" data-testid={`member-email-${member.id}`}>
                        {member.email}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Роль:</span>
                      <Badge className={getRoleBadgeColor(member.role)} data-testid={`member-role-${member.id}`}>
                        {getRoleLabel(member.role)}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Проектов:</span>
                      <span className="text-sm" data-testid={`member-projects-${member.id}`}>
                        {member.projectsCount || 0}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Задач:</span>
                      <span className="text-sm" data-testid={`member-tasks-${member.id}`}>
                        {member.tasksCount || 0}
                      </span>
                    </div>
                  </div>
                  
                  {hasRole(["admin", "manager"]) && member.id !== user.id && (
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        data-testid={`button-edit-member-${member.id}`}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Редактировать
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteMember(member.id)}
                        data-testid={`button-delete-member-${member.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Add Member Card - Only for admins/managers */}
            {hasRole(["admin", "manager"]) && (
              <Card 
                className="glass-card border-2 border-dashed border-muted hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => setIsAddMemberOpen(true)}
                data-testid="card-add-member"
              >
                <CardContent className="p-6">
                  <div className="text-center py-8">
                    <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold mb-2">Добавить участника</h3>
                    <p className="text-sm text-muted-foreground">
                      Пригласить нового участника в команду
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
