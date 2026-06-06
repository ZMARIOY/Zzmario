import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Mail, Lock, Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LoginProps {
  onAuthSuccess?: () => void;
}

export function Login({ onAuthSuccess }: LoginProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });

        if (signUpError) throw signUpError;

        // Caso o Supabase exija confirmação de e-mail por padrão
        if (data.user && data.session === null) {
          setSuccessMessage('Cadastro realizado! Verifique seu e-mail para confirmar a conta antes de fazer o login.');
        } else {
          setSuccessMessage('Cadastro realizado com sucesso!');
          if (onAuthSuccess) onAuthSuccess();
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        
        if (onAuthSuccess) onAuthSuccess();
      }
    } catch (err: any) {
      console.error('Erro na autenticação:', err);
      // Traduzindo erros comuns do Supabase para Português
      let message = err.message || 'Ocorreu um erro inesperado.';
      if (message.includes('Invalid login credentials')) {
        message = 'E-mail ou senha inválidos. Verifique suas credenciais.';
      } else if (message.includes('User already registered')) {
        message = 'Este e-mail já está cadastrado. Tente fazer o login.';
      } else if (message.includes('Email validation is required')) {
        message = 'Você precisa confirmar seu e-mail antes de fazer o login.';
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 bg-grid-pattern flex flex-col items-center justify-center p-4">
      {/* Container Principal */}
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-xl p-8 relative overflow-hidden transition-all duration-300">
        
        {/* Detalhe Decorativo de Gradiente Superior */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

        {/* Cabeçalho */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 items-center justify-center mb-4 shadow-inner">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {isSignUp ? 'Criar Nova Conta' : 'Bem-vindo ao TaskFlow'}
          </h2>
          <p className="text-xs font-semibold text-slate-400 mt-1">
            {isSignUp 
              ? 'Cadastre-se para começar a gerenciar suas tarefas.' 
              : 'Faça login para gerenciar suas tarefas com alta performance.'}
          </p>
        </div>

        {/* Mensagens de Alerta (Erro ou Sucesso) */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex items-start gap-3 text-xs animate-shake">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Erro:</span> {error}
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl flex items-start gap-3 text-xs">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Sucesso!</span> {successMessage}
            </div>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4.5">
          {/* E-mail */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="email">
              Endereço de E-mail
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                id="email"
                type="email"
                placeholder="nome@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 text-xs font-semibold focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all disabled:opacity-60"
                required
              />
            </div>
          </div>

          {/* Senha */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block" htmlFor="password">
              Senha
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                id="password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="block w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 text-xs font-semibold focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all disabled:opacity-60"
                required
              />
            </div>
          </div>

          {/* Botão de Envio */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md shadow-indigo-100 hover:shadow-lg hover:shadow-indigo-100/50 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processando...</span>
              </>
            ) : (
              <span>{isSignUp ? 'Cadastrar e Entrar' : 'Entrar no TaskFlow'}</span>
            )}
          </button>
        </form>

        {/* Alternância Login / Cadastro */}
        <div className="mt-6 pt-6 border-t border-slate-100 text-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
              setSuccessMessage(null);
            }}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-500 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSignUp ? 'Já possui uma conta? Entre aqui' : 'Não tem uma conta? Cadastre-se'}
          </button>
        </div>
      </div>

      {/* Rodapé do Login */}
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-6">
        © {new Date().getFullYear()} TaskFlow - Segurança Garantida
      </p>
    </div>
  );
}
