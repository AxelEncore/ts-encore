import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [settingsData, setSettingsData] = useState({
    emailNotifications: true,
    pushNotifications: false,
    theme: "dark",
    language: "ru",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name,
        email: user.email,
      });
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/users/${user.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Профиль обновлен",
        description: "Данные профиля успешно сохранены",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось обновить профиль",
        variant: "destructive",
      });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", "/api/auth/change-password", data),
    onSuccess: () => {
      toast({
        title: "Пароль изменен",
        description: "Пароль успешно изменен",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось изменить пароль",
        variant: "destructive",
      });
    },
  });

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileData);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Ошибка",
        description: "Пароли не совпадают",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Ошибка",
        description: "Пароль должен содержать не менее 6 символов",
        variant: "destructive",
      });
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  const handleSettingsSave = () => {
    // Save settings to localStorage for demo purposes
    localStorage.setItem("userSettings", JSON.stringify(settingsData));
    toast({
      title: "Настройки сохранены",
      description: "Ваши настройки успешно сохранены",
    });
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
  };

  const handleDeleteAccount = () => {
    if (confirm("Вы уверены, что хотите удалить свой аккаунт? Это действие необратимо.")) {
      // This would call delete account API
      toast({
        title: "Функция в разработке",
        description: "Удаление аккаунта будет реализовано в следующей версии",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Настройки"
          subtitle="Персональные настройки и конфигурация"
        />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold" data-testid="settings-title">Настройки</h1>
            <p className="text-muted-foreground">Персональные настройки и конфигурация</p>
          </div>

          <div className="space-y-6 max-w-2xl">
            {/* Profile Settings */}
            <Card className="glass-card" data-testid="profile-settings-card">
              <CardHeader>
                <CardTitle>Профиль</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSave} className="space-y-4" data-testid="form-profile">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="profile-name">Имя</Label>
                      <Input
                        id="profile-name"
                        value={profileData.name}
                        onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                        data-testid="input-profile-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profile-email">Email</Label>
                      <Input
                        id="profile-email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                        data-testid="input-profile-email"
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="btn-primary"
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending ? "Сохранение..." : "Сохранить профиль"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Password Change */}
            <Card className="glass-card" data-testid="password-settings-card">
              <CardHeader>
                <CardTitle>Изменить пароль</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4" data-testid="form-password">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Текущий пароль</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                      data-testid="input-current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Новый пароль</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      data-testid="input-new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Подтвердите пароль</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      data-testid="input-confirm-password"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="btn-primary"
                    disabled={changePasswordMutation.isPending}
                    data-testid="button-change-password"
                  >
                    {changePasswordMutation.isPending ? "Изменение..." : "Изменить пароль"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card className="glass-card" data-testid="notification-settings-card">
              <CardHeader>
                <CardTitle>Уведомления</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email уведомления</Label>
                    <p className="text-sm text-muted-foreground">Получать уведомления на email</p>
                  </div>
                  <Switch
                    checked={settingsData.emailNotifications}
                    onCheckedChange={(checked) => setSettingsData(prev => ({ ...prev, emailNotifications: checked }))}
                    data-testid="switch-email-notifications"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Push уведомления</Label>
                    <p className="text-sm text-muted-foreground">Получать push-уведомления в браузере</p>
                  </div>
                  <Switch
                    checked={settingsData.pushNotifications}
                    onCheckedChange={(checked) => setSettingsData(prev => ({ ...prev, pushNotifications: checked }))}
                    data-testid="switch-push-notifications"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Appearance Settings */}
            <Card className="glass-card" data-testid="appearance-settings-card">
              <CardHeader>
                <CardTitle>Внешний вид</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Тема</Label>
                  <Select 
                    value={settingsData.theme} 
                    onValueChange={(value) => setSettingsData(prev => ({ ...prev, theme: value }))}
                  >
                    <SelectTrigger data-testid="select-theme">
                      <SelectValue placeholder="Выберите тему" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Темная</SelectItem>
                      <SelectItem value="light">Светлая</SelectItem>
                      <SelectItem value="auto">Автоматически</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Язык</Label>
                  <Select 
                    value={settingsData.language} 
                    onValueChange={(value) => setSettingsData(prev => ({ ...prev, language: value }))}
                  >
                    <SelectTrigger data-testid="select-language">
                      <SelectValue placeholder="Выберите язык" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ru">Русский</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Save Settings Button */}
            <Button 
              onClick={handleSettingsSave}
              className="btn-primary"
              data-testid="button-save-settings"
            >
              Сохранить настройки
            </Button>

            <Separator />

            {/* Danger Zone */}
            <Card className="glass-card border-destructive/50" data-testid="danger-zone-card">
              <CardHeader>
                <CardTitle className="text-destructive">Опасная зона</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Выйти из аккаунта</Label>
                    <p className="text-sm text-muted-foreground">Завершить текущую сессию</p>
                  </div>
                  <Button 
                    variant="outline"
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    Выйти
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-destructive">Удалить аккаунт</Label>
                    <p className="text-sm text-muted-foreground">Полностью удалить ваш аккаунт и все данные</p>
                  </div>
                  <Button 
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    data-testid="button-delete-account"
                  >
                    Удалить аккаунт
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
