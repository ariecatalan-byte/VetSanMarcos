import type { Categoria, NuevoProducto } from "../types";
import { http } from "./cliente";
import { adaptarProducto, aProductoBackend } from "./mapeadores";

interface PaginaBackend<T> {
  content: T[];
}

interface CategoriaBackend {
  id: number | string;
  nombre: string;
  descripcion?: string;
}

const adaptarCategoria = (categoria: CategoriaBackend): Categoria => ({
  id: String(categoria.id),
  nombre: categoria.nombre,
  descripcion: categoria.descripcion ?? "",
});

const cuerpoCategoria = (categoria: Omit<Categoria, "id">) => ({
  nombre: categoria.nombre,
  descripcion: categoria.descripcion,
});

export const productosApi = {
  listar: async () => {
    const pagina = await http.get<PaginaBackend<unknown>>("/productos?page=0&size=1000", false);
    return pagina.content.map(adaptarProducto);
  },
  crear: async (d: NuevoProducto) => adaptarProducto(await http.post<unknown>("/productos", aProductoBackend(d))),
  actualizar: async (id: string, d: NuevoProducto) => adaptarProducto(await http.put<unknown>(`/productos/${id}`, aProductoBackend(d))),
  cambiarStock: async (id: string, stock: number) => adaptarProducto(await http.patch<unknown>(`/productos/${id}/stock`, { stock })),
  eliminar: (id: string) => http.delete(`/productos/${id}`),
};

export const categoriasApi = {
  listar: async () => (await http.get<CategoriaBackend[]>("/categorias", false)).map(adaptarCategoria),
  crear: async (d: Omit<Categoria, "id">) => adaptarCategoria(await http.post<CategoriaBackend>("/categorias", cuerpoCategoria(d))),
  actualizar: async (id: string, d: Omit<Categoria, "id">) => adaptarCategoria(await http.put<CategoriaBackend>(`/categorias/${id}`, cuerpoCategoria(d))),
  eliminar: (id: string) => http.delete(`/categorias/${id}`),
};
