import { useEffect, useState } from "react";
import { Usuario } from "../../domain/models/Usuario";
import { AuthUseCase } from "../../domain/useCases/auth/AuthUseCase";

const authUseCase = new AuthUseCase();

export function useAuth() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // Cargar sesión inicial
  const cargarSesionInicial = async () => {
    setCargando(true);
    try {
      const usuarioActual = await authUseCase.cargarSesionInicial();
      setUsuario(usuarioActual);
    } catch (error) {
      console.error("Error cargando sesión inicial:", error);
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    // 1. Cargar sesión inicial al montar
    cargarSesionInicial();

    // 2. Suscribirse a cambios de autenticación
    const { subscription } = authUseCase.onAuthStateChange((nuevoUsuario) => {
      setUsuario(nuevoUsuario);
      setCargando(false);
    });

    // Limpiar suscripción
    return () => subscription.unsubscribe();
  }, []);

  const registrar = async (
    email: string,
    password: string,
    rol: "entrenador" | "usuario"
  ) => {
    setCargando(true);
    const resultado = await authUseCase.registrar(email, password, rol);
    setCargando(false);
    return resultado;
  };

  const iniciarSesion = async (email: string, password: string) => {
    setCargando(true);
    const resultado = await authUseCase.iniciarSesion(email, password);
    setCargando(false);
    return resultado;
  };

  const cerrarSesion = async () => {
    setCargando(true);
    const resultado = await authUseCase.cerrarSesion();
    setCargando(false);
    return resultado;
  };

  return {
    usuario,
    cargando,
    registrar,
    iniciarSesion,
    cerrarSesion,
    esEntrenador: usuario?.rol === "entrenador",
    esUsuario: usuario?.rol === "usuario",
  };
}