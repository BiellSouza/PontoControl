import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react";

import { supabase } from "../services/supabase";

function Register() {
  const navigate = useNavigate();

  const [modo, setModo] = useState("login");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErro("");
    setMensagem("");

    if (!email.trim() || !senha) {
      setErro("Preencha seu e-mail e sua senha.");
      return;
    }

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);

    try {
      if (modo === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: senha,
        });

        if (error) throw error;

        navigate("/", { replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: senha,
        });

        if (error) throw error;

        if (data.session) {
          navigate("/", { replace: true });
        } else {
          setMensagem(
            "Cadastro realizado! Verifique seu e-mail para confirmar sua conta antes de entrar.",
          );
        }
      }
    } catch (error) {
      console.error("Erro na autenticação:", error);

      if (error.message?.toLowerCase().includes("invalid login")) {
        setErro("E-mail ou senha incorretos.");
      } else if (error.message?.toLowerCase().includes("already registered")) {
        setErro("Este e-mail já possui uma conta.");
      } else {
        setErro(error.message || "Não foi possível realizar a operação.");
      }
    } finally {
      setLoading(false);
    }
  };

  const alternarModo = () => {
    setModo((atual) => (atual === "login" ? "cadastro" : "login"));
    setErro("");
    setMensagem("");
  };

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl min-h-[600px] bg-white rounded-3xl shadow-xl overflow-hidden grid lg:grid-cols-2">
        {/* Lado visual */}
        <section className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 p-10 text-white">
          <div className="absolute -top-24 -right-20 size-80 rounded-full bg-blue-400/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 size-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="bg-white/15 border border-white/20 rounded-xl p-3">
              <Clock className="size-7" />
            </div>

            <div>
              <h1 className="font-bold text-xl">
                Ponto<span className="text-blue-300">Control</span>
              </h1>
              <p className="text-blue-200 text-xs">Gestão de jornada</p>
            </div>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-5 mb-8 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-blue-200 text-xs">CONTROLE DE JORNADA</p>
                  <h2 className="text-lg font-semibold mt-1">
                    Sua rotina organizada
                  </h2>
                </div>

                <CalendarCheck className="size-8 text-blue-200" />
              </div>

              <div className="space-y-4">
                {[
                  ["08:00", "Entrada", "bg-green-400"],
                  ["10:00", "Lanche da manhã", "bg-blue-300"],
                  ["12:00", "Almoço", "bg-blue-300"],
                  ["17:00", "Saída", "bg-green-400"],
                ].map(([hora, nome, cor]) => (
                  <div key={nome} className="flex items-center gap-3">
                    <div className={`size-2 rounded-full ${cor}`} />
                    <span className="text-sm text-blue-100 flex-1">{nome}</span>
                    <span className="text-sm font-semibold">{hora}</span>
                  </div>
                ))}
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Seu tempo é valioso.
              <span className="block text-blue-300">Cuide da sua jornada.</span>
            </h2>

            <p className="text-blue-200 text-sm leading-relaxed mt-4">
              Acompanhe seus horários, organize seus registros e tenha mais
              controle sobre sua rotina de trabalho.
            </p>
          </div>

          <div className="relative z-10 text-xs text-blue-300">
            Sistema de controle de ponto
          </div>
        </section>

        {/* Formulário */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            {/* Logo mobile */}
            <div className="flex items-center gap-3 mb-10 lg:hidden">
              <div className="bg-blue-800 text-white rounded-xl p-3">
                <Clock className="size-6" />
              </div>

              <div>
                <h1 className="font-bold text-xl text-slate-800">
                  Ponto<span className="text-blue-700">Control</span>
                </h1>
                <p className="text-xs text-slate-500">Gestão de jornada</p>
              </div>
            </div>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-2 rounded-full text-xs font-semibold mb-5">
                <ShieldCheck className="size-4" />
                Acesso seguro
              </div>

              <h2 className="text-3xl font-bold text-slate-800">
                {modo === "login" ? "Bem-vindo de volta!" : "Crie sua conta"}
              </h2>

              <p className="text-slate-500 text-sm mt-2">
                {modo === "login"
                  ? "Entre com seus dados para acessar seu painel."
                  : "Preencha seus dados para começar a utilizar o sistema."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* E-mail */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  E-mail
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    autoComplete="email"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Senha */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Senha
                </label>

                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400" />

                  <input
                    type={mostrarSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Digite sua senha"
                    autoComplete={
                      modo === "login" ? "current-password" : "new-password"
                    }
                    required
                    minLength={6}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700"
                    aria-label={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {mostrarSenha ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Erro */}
              {erro && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
                  {erro}
                </div>
              )}

              {/* Mensagem */}
              {mensagem && (
                <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3">
                  {mensagem}
                </div>
              )}

              {/* Botão */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-800 hover:bg-blue-900 text-white rounded-xl py-3.5 font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-blue-900/15 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Aguarde..."
                  : modo === "login"
                    ? "Entrar no sistema"
                    : "Criar minha conta"}

                {!loading && <ArrowRight className="size-4" />}
              </button>
            </form>

            {/* Alternar login/cadastro */}
            <div className="text-center mt-8">
              <p className="text-sm text-slate-500">
                {modo === "login"
                  ? "Ainda não possui uma conta?"
                  : "Já possui uma conta?"}
              </p>

              <button
                type="button"
                onClick={alternarModo}
                className="text-blue-800 font-semibold text-sm mt-2 hover:text-blue-600 transition"
              >
                {modo === "login" ? "Criar uma conta" : "Voltar para o login"}
              </button>
            </div>

            <p className="text-center text-xs text-slate-400 mt-10">
              © {new Date().getFullYear()} PontoControl. Todos os direitos
              reservados.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
