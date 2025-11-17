import { supabase } from "@/src/data/services/supabaseClient";
import { Usuario } from "../../models/Usuario";

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: Usuario;
}

export class AuthUseCase {
  /**
   * Registrar nuevo usuario - VERSIÓN SIMPLIFICADA
   */
  async registrar(
    email: string,
    password: string,
    rol: "entrenador" | "usuario"
  ): Promise<AuthResult> {
    try {
      console.log("🔐 Intentando registrar usuario:", email);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
        options: {
          data: {
            rol: rol,
            nombre: email.split('@')[0],
          },
        },
      });

      if (error) {
        console.error("❌ Error en registro:", error);
        return { success: false, error: error.message };
      }

      if (!data.user) {
        return { success: false, error: "No se pudo crear el usuario" };
      }

      console.log("✅ Usuario registrado en Auth:", data.user.id);

      // Esperar a que el trigger cree el perfil
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Verificar que el perfil se creó
      const { data: perfil, error: perfilError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (perfilError) {
        console.error("❌ Error obteniendo perfil:", perfilError);
        return {
          success: false,
          error: "Usuario creado pero error en perfil: " + perfilError.message
        };
      }

      console.log("✅ Perfil creado en base de datos:", perfil);

      const usuario: Usuario = {
        id: data.user.id,
        email: data.user.email!,
        nombre: perfil.nombre,
        rol: perfil.rol,
      };

      return { success: true, user: usuario };

    } catch (error: any) {
      console.error("💥 Error inesperado en registro:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Iniciar sesión
   */
  async iniciarSesion(email: string, password: string): Promise<AuthResult> {
    try {
      console.log("🔐 Intentando iniciar sesión:", email);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (error) {
        console.error("❌ Error en login:", error);
        return { success: false, error: error.message };
      }

      // Obtener perfil completo
      const { data: perfil, error: perfilError } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (perfilError) {
        console.error("❌ Error obteniendo perfil en login:", perfilError);
        return { success: false, error: "Error cargando perfil de usuario" };
      }

      const usuario: Usuario = {
        id: data.user.id,
        email: data.user.email!,
        nombre: perfil.nombre,
        rol: perfil.rol,
      };

      console.log("✅ Login exitoso:", usuario.email, "rol:", usuario.rol);
      return { success: true, user: usuario };

    } catch (error: any) {
      console.error("💥 Error inesperado en login:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Cerrar sesión
   */
  async cerrarSesion(): Promise<AuthResult> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Obtener usuario actual
   */
  async obtenerUsuarioActual(): Promise<Usuario | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) return null;

      const { data: perfil } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!perfil) return null;

      return {
        id: user.id,
        email: user.email!,
        nombre: perfil.nombre,
        rol: perfil.rol,
      };
    } catch (error) {
      console.error("Error obteniendo usuario actual:", error);
      return null;
    }
  }
  async cargarSesionInicial(): Promise<Usuario | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) return null;

      const { data: perfil } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!perfil) return null;

      return {
        id: user.id,
        email: user.email!,
        nombre: perfil.nombre,
        rol: perfil.rol,
      };
    } catch (error) {
      console.error("⚠️ Error cargando sesión inicial:", error);
      return null;
    }
  }


  /**
   * Escuchar cambios de autenticación
   */
  onAuthStateChange(callback: (usuario: Usuario | null) => void) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log("🔄 Cambio de estado auth:", event);

        if (session?.user) {
          const usuario = await this.obtenerUsuarioActual();
          callback(usuario);
        } else {
          callback(null);
        }
      }
    );

    return { subscription };
  }
}