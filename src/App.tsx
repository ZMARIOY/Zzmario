import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import type { TabType } from './components/Navbar';
import { TaskForm } from './components/TaskForm';
import { TaskFilters } from './components/TaskFilters';
import type { StatusFilter } from './components/TaskFilters';
import { TaskItem } from './components/TaskItem';
import { AnalyticsTab } from './components/AnalyticsTab';
import { CalendarTab } from './components/CalendarTab';
import { storageService } from './services/storage';
import type { Task, Category, Priority } from './services/storage';

import { Loader2, Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Login } from './components/Login';
import type { Session } from '@supabase/supabase-js';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');

  // Modal / Logout Message visual feedback
  const [logoutFeedback, setLogoutFeedback] = useState(false);

  // Monitorar autenticação do Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoadingSession(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoadingSession(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load initial data when user is authenticated
  useEffect(() => {
    if (!session) return;

    async function loadData() {
      setLoading(true);
      try {
        const loadedCategories = await storageService.getCategories();
        const loadedTasks = await storageService.getTasks();
        setCategories(loadedCategories);
        setTasks(loadedTasks);
      } catch (err) {
        console.error('Erro ao ler dados', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [session]);

  // Adicionar nova tarefa no Supabase e atualizar o estado local
  const handleAddTask = async (title: string, dueDate: string, priority: Priority, categoryId: string) => {
    const newTask = await storageService.addTask({
      title,
      completed: false,
      dueDate,
      priority,
      categoryId,
    });
    if (newTask) {
      setTasks(prev => [newTask, ...prev]);
    }
  };

  // Alternar o estado de conclusão de uma tarefa (optimistic update)
  const handleToggleComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const newCompleted = !task.completed;
    // Otimismo: atualiza a UI imediatamente
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: newCompleted } : t));
    // Persistência no Supabase
    const success = await storageService.toggleTask(id, newCompleted);
    // Reverter se falhar
    if (!success) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: task.completed } : t));
    }
  };

  // Excluir tarefa (optimistic update)
  const handleDeleteTask = async (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    // Otimismo: remove da UI imediatamente
    setTasks(prev => prev.filter(t => t.id !== id));
    // Persistência no Supabase
    const success = await storageService.deleteTask(id);
    // Reverter se falhar
    if (!success && taskToDelete) {
      setTasks(prev => [taskToDelete, ...prev]);
    }
  };

  // Real Logout Handler
  const handleLogout = async () => {
    setLogoutFeedback(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Erro ao fazer logout:', err);
    } finally {
      setTimeout(() => {
        setLogoutFeedback(false);
      }, 1500);
    }
  };

  // Filter logic
  const filteredTasks = tasks.filter(task => {
    // Search query filter
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'pending' && !task.completed) ||
      (statusFilter === 'completed' && task.completed);

    // Category filter
    const matchesCategory = selectedCategory === 'all' || task.categoryId === selectedCategory;

    // Priority filter
    const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  const pendingTasksCount = tasks.filter(t => !t.completed).length;

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-slate-50/50 bg-grid-pattern flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
        <p className="text-xs font-semibold text-slate-400">Verificando sessão...</p>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 bg-grid-pattern flex flex-col">
      {/* Navbar component */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        pendingCount={pendingTasksCount}
        userEmail={session.user?.email}
      />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-6 sm:py-8">
        
        {/* Logout Visual Dialog Overlay */}
        {logoutFeedback && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs animate-check">
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 max-w-sm text-center space-y-4 mx-4">
              <div className="h-12 w-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Sessão Encerrada</h3>
                <p className="text-xs font-semibold text-slate-400 mt-1">
                  Até logo! (Esta é uma demonstração do botão de sair do aplicativo).
                </p>
              </div>
              <button
                onClick={() => setLogoutFeedback(false)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 text-xs font-bold transition-all"
              >
                Voltar ao App
              </button>
            </div>
          </div>
        )}

        {/* Global Loading Spinner / Skeleton */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
            <p className="text-xs font-semibold text-slate-400">Carregando suas tarefas...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Header Greeting based on Tab */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5">
                  {activeTab === 'tasks' && 'Lista de Tarefas'}
                  {activeTab === 'analytics' && 'Dashboard de Produtividade'}
                  {activeTab === 'calendar' && 'Calendário Mensal'}
                  <Sparkles className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                </h2>
                <p className="text-xs font-semibold text-slate-400">
                  {activeTab === 'tasks' && 'Organize e acompanhe seus objetivos diários.'}
                  {activeTab === 'analytics' && 'Acompanhe suas estatísticas de conclusão.'}
                  {activeTab === 'calendar' && 'Planeje suas metas conforme as datas limite.'}
                </p>
              </div>
            </div>

            {/* Render Tab Contents */}
            {activeTab === 'tasks' && (
              <div className="space-y-6">
                {/* Form to add tasks */}
                <TaskForm categories={categories} onAddTask={handleAddTask} />

                {/* Filter and search bar */}
                <TaskFilters
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedPriority={selectedPriority}
                  setSelectedPriority={setSelectedPriority}
                  categories={categories}
                />

                {/* Tasks List */}
                <div className="space-y-3">
                  {filteredTasks.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center flex flex-col items-center justify-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center">
                        <Plus className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-700">Nenhuma tarefa encontrada</h4>
                        <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                          Tente mudar os filtros ou adicione uma nova tarefa acima para começar.
                        </p>
                      </div>
                    </div>
                  ) : (
                    filteredTasks.map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        category={categories.find(c => c.id === task.categoryId)}
                        onToggleComplete={handleToggleComplete}
                        onDeleteTask={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <AnalyticsTab tasks={tasks} categories={categories} />
            )}

            {activeTab === 'calendar' && (
              <CalendarTab tasks={tasks} categories={categories} />
            )}

          </div>
        )}

      </main>

      {/* Footer Details */}
      <footer className="w-full border-t border-slate-100 bg-white/60 py-4 text-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          © {new Date().getFullYear()} TaskFlow - Projetado para Alta Performance
        </p>
      </footer>
    </div>
  );
}

export default App;
