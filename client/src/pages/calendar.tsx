import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Filter, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"month" | "week" | "day" | "list">("month");

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  const { data: tasks = [] } = useQuery({
    queryKey: ["/api/tasks/calendar"],
    enabled: !!user,
  });

  const monthNames = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];

  const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = (firstDay.getDay() + 6) % 7; // Monday = 0

    const days = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startDay; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const getTasksForDay = (day: number) => {
    // This would filter tasks by date - placeholder for now
    return [];
  };

  const today = new Date();
  const isToday = (day: number) => {
    return day === today.getDate() && 
           currentDate.getMonth() === today.getMonth() && 
           currentDate.getFullYear() === today.getFullYear();
  };

  return (
    <div className="h-screen flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Календарь"
          subtitle="Планирование задач и управление временем"
        />
        
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold" data-testid="calendar-title">Календарь</h1>
              <p className="text-muted-foreground">Планирование задач и управление временем</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                data-testid="button-filters"
              >
                <Filter className="w-4 h-4 mr-1" />
                Фильтры
              </Button>
              <Button 
                className="btn-primary flex items-center space-x-2"
                data-testid="button-add-event"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить</span>
              </Button>
            </div>
          </div>

          {/* Calendar Controls */}
          <Card className="glass-card mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth("prev")}
                    data-testid="button-prev-month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <h2 className="text-xl font-semibold" data-testid="current-month">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigateMonth("next")}
                    data-testid="button-next-month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentDate(new Date())}
                    data-testid="button-today"
                  >
                    Сегодня
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  {(["month", "week", "day", "list"] as const).map((viewType) => (
                    <Button
                      key={viewType}
                      variant={view === viewType ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setView(viewType)}
                      className={view === viewType ? "btn-primary" : ""}
                      data-testid={`button-view-${viewType}`}
                    >
                      {viewType === "month" && "Месяц"}
                      {viewType === "week" && "Неделя"}
                      {viewType === "day" && "День"}
                      {viewType === "list" && "Список"}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
                {/* Week Headers */}
                {weekDays.map((day) => (
                  <div 
                    key={day}
                    className="bg-muted p-3 text-center text-sm font-medium"
                    data-testid={`weekday-${day}`}
                  >
                    {day}
                  </div>
                ))}

                {/* Calendar Days */}
                {getDaysInMonth().map((day, index) => (
                  <div
                    key={index}
                    className={cn(
                      "bg-card p-3 h-24 text-sm relative border-border",
                      day && "hover:bg-accent cursor-pointer",
                      day && isToday(day) && "bg-accent"
                    )}
                    data-testid={day ? `calendar-day-${day}` : `calendar-empty-${index}`}
                  >
                    {day && (
                      <>
                        <span className={cn(
                          "block",
                          isToday(day) && "font-semibold text-primary"
                        )}>
                          {day}
                        </span>
                        
                        {/* Tasks for this day */}
                        {getTasksForDay(day).map((task: any, taskIndex: number) => (
                          <div
                            key={taskIndex}
                            className="absolute bottom-1 left-1 right-1"
                          >
                            <div className="bg-primary text-primary-foreground text-xs p-1 rounded truncate">
                              {task.title}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
