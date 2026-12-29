import React, { useEffect, useState } from "react";
import {
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  ChartNoAxesColumnIncreasing,
  Play,
  Hamburger,
  ArrowLeft,
  Flag,
  ArrowUp,
  Zap,
  CircleCheck,
  Trophy,
  Coffee,
  LogOut,
} from "lucide-react";

import { supabase } from "../services/supabase";

// Colunas do banco correspondentes aos estados do React
const colunasBanco = {
  entrada: "entrada",
  idaLancheManha: "ida_lanche_manha",
  voltaLancheManha: "volta_lanche_manha",
  almoco: "almoco",
  voltaAlmoco: "volta_almoco",
  idaLancheTarde: "ida_lanche_tarde",
  voltaLancheTarde: "volta_lanche_tarde",
  saida: "saida",
};

// Estado inicial dos registros
const criarRegistrosVazios = () => ({
  entrada: null,
  idaLancheManha: null,
  voltaLancheManha: null,
  almoco: null,
  voltaAlmoco: null,
  idaLancheTarde: null,
  voltaLancheTarde: null,
  saida: null,
});

// Converter data para YYYY-MM-DD no horário local
const obterDataLocal = () => {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
};

// Converter os dados do Supabase para o formato do React
const mapearRegistros = (data) => {
  if (!data) return criarRegistrosVazios();

  return {
    entrada: data.entrada?.slice(0, 5) || null,
    idaLancheManha: data.ida_lanche_manha?.slice(0, 5) || null,
    voltaLancheManha: data.volta_lanche_manha?.slice(0, 5) || null,
    almoco: data.almoco?.slice(0, 5) || null,
    voltaAlmoco: data.volta_almoco?.slice(0, 5) || null,
    idaLancheTarde: data.ida_lanche_tarde?.slice(0, 5) || null,
    voltaLancheTarde: data.volta_lanche_tarde?.slice(0, 5) || null,
    saida: data.saida?.slice(0, 5) || null,
  };
};

function Home() {
  // Registros do dia
  const [records, setRecords] = useState(criarRegistrosVazios);

  // Estados de carregamento
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Relógio
  const [currentTime, setCurrentTime] = useState(new Date());

  // Modal
  const [register, setRegister] = useState(false);
  const [selectedRegister, setSelectedRegister] = useState("entrada");

  // Modal: horário atual ou manual
  const [registerMode, setRegisterMode] = useState("atual");
  const [manualTime, setManualTime] = useState("");

  // Data selecionada
  const [selectedDate, setSelectedDate] = useState(obterDataLocal);

  // Opções de registro
  const registerOptions = [
    {
      id: "entrada",
      nome: "Entrada",
      descricao: "Iniciar expediente",
      icon: <Play className="size-5" />,
    },
    {
      id: "idaLancheManha",
      nome: "Ida para lanche da manhã",
      descricao: "Iniciar intervalo da manhã",
      icon: <Coffee className="size-5" />,
    },
    {
      id: "voltaLancheManha",
      nome: "Volta do lanche da manhã",
      descricao: "Retornar ao trabalho",
      icon: <ArrowLeft className="size-5" />,
    },
    {
      id: "almoco",
      nome: "Ida para almoço",
      descricao: "Iniciar intervalo de almoço",
      icon: <Hamburger className="size-5" />,
    },
    {
      id: "voltaAlmoco",
      nome: "Volta do almoço",
      descricao: "Retornar ao trabalho",
      icon: <ArrowLeft className="size-5" />,
    },
    {
      id: "idaLancheTarde",
      nome: "Ida para lanche da tarde",
      descricao: "Iniciar intervalo da tarde",
      icon: <Coffee className="size-5" />,
    },
    {
      id: "voltaLancheTarde",
      nome: "Volta do lanche da tarde",
      descricao: "Retornar ao trabalho",
      icon: <ArrowLeft className="size-5" />,
    },
    {
      id: "saida",
      nome: "Saída",
      descricao: "Finalizar expediente",
      icon: <Flag className="size-5" />,
    },
  ];

  // Informações dos registros
  const infosRegistros = [
    {
      id: "entrada",
      nome: "Entrada",
      icon: <Play className="size-4" />,
    },
    {
      id: "idaLancheManha",
      nome: "Ida p/ lanche da manhã",
      icon: <Coffee className="size-4" />,
    },
    {
      id: "voltaLancheManha",
      nome: "Volta do lanche da manhã",
      icon: <ArrowLeft className="size-4" />,
    },
    {
      id: "almoco",
      nome: "Ida p/ almoço",
      icon: <Hamburger className="size-4" />,
    },
    {
      id: "voltaAlmoco",
      nome: "Volta do almoço",
      icon: <ArrowLeft className="size-4" />,
    },
    {
      id: "idaLancheTarde",
      nome: "Ida p/ lanche da tarde",
      icon: <Coffee className="size-4" />,
    },
    {
      id: "voltaLancheTarde",
      nome: "Volta do lanche da tarde",
      icon: <ArrowLeft className="size-4" />,
    },
    {
      id: "saida",
      nome: "Saída",
      icon: <Flag className="size-4" />,
    },
  ];

  // Cards
  const infosCards = [
    {
      icone: <Calendar className="size-4" />,
      nome: "Esta Semana",
    },
    {
      icone: <Trophy className="size-4" />,
      nome: "Saldo de Horas",
    },
    {
      icone: <Zap className="size-4" />,
      nome: "Hora Extra",
    },
    {
      icone: <CircleCheck className="size-4" />,
      nome: "Dias Registrados",
    },
  ];

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Erro ao sair:", error.message);
        alert("Não foi possível sair da conta. Tente novamente.");
        setLoggingOut(false);
      }

      // O onAuthStateChange da RotaProtegida
      // detectará o logout e redirecionará para /login.
    } catch (error) {
      console.error("Erro inesperado ao sair:", error);
      alert("Ocorreu um erro ao sair da conta.");
      setLoggingOut(false);
    }
  };

  // Atualização do relógio a cada segundo
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Buscar registros no Supabase
  const carregarRegistros = async () => {
    setLoading(true);
    setRecords(criarRegistrosVazios());

    const { data, error } = await supabase
      .from("registros_ponto")
      .select("*")
      .eq("data", selectedDate)
      .maybeSingle();

    if (error) {
      console.error("Erro ao carregar registros:", error.message);
      setLoading(false);
      return;
    }

    setRecords(mapearRegistros(data));
    setLoading(false);
  };

  // Buscar registros sempre que a data mudar
  useEffect(() => {
    carregarRegistros();
  }, [selectedDate]);

  // Próximo registro permitido
  const nextRegister = registerOptions.find(
    (item) => records[item.id] === null,
  )?.id;

  // Obter horário atual
  const obterHorarioAtual = () => {
    return new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Abrir modal
  const abrirRegistro = () => {
    if (loading || saving) return;

    if (!nextRegister) {
      alert("Todos os registros de hoje já foram realizados!");
      return;
    }

    setSelectedRegister(nextRegister);

    setRegisterMode(selectedDate === obterDataLocal() ? "atual" : "manual");

    setManualTime(obterHorarioAtual());
    setRegister(true);
  };

  // Confirmar e salvar registro no Supabase
  const handleRegister = async () => {
    if (!selectedRegister || saving || loading) return;

    if (selectedRegister !== nextRegister) {
      alert("Selecione o próximo registro permitido.");
      return;
    }

    const horario =
      registerMode === "atual" && selectedDate === obterDataLocal()
        ? obterHorarioAtual()
        : manualTime;

    if (!horario || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
      alert("Informe um horário válido.");
      return;
    }

    // Verificar se o horário é posterior ao registro anterior
    const indexAtual = registerOptions.findIndex(
      (item) => item.id === selectedRegister,
    );

    const registroAnterior = registerOptions[indexAtual - 1];

    if (registroAnterior) {
      const horarioAnterior = records[registroAnterior.id];

      if (horarioAnterior && horario <= horarioAnterior) {
        alert("O horário precisa ser posterior ao registro anterior.");
        return;
      }
    }

    setSaving(true);

    try {
      // Buscar usuário autenticado
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        alert("Sua sessão expirou. Faça login novamente.");
        return;
      }

      // Identificar a coluna do registro
      const coluna = colunasBanco[selectedRegister];

      // Salvar no Supabase
      const { data, error } = await supabase
        .from("registros_ponto")
        .upsert(
          {
            usuario_id: user.id,
            data: selectedDate,
            [coluna]: horario,
          },
          {
            onConflict: "usuario_id,data",
            defaultToNull: false,
          },
        )
        .select()
        .single();

      if (error) {
        console.error("Erro ao salvar registro:", error);
        alert("Erro ao salvar o ponto: " + error.message);
        return;
      }

      // Atualizar os registros na tela
      setRecords(mapearRegistros(data));

      // Fechar modal
      setRegister(false);

      alert("Ponto registrado e salvo com sucesso!");
    } catch (error) {
      console.error("Erro inesperado:", error);
      alert("Ocorreu um erro inesperado ao salvar o ponto.");
    } finally {
      setSaving(false);
    }
  };

  // Jornada diária: 10 horas
  const jornadaDiaria = 10 * 60;

  // Converter HH:MM em minutos
  const converterMinutos = (horario) => {
    if (!horario) return null;

    const [horas, minutos] = horario.split(":").map(Number);

    return horas * 60 + minutos;
  };

  // Converter minutos em horas
  const formatarHoras = (minutos) => {
    const horas = Math.floor(minutos / 60);
    const restante = minutos % 60;

    return `${horas}h ${String(restante).padStart(2, "0")}min`;
  };

  // Calcular tempo efetivamente trabalhado
  const calcularTotalTrabalhado = () => {
    const agora = currentTime.getHours() * 60 + currentTime.getMinutes();

    const ehHoje = selectedDate === obterDataLocal();

    const periodos = [
      ["entrada", "idaLancheManha"],
      ["voltaLancheManha", "almoco"],
      ["voltaAlmoco", "idaLancheTarde"],
      ["voltaLancheTarde", "saida"],
    ];

    let total = 0;

    periodos.forEach(([inicio, fim]) => {
      const horarioInicio = converterMinutos(records[inicio]);

      if (horarioInicio === null) return;

      const horarioFim = converterMinutos(records[fim]);

      if (horarioFim === null) {
        if (!ehHoje) return;

        total += Math.max(0, agora - horarioInicio);
        return;
      }

      total += Math.max(0, horarioFim - horarioInicio);
    });

    return total;
  };

  const totalTrabalhado = calcularTotalTrabalhado();

  const horaExtra = Math.max(0, totalTrabalhado - jornadaDiaria);

  const saldoHoras = totalTrabalhado - jornadaDiaria;

  // Formatar saldo positivo ou negativo
  const formatarSaldo = (minutos) => {
    const sinal = minutos >= 0 ? "+" : "-";

    return `${sinal}${formatarHoras(Math.abs(minutos))}`;
  };

  // Data selecionada
  const day = new Date(`${selectedDate}T12:00:00`);

  // Quantidade de batidas realizadas no dia
  const quantidadeRegistros = Object.values(records).filter(
    (horario) => horario !== null,
  ).length;

  // Verificar se todos os registros foram realizados
  const expedienteFinalizado = records.saida !== null;

  return (
    <div className="p-4 sm:p-6 relative">
      {/* Cabeçalho */}
      <div className="flex flex-col lg:flex-row justify-between">
        <div>
          <h1 className="font-bold text-xl">Olá, Gabriel 👋</h1>

          <p className="text-gray-600">
            Aqui está um resumo da sua jornada de hoje.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 lg:mt-0">
          {/* Data */}
          <div className="flex items-center gap-2 font-medium border border-gray-300 rounded-lg p-2 w-fit">
            <Calendar className="size-5" />

            <p>
              {day.toLocaleDateString("pt-BR", {
                weekday: "short",
              })}
            </p>

            <div className="relative flex items-center gap-2">
              <p>{day.toLocaleDateString("pt-BR")}</p>

              <ChevronDown className="size-4" />

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                aria-label="Selecionar data"
              />
            </div>
          </div>

          {/* Notificações */}
          <button
            type="button"
            aria-label="Notificações"
            className="border border-gray-300 rounded-lg p-2 hover:bg-gray-100 transition"
          >
            <Bell className="size-5" />
          </button>

          {/* Botão de sair */}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-200 rounded-lg px-3 py-2 hover:bg-red-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogOut className="size-5" />

            <span className="text-sm font-medium">
              {loggingOut ? "Saindo..." : "Sair"}
            </span>
          </button>
        </div>
      </div>

      {/* Relógio e resumo */}
      <div className="flex flex-col lg:flex-row justify-between gap-4 mt-4">
        {/* Relógio */}
        <div className="lg:w-[50%] text-white bg-blue-800 rounded-lg p-4">
          <div className="flex bg-black/25 items-center gap-2 justify-center w-fit px-3 rounded-full mx-auto">
            <div
              className={`h-2 w-2 rounded-full ${
                expedienteFinalizado
                  ? "bg-gray-400"
                  : "bg-green-500 animate-pulse"
              }`}
            />

            <p>
              {loading
                ? "Carregando..."
                : expedienteFinalizado
                  ? "Expediente finalizado"
                  : "Em andamento"}
            </p>
          </div>

          <div className="flex items-center gap-4 justify-center mt-2">
            <Clock className="size-20 bg-blue-700 p-2 rounded-full" />

            <p className="text-3xl font-semibold tabular-nums">
              {currentTime.toLocaleTimeString("pt-BR")}
            </p>
          </div>

          <p className="text-center text-sm">Seu ponto atual</p>

          <button
            onClick={abrirRegistro}
            disabled={loading || saving || !nextRegister}
            className="bg-white mt-4 rounded-full w-full text-black py-2 hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Carregando registros..."
              : saving
                ? "Salvando..."
                : nextRegister
                  ? "Registrar ponto"
                  : "Expediente finalizado"}
          </button>
        </div>

        {/* Resumo do dia */}
        <div className="lg:w-[50%] rounded-lg border border-gray-300 p-4">
          <h1 className="flex items-center gap-2 font-medium text-sm">
            <ChartNoAxesColumnIncreasing className="size-4" />
            Resumo do dia
          </h1>

          <div className="mt-4 text-xs flex flex-col gap-3">
            {infosRegistros.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <h1 className="flex items-center gap-2 font-medium text-gray-600">
                  {item.icon}
                  {item.nome}
                </h1>

                <span
                  className={`font-semibold ${
                    records[item.id] ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {loading ? "..." : records[item.id] || "--:--"}
                </span>
              </div>
            ))}
          </div>

          <hr className="w-full my-4" />

          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <Clock className="size-5" />

              <div>
                <h1 className="text-xs">Total Trabalhado</h1>

                <p className="flex items-center gap-1 text-sm text-green-600">
                  <ArrowUp className="size-4" />
                  {formatarHoras(totalTrabalhado)}
                </p>
              </div>
            </div>

            <h1 className="font-bold text-xl">
              {formatarHoras(totalTrabalhado)}
            </h1>
          </div>
        </div>
      </div>

      {/* Cards de informações */}
      <div className="grid grid-cols-2 lg:grid-cols-4 mt-6 gap-3">
        {infosCards.map((item) => (
          <div
            key={item.nome}
            className="border border-gray-300 p-3 rounded-lg flex gap-2"
          >
            <div>
              <p className="flex items-center gap-2 text-xs sm:text-sm">
                {item.icone}
                {item.nome}
              </p>

              <h1 className="font-bold lg:text-xl flex items-center mt-2 text-gray-600">
                {item.nome === "Saldo de Horas" && (
                  <span
                    className={
                      saldoHoras >= 0 ? "text-green-600" : "text-red-600"
                    }
                  >
                    {formatarSaldo(saldoHoras)}
                  </span>
                )}

                {item.nome === "Hora Extra" && (
                  <span>{formatarHoras(horaExtra)}</span>
                )}

                {item.nome === "Esta Semana" && <span>—</span>}

                {item.nome === "Dias Registrados" && (
                  <span>{quantidadeRegistros > 0 ? "1 dia" : "0 dias"}</span>
                )}
              </h1>

              {item.nome === "Esta Semana" && (
                <p className="text-xs text-gray-500 mt-1">
                  Acompanhamento semanal
                </p>
              )}
            </div>

            {item.nome === "Esta Semana" && (
              <div className="m-auto">
                <ChartNoAxesColumnIncreasing className="lg:size-14 text-blue-600" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal de registro */}
      {register && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
            {/* Cabeçalho */}
            <div className="flex justify-between items-start mb-5">
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  Registrar ponto
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                  Escolha o tipo e o horário do registro.
                </p>
              </div>

              <button
                onClick={() => setRegister(false)}
                className="text-gray-400 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            {/* Próximo registro */}
            <div className="bg-blue-50 rounded-xl p-4 mb-5">
              <p className="text-xs text-blue-600 font-medium">
                PRÓXIMO REGISTRO
              </p>

              <h2 className="text-lg font-bold text-blue-800 mt-1">
                {registerOptions.find((item) => item.id === nextRegister)?.nome}
              </h2>
            </div>

            {/* Tipo de horário */}
            <div className="mb-5">
              <h3 className="font-semibold text-sm text-gray-700 mb-3">
                Como deseja registrar?
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRegisterMode("atual")}
                  disabled={selectedDate !== obterDataLocal()}
                  className={`border rounded-xl p-3 text-left transition disabled:opacity-40 disabled:cursor-not-allowed ${
                    registerMode === "atual"
                      ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <Clock className="size-5 text-blue-700 mb-2" />

                  <h3 className="font-semibold text-sm">Horário atual</h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Registrar automaticamente
                  </p>
                </button>

                <button
                  onClick={() => setRegisterMode("manual")}
                  className={`border rounded-xl p-3 text-left transition ${
                    registerMode === "manual"
                      ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <Calendar className="size-5 text-blue-700 mb-2" />

                  <h3 className="font-semibold text-sm">Digitar horário</h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Informar manualmente
                  </p>
                </button>
              </div>
            </div>

            {/* Horário selecionado */}
            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              {registerMode === "atual" && selectedDate === obterDataLocal() ? (
                <div className="text-center">
                  <p className="text-sm text-gray-500">
                    Horário que será registrado
                  </p>

                  <h2 className="text-3xl font-bold text-blue-800 mt-1">
                    {currentTime.toLocaleTimeString("pt-BR")}
                  </h2>

                  <p className="text-xs text-gray-500 mt-1">
                    {currentTime.toLocaleDateString("pt-BR")}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Informe o horário
                  </label>

                  <input
                    type="time"
                    value={manualTime}
                    onChange={(e) => setManualTime(e.target.value)}
                    className="w-full mt-2 border border-gray-300 rounded-lg p-3 text-xl font-semibold text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    Digite o horário em que realizou o registro.
                  </p>
                </div>
              )}
            </div>

            {/* Botões */}
            <div className="flex gap-3">
              <button
                onClick={() => setRegister(false)}
                disabled={saving}
                className="w-full border border-gray-300 rounded-xl py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                onClick={handleRegister}
                disabled={saving || loading}
                className="w-full bg-blue-700 text-white rounded-xl py-3 text-sm font-semibold hover:bg-blue-800 transition disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Confirmar registro"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
