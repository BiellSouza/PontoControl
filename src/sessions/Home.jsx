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
  ArrowBigDown,
  ArrowUp,
  Plus,
  Zap,
  CircleCheck,
  Trophy,
} from "lucide-react";
import { supabase } from "../services/supabase";

// usuario_id uuid not null references auth.users(id) default auth.uid(),

function Home() {
  // Teste de conexão com o banco supabase
  useEffect(() => {
    async function testarConexao() {
      const { data, error } = await supabase
        .from("registros_ponto")
        .select("*")
        .limit(1);

      if (error) {
        console.error("Erro na conexão:", error.message);
        return;
      }

      console.log("Conexão funcionando!", data);
    }

    testarConexao();
  }, []);
  const [register, setRegister] = useState(false);
  const [selectedRegister, setSelectedRegister] = useState("entrada");

  const [records, setRecords] = useState({
    // entrada: "07:00",
    // almoco: "12:00",
    // voltaAlmoco: "13:00",
    // saida: "18:00",
    entrada: null,
    almoco: null,
    voltaAlmoco: null,
    saida: null,
  });
  const topics = [
    {
      entrada: records.entrada || "--:--",
      almoco: records.almoco || "--:--",
      voltaAlmoco: records.voltaAlmoco || "--:--",
      saida: records.saida || "--:--",
    },
  ];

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

  const [currentTime, setCurrentTime] = useState(new Date());
  const registerOptions = [
    {
      id: "entrada",
      nome: "Entrada",
      descricao: "Iniciar expediente",
      icon: <Play className="size-5" />,
    },
    {
      id: "almoco",
      nome: "Ida para almoço",
      descricao: "Iniciar intervalo",
      icon: <Hamburger className="size-5" />,
    },
    {
      id: "voltaAlmoco",
      nome: "Volta do almoço",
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

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  });

  const nextRegister = registerOptions.find(
    (item) => records[item.id] === null,
  )?.id;

  const handleRegister = () => {
    if (!nextRegister) {
      alert("Todos os registros de hoje já foram realizados!");
      return;
    }

    if (selectedRegister !== nextRegister) {
      alert("Selecione o próximo registro permitido.");
      return;
    }

    const horario = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setRecords((prev) => ({
      ...prev,
      [selectedRegister]: horario,
    }));

    setRegister(false);

    alert("Ponto registrado com sucesso!");
  };

  const jornadaDiaria = 9 * 60; //540 minutos

  // Converte um horário (HH:MM) em minutos
  const converterMinutos = (horario) => {
    if (!horario || horario === "--:--") return null;

    const [horas, minutos] = horario.split(":").map(Number);

    return horas * 60 + minutos;
  };

  // Converte minutos em horas e minutos
  const formatarHoras = (minutos) => {
    const horas = Math.floor(minutos / 60);
    const restante = minutos % 60;

    return `${horas}h ${String(restante).padStart(2, "0")}min`;
  };

  const calcularTotalTrabalhado = () => {
    const entrada = converterMinutos(records.entrada);
    const almoco = converterMinutos(records.almoco);
    const volta = converterMinutos(records.voltaAlmoco);
    const saida = converterMinutos(records.saida);

    if (entrada === null) return 0;

    const agora = currentTime.getHours() * 60 + currentTime.getMinutes();

    let total = 0;

    // Período antes do almoço
    if (almoco !== null) {
      total += almoco - entrada;
    } else {
      total += agora - entrada;
    }

    // Período depois do almoço
    if (volta !== null) {
      // total += (saida ?? agora) - volta;
      total += (saida !== null ? saida : agora) - volta;
    }

    return Math.max(0, total);
  };

  const totalTrabalhado = calcularTotalTrabalhado();

  const horaExtra = Math.max(0, totalTrabalhado - jornadaDiaria);

  // Saldo do dia: positivo ou negativo
  const saldoHoras = totalTrabalhado - jornadaDiaria;

  // Formata o saldo mostrando se está positivo ou negativo
  const formatarSaldo = (minutos) => {
    const sinal = minutos >= 0 ? "+" : "-";

    return `${sinal}${formatarHoras(Math.abs(minutos))}`;
  };

  const [selectedDate, setSelectedDate] = useState(() => {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  });

  const day = new Date(`${selectedDate}T12:00:00`);

  const salvarRegistro = async () => {
    const { data, error } = await supabase
      .from("registros_ponto")
      .insert({
        entrada: "07:00",
      })
      .select();

    if (error) {
      console.error("Erro ao salvar:", error.message);
      return;
    }

    console.log("Registro salvo:", data);
  };

  return (
    <div className="p-6 relative">
      <div className="flex flex-col lg:flex-row justify-between">
        <div>
          <h1 className="font-bold text-xl">Olá, Gabriel 👋</h1>
          <p>Aqui está um resumo da sua jornada de hoje.</p>
        </div>

        <div className="flex items-center gap-2 font-medium border w-fit border-gray-300 rounded-lg p-2 mt-4 lg:mt-0">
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

          <Bell className="size-5 cursor-pointer" />
        </div>
      </div>
      <div className="flex flex-col lg:flex-row justify-between gap-4 mt-4">
        <div className="lg:w-[50%] text-white bg-blue-800 rounded-lg p-4">
          <div className="flex bg-black/25 items-center gap-2 justify-center w-fit px-2 rounded-full mx-auto">
            <div className="bg-green-500 h-2 w-2 rounded-full animate-pulse" />
            <p>Em andamento</p>
          </div>
          <div className="flex items-center gap-4 justify-center mt-2">
            <Clock className="size-20 bg-blue-700 p-0.5 rounded-full" />
            <p className="text-3xl font-semibold">
              {currentTime.toLocaleTimeString("pt-BR")}
            </p>
          </div>

          <p className="text-center text-sm">Seu ponto atual</p>
          <div>
            <button
              onClick={() => {
                if (!nextRegister) {
                  alert("Todos os registros já foram realizados!");
                  return;
                }

                setSelectedRegister(nextRegister);
                setRegister(true);
              }}
              className="bg-white mt-4 rounded-full w-full text-black py-2 hover:bg-gray-100 transition"
            >
              Registrar
            </button>

            {register && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                  {/* Cabeçalho */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h1 className="text-xl font-bold text-gray-800">
                        Registrar ponto
                      </h1>
                      <p className="text-sm text-gray-500 mt-1">
                        Selecione o tipo de registro que deseja realizar.
                      </p>
                    </div>

                    <button
                      onClick={() => setRegister(false)}
                      className="text-gray-400 hover:text-gray-700 text-xl"
                    >
                      ×
                    </button>
                  </div>

                  {/* Horário atual */}
                  <div className="bg-blue-50 rounded-xl p-4 mb-5 text-center">
                    <p className="text-sm text-blue-700">Horário do registro</p>
                    <h2 className="text-3xl font-bold text-blue-800 mt-1">
                      {currentTime.toLocaleTimeString("pt-BR")}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date().toLocaleDateString("pt-BR")}
                    </p>
                  </div>

                  {/* Opções */}
                  <div className="grid grid-cols-2 gap-3">
                    {registerOptions.map((item) => (
                      <button
                        key={item.id}
                        disabled={item.id !== nextRegister}
                        onClick={() => setSelectedRegister(item.id)}
                        className={`border rounded-xl p-4 text-left transition-al ${
                          selectedRegister === item.id
                            ? "border-blue-600 bg-blue-50 ring-2 ring-blue-100"
                            : "border-gray-200"
                        } ${
                          item.id !== nextRegister
                            ? "opacity-40 cursor-not-allowed"
                            : "hover:border-blue-300"
                        }`}
                      >
                        <div
                          className={`mb-3 w-10 h-10 rounded-lg flex items-center justify-center ${
                            selectedRegister === item.id
                              ? "bg-blue-600 text-white"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.icon}
                        </div>

                        <h3 className="font-semibold text-sm text-gray-800">
                          {item.nome}
                        </h3>

                        <p className="text-xs text-gray-500 mt-1">
                          {item.descricao}
                        </p>
                      </button>
                    ))}
                  </div>

                  {/* Botões */}
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setRegister(false)}
                      className="w-full border border-gray-300 rounded-xl py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:scale-90 transition-all duration-500 cursor-pointer"
                    >
                      Cancelar
                    </button>

                    <button
                      onClick={handleRegister}
                      className="w-full bg-blue-700 text-white rounded-xl py-3 text-sm font-semibold hover:bg-blue-800 hover:scale-90 transition-all duration-500 cursor-pointer"
                    >
                      Confirmar registro
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="lg:w-[50%] rounded-lg border border-gray-300 p-4">
          <h1 className="flex items-center gap-2 font-medium text-sm">
            <span>
              <ChartNoAxesColumnIncreasing className="size-4" />
            </span>
            Resumo do dia
          </h1>

          <div className="mt-4 text-xs">
            {topics.map((item) => (
              <div className="flex justify-between">
                <div className="flex flex-col gap-2">
                  <h1 className="flex items-center gap-2 font-medium">
                    <span>
                      <Play className="size-4" />
                    </span>
                    Entrada
                  </h1>
                  <h1 className="flex items-center gap-2 font-medium">
                    <span>
                      <Hamburger className="size-4" />
                    </span>
                    Ida p/ Almoço
                  </h1>
                  <h1 className="flex items-center gap-2 font-medium">
                    <span>
                      <ArrowLeft className="size-4" />
                    </span>
                    Saída p/ Almoço
                  </h1>
                  <h1 className="flex items-center gap-2 font-medium">
                    <span>
                      <Flag className="size-4" />
                    </span>
                    Saída
                  </h1>
                </div>
                <div className="font-medium text-center flex flex-col gap-2">
                  <h1>{item.entrada}</h1>
                  <h1>{item.almoco}</h1>
                  <h1>{item.voltaAlmoco}</h1>
                  <h1>{item.saida}</h1>
                </div>
              </div>
            ))}
          </div>

          <hr className="w-full my-4" />

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <span>
                <Clock />
              </span>
              <div>
                <h1 className="text-xs">Total Trabalhado</h1>
                <p className="flex items-center gap-1 text-sm text-green-600">
                  <ArrowUp className="size-4" />
                  {formatarHoras(horaExtra)}{" "}
                  {/* <span className="text-red-800">(previsto 5h)</span> */}
                </p>
              </div>
            </div>
            <h1 className="font-bold text-xl">
              {formatarHoras(totalTrabalhado)}
            </h1>
          </div>
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 lg:grid-cols-4 justify-between mt-6 gap-2">
          {infosCards.map((item) => (
            <div className="border border-gray-300 p-2 rounded-lg lg:-w-52 flex gap-2">
              <div>
                <p className="flex items-center gap-2 text-xs sm:text-sm">
                  <span>{item.icone}</span>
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

                  {item.nome === "Dias Registrados" && <span>—</span>}
                </h1>
                {item.nome === "Esta Semana" && (
                  <div>
                    <p className="flex items-center gap-2 text-xs text-green-700 font-medium">
                      <ArrowUp className="size-3" /> {item.soma}
                    </p>
                  </div>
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
      </div>
    </div>
  );
}

export default Home;
