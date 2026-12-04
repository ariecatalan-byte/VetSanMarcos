import type { NuevoUsuario } from "../types";
import { http, type SesionApi } from "./cliente";
import type { Usuario } from "../types";
import { adaptarUsuario, aUsuarioBackend } from "./mapeadores";

interface RespuestaSesion {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  id: number | string;
  nombre: string;
  email: string;
  rol: string;
}

function adaptarSesion(respuesta: RespuestaSesion): SesionApi {
  return {
    accessToken: respuesta.accessToken,
    tokenType: respuesta.tokenType,
    expiresIn: respuesta.expiresIn,
    usuario: adaptarUsuario(respuesta),
  };
}

/** Cuerpo que espera la API para usuarios (el rol solo lo respeta el panel de administración). */
export const aCuerpoUsuario = (d: Partial<NuevoUsuario>) => ({ ...d });

export const authApi = {
  login: async (correo: string, password: string) => adaptarSesion(await http.post<RespuestaSesion>("/auth/login", { email: correo, password }, false)),
  registro: async (datos: NuevoUsuario) => adaptarSesion(await http.post<RespuestaSesion>("/auth/register", aUsuarioBackend(datos), false)),
  refrescar: async () => adaptarSesion(await http.post<RespuestaSesion>("/auth/refresh", undefined, false)),
  cerrarSesion: () => http.post<void>("/auth/logout", undefined, false),
  yo: async () => adaptarUsuario(await http.get<Usuario>("/auth/me")),
};
