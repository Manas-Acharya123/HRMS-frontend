import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  status: string;
  assignee?: string;
}

interface TaskCalendarProps {
  tasks: Task[];
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Government holidays for 2026 (India)
const HOLIDAYS_2026: { [key: string]: string } = {
  "2026-01-26": "Republic Day",
  "2026-03-14": "Holi",
  "2026-04-02": "Ram Navami",
  "2026-04-10": "Good Friday",
  "2026-05-01": "May Day",
  "2026-08-15": "Independence Day",
  "2026-08-31": "Janmashtami",
  "2026-10-02": "Gandhi Jayanti",
  "2026-10-19": "Dussehra",
  "2026-11-08": "Diwali",
  "2026-12-25": "Christmas",
};

export function TaskCalendar({ tasks }: TaskCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getTasksForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return tasks.filter(task => task.dueDate?.startsWith(dateStr));
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear();
  };

  const isWeekend = (day: number) => {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    return dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  };

  const getHoliday = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return HOLIDAYS_2026[dateStr];
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "HIGH": return "bg-red-500";
      case "MEDIUM": return "bg-yellow-500";
      case "LOW": return "bg-green-500";
      default: return "bg-blue-500";
    }
  };

  const calendarDays = [];

  // Empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="calendar-day empty" />);
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayTasks = getTasksForDate(day);
    const isCurrentDay = isToday(day);
    const isWeekendDay = isWeekend(day);
    const holiday = getHoliday(day);

    calendarDays.push(
      <div
        key={day}
        onClick={() => setSelectedDate(new Date(year, month, day))}
        className={`calendar-day 
          ${isCurrentDay ? 'today' : ''} 
          ${isWeekendDay ? 'weekend' : ''}
          ${holiday ? 'holiday' : ''}
          ${dayTasks.length > 0 ? 'has-tasks' : ''}`}
        title={holiday || ''}
      >
        <span className="day-number">{day}</span>
        {holiday && (
          <span className="holiday-label">{holiday}</span>
        )}
        {dayTasks.length > 0 && (
          <div className="task-indicators">
            {dayTasks.slice(0, 3).map((task, idx) => (
              <div
                key={task.id}
                className={`task-dot ${getPriorityColor(task.priority)}`}
                title={task.title}
              />
            ))}
            {dayTasks.length > 3 && (
              <span className="more-tasks">+{dayTasks.length - 3}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate.getDate()) : [];

  return (
    <div className="task-calendar-container">
      <style>{`
        .task-calendar-container {
          --primary-color: #0000cc;
          --accent-color: #ef4444;
          --bg-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          --weekend-bg: #fef3c7;
          --holiday-bg: #fee2e2;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: var(--bg-gradient);
          border-radius: 1rem;
          color: white;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
        }

        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .calendar-day-header {
          text-align: center;
          font-weight: 600;
          color: #6b7280;
          padding: 0.75rem;
          font-size: 0.875rem;
        }

        .calendar-day-header:first-child,
        .calendar-day-header:last-child {
          color: #dc2626;
          font-weight: 700;
        }

        .calendar-day {
          aspect-ratio: 1;
          border: 2px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 0.5rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          background: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
        }

        .calendar-day:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(0, 0, 204, 0.15);
          border-color: var(--primary-color);
        }

        .calendar-day.empty {
          background: #f9fafb;
          border-color: transparent;
          cursor: default;
        }

        .calendar-day.empty:hover {
          transform: none;
          box-shadow: none;
        }

        .calendar-day.weekend {
          background: var(--weekend-bg);
          border-color: #fbbf24;
        }

        .calendar-day.weekend .day-number {
          color: #d97706;
        }

        .calendar-day.holiday {
          background: linear-gradient(135deg, #fecaca 0%, #fca5a5 100%);
          border: 2px solid #dc2626;
          animation: holidayPulse 2s infinite;
        }

        .calendar-day.holiday .day-number {
          color: #dc2626;
          font-weight: bold;
        }

        @keyframes holidayPulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(220, 38, 38, 0);
          }
        }

        .calendar-day.today {
          background: white;
          border: 3px solid #3b82f6;
          color: #1e3a8a;
          font-weight: 900;
          animation: pulse 2s infinite;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
          transform: scale(1.05);
        }

        .calendar-day.today .day-number {
          color: #1e3a8a;
          font-size: 1.5rem;
          font-weight: 900;
          text-shadow: none;
        }

        .calendar-day.has-tasks {
          background: linear-gradient(to bottom, white 60%, #eff6ff 100%);
        }

        .calendar-day.weekend.has-tasks {
          background: linear-gradient(to bottom, var(--weekend-bg) 60%, #fef3c7 100%);
        }

        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
          }
          50% {
            box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
          }
        }

        .day-number {
          font-size: 1rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.25rem;
        }

        .holiday-label {
          font-size: 0.6rem;
          color: #991b1b;
          font-weight: 600;
          text-align: center;
          line-height: 1.1;
          margin-top: 0.125rem;
          display: block;
        }

        .task-indicators {
          display: flex;
          gap: 0.25rem;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          margin-top: auto;
        }

        .task-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          animation: fadeIn 0.3s ease-in;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .more-tasks {
          font-size: 0.65rem;
          color: #6b7280;
          font-weight: 600;
        }

        .month-selector {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .month-title {
          font-size: 1.5rem;
          font-weight: bold;
          min-width: 200px;
          text-align: center;
        }

        @media (max-width: 768px) {
          .calendar-grid {
            gap: 0.5rem;
          }
          
          .calendar-day {
            padding: 0.25rem;
          }
          
          .day-number {
            font-size: 0.875rem;
          }

          .holiday-label {
            font-size: 0.5rem;
          }

          .month-title {
            font-size: 1.25rem;
            min-width: 150px;
          }
        }
      `}</style>

      <Card className="border-none shadow-2xl">
        <CardHeader className="calendar-header">
          <div className="month-selector">
            <Button
              variant="ghost"
              size="icon"
              onClick={previousMonth}
              className="text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>

            <div className="month-title">
              {MONTHS[month]} {year}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={nextMonth}
              className="text-white hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>

          <Button
            onClick={goToToday}
            className="bg-white text-purple-600 hover:bg-white/90"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            Today
          </Button>
        </CardHeader>

        <CardContent className="p-6">
          <div className="calendar-grid">
            {DAYS.map((day, index) => (
              <div
                key={day}
                className="calendar-day-header"
                style={{
                  color: index === 0 || index === 6 ? '#dc2626' : '#6b7280'
                }}
              >
                {day}
              </div>
            ))}
            {calendarDays}
          </div>

          {selectedDate && selectedDateTasks.length > 0 && (
            <Card className="mt-6 border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-purple-600" />
                  Tasks for {selectedDate.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {selectedDateTasks.map(task => (
                    <div
                      key={task.id}
                      className="p-3 bg-white rounded-lg border-l-4 hover:shadow-md transition-shadow"
                      style={{
                        borderLeftColor:
                          task.priority === "HIGH" ? "#ef4444" :
                            task.priority === "MEDIUM" ? "#f59e0b" : "#10b981"
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{task.title}</h4>
                          {task.assignee && (
                            <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              Assigned to: <span className="font-medium">{task.assignee}</span>
                            </p>
                          )}
                          <div className="flex gap-2 mt-2">
                            <Badge variant={task.status === "DONE" ? "default" : "secondary"}>
                              {task.status}
                            </Badge>
                            <Badge
                              className={
                                task.priority === "HIGH" ? "bg-red-100 text-red-700" :
                                  task.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" :
                                    "bg-green-100 text-green-700"
                              }
                            >
                              {task.priority}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
