import { useState } from 'react';
import { PlusCircle, Calendar as CalendarIcon, Tag, AlertTriangle } from 'lucide-react';
import type { Category, Priority } from '../services/storage';

interface TaskFormProps {
  categories: Category[];
  onAddTask: (title: string, dueDate: string, priority: Priority, categoryId: string) => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ categories, onAddTask }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('media');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '1');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Default to today if date is empty
    const finalDate = dueDate || new Date().toISOString().split('T')[0];

    onAddTask(title, finalDate, priority, categoryId);
    setTitle('');
    setDueDate('');
    setPriority('media');
    setIsExpanded(false);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-4 sm:p-5 transition-all duration-300 hover:shadow-md">
      <form onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          
          {/* Main Title Input */}
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="O que você precisa fazer hoje?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setIsExpanded(true)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
              required
            />
            <button
              type="submit"
              disabled={!title.trim()}
              className="absolute right-2 p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 disabled:scale-100 transition-all duration-150"
              title="Adicionar Tarefa"
            >
              <PlusCircle className="h-5 w-5" />
            </button>
          </div>

          {/* Collapsible Details Panel (Expands when title is focused or has content) */}
          {isExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 animate-check border-t border-slate-50">
              
              {/* Category Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Tag className="h-3 w-3" /> Categoria
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:bg-white focus:border-indigo-400 transition-all"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Prioridade
                </label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 p-0.5 rounded-xl border border-slate-100">
                  {(['baixa', 'media', 'alta'] as Priority[]).map((pr) => {
                    const activeColors = {
                      baixa: 'bg-emerald-500 text-white shadow-xs',
                      media: 'bg-amber-500 text-white shadow-xs',
                      alta: 'bg-rose-500 text-white shadow-xs',
                    };
                    const inactiveColors = 'text-slate-600 hover:text-slate-900';
                    return (
                      <button
                        key={pr}
                        type="button"
                        onClick={() => setPriority(pr)}
                        className={`py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
                          priority === pr ? activeColors[pr] : inactiveColors
                        }`}
                      >
                        {pr === 'media' ? 'Média' : pr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Due Date Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <CalendarIcon className="h-3 w-3" /> Data de Conclusão
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:bg-white focus:border-indigo-400 transition-all"
                />
              </div>

            </div>
          )}

        </div>
      </form>
    </div>
  );
};
