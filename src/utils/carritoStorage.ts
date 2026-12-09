import type { ItemCarrito } from "../types";

const CLAVE_CARRITO = "vetsanmarcos:carrito";

function esItemCarrito(item: unknown): item is ItemCarrito {
  if (typeof item !== "object" || item === null) return false;
  const dato = item as Record<string, unknown>;
  return typeof dato.idProducto === "string"
    && dato.idProducto.length > 0
    && typeof dato.cantidad === "number"
    && Number.isInteger(dato.cantidad)
    && dato.cantidad > 0;
}

export function leerCarrito(): ItemCarrito[] {
  const guardado = localStorage.getItem(CLAVE_CARRITO);
  if (guardado === null) return [];

  try {
    const datos: unknown = JSON.parse(guardado);
    return Array.isArray(datos) ? datos.filter(esItemCarrito) : [];
  } catch {
    localStorage.removeItem(CLAVE_CARRITO);
    return [];
  }
}

export function guardarCarrito(items: ItemCarrito[]): void {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items));
}
