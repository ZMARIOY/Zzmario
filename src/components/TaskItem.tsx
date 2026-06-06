import { Calendar, Trash2, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import type { Task, Category } from '../services/storage';

interface TaskItemProps {
  task: Task;
  category?: Category;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  category,
  onToggleComplete,
  onDeleteTask,
}) => {
  
  // Format Date to a friendly string
  const formatFriendlyDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Check if task is overdue
  const isOverdue = !task.completed && new Date(task.dueDate) < new Date(new Date().toISOString().split('T')[0]);

  // Priority Styles
  const priorityStyles = {
    alta: {
      bg: 'bg-rose-50 border-rose-100 text-rose-700',
      label: 'Alta',
    },
    media: {
      bg: 'bg-amber-50 border-amber-100 text-amber-700',
      label: 'Média',
    },
    baixa: {
      bg: 'bg-emerald-50 border-emerald-100 text-emerald-700',
      label: 'Baixa',
    },
  };

  return (
    <div
      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-slate-100/80 shadow-xs transition-all duration-200 ${
        task.completed 
          ? 'opacity-60 bg-slate-50/50 scale-[0.99] border-slate-100' 
          : 'hover:shadow-sm hover:border-slate-200/60'
      }`}
    >
      
      {/* Left Area: Checkbox & Info */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        
        {/* Custom Animated Checkbox */}
        <button
          onClick={() => onToggleComplete(task.id)}
          className="mt-0.5 relative flex items-center justify-center h-5.5 w-5.5 shrink-0 rounded-full transition-all duration-150 active:scale-90 focus:outline-none"
          aria-label={task.completed ? "Marcar como pendente" : "Marcar como concluída"}
        >
          {task.completed ? (
            <div className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-indigo-600 text-white animate-check">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          ) : (
            <div className="flex h-5.5 w-5.5 items-center justify-center rounded-full border-2 border-slate-300 bg-white hover:border-indigo-500 hover:bg-indigo-50/20">
              <Circle className="h-4 w-4 text-transparent" />
            </div>
          )}
        </button>

        {/* Task Title & Details */}
        <div className="flex-1 min-w-0">
          <h3
            className={`text-sm sm:text-base font-bold text-slate-800 tracking-tight transition-all duration-200 truncate ${
              task.completed ? 'line-through text-slate-400 font-medium' : ''
            }`}
          >
            {task.title}
          </h3>

          {/* Metadata Row (Tags & Date) */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            
            {/* Category Tag */}
            {category && (
              <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border ${category.bgClass}`}>
                {category.name}
              </span>
            )}

            {/* Priority Tag */}
            <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border ${priorityStyles[task.priority].bg}`}>
              {priorityStyles[task.priority].label}
            </span>

            {/* Expiry / Due Date Tag */}
            {task.dueDate && (
              <span 
                className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md border ${
                  isOverdue 
                    ? 'bg-rose-50 border-rose-100 text-rose-600 font-bold' 
                    : 'bg-slate-50 border-slate-100 text-slate-500'
                }`}
              >
                {isOverdue ? <AlertCircle className="h-3 w-3 shrink-0" /> : <Calendar className="h-3 w-3 shrink-0" />}
                <span>{formatFriendlyDate(task.dueDate)}</span>
                {isOverdue && <span className="ml-0.5 text-[9px] uppercase font-extrabold tracking-wider">Atrasada</span>}
              </span>
            )}

          </div>

        </div>

      </div>

      {/* Right Area: Delete Action */}
      <div className="flex items-center justify-end sm:justify-start shrink-0 border-t sm:border-t-0 border-slate-50 pt-2 sm:pt-0">
        <button
          onClick={() => onDeleteTask(task.id)}
          className="flex h-8.5 w-8.5 items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 transition-all duration-150 active:scale-95 focus:outline-none"
          title="Excluir Tarefa"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
};
