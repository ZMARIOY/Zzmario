import React from 'react';
import { CheckSquare, BarChart3, Calendar, LogOut, CheckCircle2 } from 'lucide-react';

export type TabType = 'tasks' | 'analytics' | 'calendar';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onLogout: () => void;
  pendingCount: number;
  userEmail?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onLogout, pendingCount, userEmail }) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo Section */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-600 shadow-sm shadow-indigo-200">
            <CheckCircle2 className="h-5.5 w-5.5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">TaskFlow</h1>
            <span className="text-[10px] font-medium text-indigo-600 uppercase tracking-widest">Coopstar</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 bg-slate-100/70 p-1.5 rounded-xl">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'tasks'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CheckSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Tarefas</span>
            {pendingCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-100 px-1 text-[11px] font-semibold text-indigo-700">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'analytics'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Análises</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'calendar'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Calendário</span>
          </button>
        </nav>

        {/* User Info & Logout Button */}
        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="hidden md:inline-block text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1">
              {userEmail}
            </span>
          )}
          <button
            onClick={onLogout}
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50/50 hover:bg-rose-50 border border-rose-100/50 transition-all duration-200 active:scale-95"
          >
            <LogOut className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            <span>Sair</span>
          </button>
        </div>

      </div>
    </header>
  );
};
