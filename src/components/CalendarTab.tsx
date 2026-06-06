import { useState } from 'react';
import type { Task, Category } from '../services/storage';
import { ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';

interface CalendarTabProps {
  tasks: Task[];
  categories: Category[];
}

export const CalendarTab: React.FC<CalendarTabProps> = ({ tasks, categories }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // Month Names in Portuguese
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  // Days of the week header
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  // Days in month calculation
  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  // First day of month (0 = Sunday, 1 = Monday...)
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  // Navigate to previous month
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  // Navigate to next month
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar days
  const calendarDays: (Date | null)[] = [];
  
  // Empty spaces for previous month's overhang
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(new Date(year, month, d));
  }

  // Get tasks for a specific date (formatted YYYY-MM-DD)
  const getTasksForDate = (date: Date) => {
    const formatted = date.toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === formatted);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
      
      {/* Calendar Header with Controls */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">
            {monthNames[month]} de {year}
          </h2>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-0.5">Prazo das Tarefas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrevMonth}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all text-slate-600 focus:outline-none"
            title="Mês Anterior"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={handleNextMonth}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100 transition-all text-slate-600 focus:outline-none"
            title="Próximo Mês"
          >
            <ChevronRight className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Week Days Header Row */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">
        {weekDays.map(wd => (
          <div key={wd} className="py-2">{wd}</div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((day, idx) => {
          if (!day) {
            return (
              <div
                key={`empty-${idx}`}
                className="aspect-square bg-slate-50/30 rounded-xl border border-dashed border-slate-100"
              />
            );
          }

          const dayTasks = getTasksForDate(day);
          const isToday = new Date().toISOString().split('T')[0] === day.toISOString().split('T')[0];

          return (
            <div
              key={`day-${day.getDate()}`}
              className={`flex flex-col justify-between aspect-square p-1.5 sm:p-2 bg-slate-50/50 rounded-xl border transition-all ${
                isToday
                  ? 'bg-indigo-50/30 border-indigo-400/80 shadow-xs shadow-indigo-100/50'
                  : 'border-slate-100/80 hover:bg-white hover:border-slate-200'
              }`}
            >
              {/* Day Number */}
              <span
                className={`h-6 w-6 flex items-center justify-center text-xs font-bold rounded-lg ${
                  isToday
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-700'
                }`}
              >
                {day.getDate()}
              </span>

              {/* Tasks Indicators in the cell */}
              <div className="flex flex-col gap-1 mt-1 max-h-12 overflow-y-auto overflow-x-hidden scrollbar-none">
                {dayTasks.map(task => {
                  const cat = categories.find(c => c.id === task.categoryId);
                  
                  return (
                    <div
                      key={task.id}
                      title={`${task.completed ? 'Concluída: ' : ''}${task.title}`}
                      className={`flex items-center gap-1 p-0.5 sm:p-1 text-[9px] font-bold rounded-sm border truncate leading-none ${
                        task.completed
                          ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                          : cat 
                            ? cat.bgClass 
                            : 'bg-indigo-50 border-indigo-100 text-indigo-700'
                      }`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                      ) : task.priority === 'alta' ? (
                        <AlertCircle className="h-2.5 w-2.5 text-rose-500 shrink-0" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
                      )}
                      <span className="truncate">{task.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
