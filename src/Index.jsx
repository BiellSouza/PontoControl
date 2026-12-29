import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./sessions/Home";
import Register from "./sessions/Register";
import { supabase } from "./services/supabase";

function RotaProtegida({ children }) {
  const [sessao, setSessao] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    const verificarSessao = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (ativo) {
        setSessao(error ? null : data.session);
        setCarregando(false);
      }
    };

    verificarSessao();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (ativo) {
        setSessao(session);
        setCarregando(false);
      }
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Verificando acesso...
      </div>
    );
  }

  return sessao ? children : <Navigate to="/login" replace />;
}

function Index() {
  return (
    <Routes>
      <Route path="/login" element={<Register />} />

      <Route
        path="/"
        element={
          <RotaProtegida>
            <Home />
          </RotaProtegida>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default Index;
