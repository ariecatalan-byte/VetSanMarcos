import type { NuevoUsuario } from "../types";
import type { DatosPerfil } from "../context/AuthContext";
import { http } from "./cliente";
import { adaptarUsuario, aUsuarioBackend } from "./mapeadores";

const listarAdaptado = async (ruta: string) =>
  (await http.get<unknown[]>(ruta)).map(adaptarUsuario);

export const usuariosApi = {
  listar: () => listarAdaptado("/usuarios"),
  obtener: async (id: string) => adaptarUsuario(await http.get<unknown>(`/usuarios/${id}`)),
  crear: async (d: NuevoUsuario) => adaptarUsuario(await http.post<unknown>("/usuarios", aUsuarioBackend(d))),
  actualizar: async (id: string, d: Partial<NuevoUsuario>) => adaptarUsuario(await http.put<unknown>(`/usuarios/${id}`, aUsuarioBackend(d))),
  eliminar: (id: string) => http.delete(`/usuarios/${id}`),
  desbloquear: async (id: string) => adaptarUsuario(await http.patch<unknown>(`/usuarios/${id}/unlock`)),
  actualizarPerfil: async (d: DatosPerfil) => adaptarUsuario(await http.put<unknown>("/usuarios/me", aUsuarioBackend(d))),
};
