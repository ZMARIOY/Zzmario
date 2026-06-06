import { supabase } from '../lib/supabase';

export type Priority = 'alta' | 'media' | 'baixa';

export interface Category {
  id: string;
  name: string;
  color: string;
  bgClass: string;
  textClass: string;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
  priority: Priority;
  categoryId: string;
  createdAt: string;
}

// ─── Tipo interno do banco (snake_case) ───────────────────────────────────────

interface DbCategory {
  id: string;
  name: string;
  color: string;
  bg_class: string;
  text_class: string;
  created_at: string;
}

interface DbTask {
  id: string;
  title: string;
  completed: boolean;
  due_date: string;
  priority: string;
  category_id: string;
  created_at: string;
}

// ─── Conversores snake_case ↔ camelCase ───────────────────────────────────────

function dbToCategory(db: DbCategory): Category {
  return {
    id: db.id,
    name: db.name,
    color: db.color,
    bgClass: db.bg_class,
    textClass: db.text_class,
  };
}

function dbToTask(db: DbTask): Task {
  return {
    id: db.id,
    title: db.title,
    completed: db.completed,
    dueDate: db.due_date,
    priority: db.priority as Priority,
    categoryId: db.category_id,
    createdAt: db.created_at,
  };
}

// ─── Serviço de dados ─────────────────────────────────────────────────────────

export const storageService = {
  
  // Buscar todas as tarefas ordenadas pela data de criação (mais recentes primeiro)
  async getTasks(): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar tarefas:', error.message);
      return [];
    }

    return (data as DbTask[]).map(dbToTask);
  },

  // Adicionar uma nova tarefa
  async addTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task | null> {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        title: task.title,
        completed: task.completed,
        due_date: task.dueDate,
        priority: task.priority,
        category_id: task.categoryId,
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao adicionar tarefa:', error.message);
      return null;
    }

    return dbToTask(data as DbTask);
  },

  // Atualizar o estado de conclusão de uma tarefa
  async toggleTask(id: string, completed: boolean): Promise<boolean> {
    const { error } = await supabase
      .from('tasks')
      .update({ completed })
      .eq('id', id);

    if (error) {
      console.error('Erro ao atualizar tarefa:', error.message);
      return false;
    }

    return true;
  },

  // Excluir uma tarefa
  async deleteTask(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir tarefa:', error.message);
      return false;
    }

    return true;
  },

  // Buscar todas as categorias
  async getCategories(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Erro ao buscar categorias:', error.message);
      return [];
    }

    return (data as DbCategory[]).map(dbToCategory);
  },

  // Adicionar uma nova categoria
  async addCategory(category: Omit<Category, 'id'>): Promise<Category | null> {
    const { data, error } = await supabase
      .from('categories')
      .insert({
        name: category.name,
        color: category.color,
        bg_class: category.bgClass,
        text_class: category.textClass,
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao adicionar categoria:', error.message);
      return null;
    }

    return dbToCategory(data as DbCategory);
  },
};
