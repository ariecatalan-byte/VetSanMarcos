import type { DatosCliente, DireccionEntrega, EstadoOrden, Orden, PeriodoReporte } from "../types";
import { http } from "./cliente";
import { adaptarBoleta, adaptarReporte } from "./mapeadores";

export interface SolicitudOrden {
  /** Solo id y cantidad: el servidor calcula precios y totales. */
  lineas: { idProducto: string; cantidad: number }[];
  cliente: DatosCliente;
  entrega: DireccionEntrega;
  /** El pago es una simulación académica: aprobado / rechazado. */
  pagoAprobado: boolean;
}

export const ordenesApi = {
  crear: async (d: SolicitudOrden) => adaptarBoleta(await http.post<unknown>("/boletas", {
    items: d.lineas.map((linea) => ({ productoId: Number(linea.idProducto), cantidad: linea.cantidad })),
    direccionEnvio: [d.entrega.calle, d.entrega.departamento, d.entrega.comuna, d.entrega.region, d.entrega.indicaciones]
      .filter(Boolean).join(", "),
    metodoPago: "SIMULADO",
    pagoAprobado: d.pagoAprobado,
  })) as Orden,
  mias: async () => (await http.get<unknown[]>("/boletas/mis")).map(adaptarBoleta) as Orden[],
  todas: async (usuarioId?: string) => (await http.get<unknown[]>(usuarioId ? `/boletas?usuarioId=${encodeURIComponent(usuarioId)}` : "/boletas")).map(adaptarBoleta) as Orden[],
  obtener: async (id: string) => adaptarBoleta(await http.get<unknown>(`/boletas/${id}`)) as Orden,
  cambiarEstado: async (id: string, estado: EstadoOrden) => adaptarBoleta(await http.patch<unknown>(`/boletas/${id}/estado`, { estado: estado.toUpperCase() })) as Orden,
};

export const reportesApi = {
  resumen: async (periodo: PeriodoReporte) => adaptarReporte(await http.get<unknown>(`/reportes/resumen?periodo=${periodo}`)),
};
