import type { Task, Category } from '../services/storage';
import { CheckCircle2, Circle, Activity, AlertCircle, Percent } from 'lucide-react';

interface AnalyticsTabProps {
  tasks: Task[];
  categories: Category[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ tasks, categories }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Overdue count
  const todayStr = new Date().toISOString().split('T')[0];
  const overdue = tasks.filter(t => !t.completed && t.dueDate < todayStr).length;

  // Calculate tasks per Category
  const categoryStats = categories.map(cat => {
    const catTasks = tasks.filter(t => t.categoryId === cat.id);
    const catTotal = catTasks.length;
    const catCompleted = catTasks.filter(t => t.completed).length;
    const percent = total > 0 ? Math.round((catTotal / total) * 100) : 0;
    return {
      ...cat,
      total: catTotal,
      completed: catCompleted,
      percent
    };
  }).sort((a, b) => b.total - a.total);

  // Calculate tasks per Priority
  const priorities: ('alta' | 'media' | 'baixa')[] = ['alta', 'media', 'baixa'];
  const priorityLabels = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
  const priorityColors = {
    alta: 'bg-rose-500',
    media: 'bg-amber-500',
    baixa: 'bg-emerald-500'
  };
  const priorityBg = {
    alta: 'bg-rose-50',
    media: 'bg-amber-50',
    baixa: 'bg-emerald-50'
  };
  const priorityText = {
    alta: 'text-rose-700',
    media: 'text-amber-700',
    baixa: 'text-emerald-700'
  };

  const priorityStats = priorities.map(pr => {
    const priTasks = tasks.filter(t => t.priority === pr);
    const priTotal = priTasks.length;
    const percent = total > 0 ? Math.round((priTotal / total) * 100) : 0;
    return {
      id: pr,
      name: priorityLabels[pr],
      total: priTotal,
      percent,
      color: priorityColors[pr],
      bg: priorityBg[pr],
      text: priorityText[pr]
    };
  });

  return (
    <div className="space-y-6">
      
      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Tasks Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total de Tarefas</p>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-800">{total}</h4>
          </div>
        </div>

        {/* Completed Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Concluídas</p>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-800">{completed}</h4>
          </div>
        </div>

        {/* Pending Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex items-center gap-3">
          <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <Circle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pendentes</p>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-800">{pending}</h4>
          </div>
        </div>

        {/* Overdue Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-xs flex items-center gap-3">
          <div className={`h-10 w-10 flex items-center justify-center rounded-xl shrink-0 ${overdue > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'}`}>
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Atrasadas</p>
            <h4 className={`text-xl sm:text-2xl font-extrabold ${overdue > 0 ? 'text-rose-600' : 'text-slate-800'}`}>{overdue}</h4>
          </div>
        </div>

      </div>

      {/* Completion Rate Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-3xl p-5 sm:p-6 text-white shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold">Taxa de Conclusão de Tarefas</h3>
            <p className="text-indigo-100 text-xs font-medium">Continue assim! Sua produtividade está excelente.</p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xs border border-white/10">
            <Percent className="h-5 w-5 text-indigo-100" />
            <span className="text-3xl font-extrabold tracking-tight">{completionRate}%</span>
          </div>
        </div>
        {/* Subtle Background Glow Vector */}
        <div className="absolute right-0 top-0 h-40 w-40 bg-white/5 rounded-full -translate-y-12 translate-x-12 blur-2xl"></div>
      </div>

      {/* Charts / Progress distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Category distribution */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Distribuição por Categoria</h3>
          <div className="space-y-4">
            {total === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Nenhuma tarefa cadastrada</p>
            ) : (
              categoryStats.map(cat => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${cat.bgClass.split(' ')[0]}`}></span>
                      {cat.name}
                    </span>
                    <span>{cat.total} {cat.total === 1 ? 'tarefa' : 'tarefas'} ({cat.percent}%)</span>
                  </div>
                  {/* Progress bar container */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${cat.percent}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${cat.bgClass.split(' ')[0].replace('-50', '-500')}`}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Priority distribution */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4 tracking-tight">Distribuição por Prioridade</h3>
          <div className="space-y-4">
            {total === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Nenhuma tarefa cadastrada</p>
            ) : (
              priorityStats.map(pri => (
                <div key={pri.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${pri.color}`}></span>
                      {pri.name}
                    </span>
                    <span>{pri.total} {pri.total === 1 ? 'tarefa' : 'tarefas'} ({pri.percent}%)</span>
                  </div>
                  {/* Progress bar container */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pri.percent}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${pri.color}`}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
