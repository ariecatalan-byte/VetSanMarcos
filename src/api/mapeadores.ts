import type { EstadoOrden, Producto, ReporteResumen, Rol, Usuario } from "../types";

type Registro = Record<string, unknown>;

const texto = (valor: unknown): string => typeof valor === "string" ? valor : "";

export function adaptarRol(rol: unknown): Rol {
  switch (String(rol).toUpperCase()) {
    case "ADMIN":
    case "ADMINISTRADOR":
      return "administrador";
    case "VENDEDOR":
      return "vendedor";
    default:
      return "cliente";
  }
}

export function adaptarUsuario(valor: unknown): Usuario {
  const u = valor as Registro;
  return {
    id: String(u.id ?? ""),
    nombre: texto(u.nombre),
    apellido: texto(u.apellido),
    fechaNacimiento: texto(u.fechaNacimiento),
    genero: (texto(u.genero) || "Prefiero no decirlo") as Usuario["genero"],
    correo: texto(u.email ?? u.correo),
    direccion: texto(u.direccion),
    region: texto(u.region),
    comuna: texto(u.comuna),
    rol: adaptarRol(u.rol),
    bloqueado: Boolean(u.bloqueado),
    activo: u.activo !== false,
  };
}

export function aUsuarioBackend(datos: Partial<Usuario> & { password?: string; rol?: Rol }): Registro {
  const salida: Registro = {};
  if (datos.nombre !== undefined) salida.nombre = datos.nombre;
  if (datos.apellido !== undefined) salida.apellido = datos.apellido;
  if (datos.genero !== undefined) salida.genero = datos.genero;
  if (datos.fechaNacimiento !== undefined) salida.fechaNacimiento = datos.fechaNacimiento;
  if (datos.correo !== undefined) salida.email = datos.correo;
  if (datos.password !== undefined) salida.password = datos.password;
  if (datos.direccion !== undefined) salida.direccion = datos.direccion;
  if (datos.region !== undefined) salida.region = datos.region;
  if (datos.comuna !== undefined) salida.comuna = datos.comuna;
  if (datos.rol !== undefined) salida.rol = datos.rol.toUpperCase() === "ADMINISTRADOR" ? "ADMIN" : datos.rol.toUpperCase();
  return salida;
}

export function adaptarProducto(valor: unknown): Producto {
  const p = valor as Registro;
  const categoria = p.categoria as Registro | null | undefined;
  return {
    id: String(p.id ?? ""),
    nombre: texto(p.nombre),
    categoriaId: categoria?.id == null ? "" : String(categoria.id),
    especie: texto(p.especie),
    precio: Number(p.precio ?? 0),
    descuento: Number(p.descuento ?? 0),
    stock: Number(p.stock ?? 0),
    stockCritico: Number(p.stockCritico ?? 5),
    descripcion: texto(p.descripcion),
    imagen: texto(p.imagenUrl ?? p.imagen),
  };
}

export function aProductoBackend(producto: Omit<Producto, "id">): Registro {
  return {
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    especie: producto.especie,
    precio: producto.precio,
    stock: producto.stock,
    stockCritico: producto.stockCritico,
    imagenUrl: producto.imagen,
    descuento: producto.descuento,
    categoriaId: producto.categoriaId ? Number(producto.categoriaId) : null,
  };
}

const adaptarEstado = (estado: unknown): EstadoOrden => {
  switch (String(estado).toUpperCase()) {
    case "PAGADA": return "pagada";
    case "ENVIADA": return "enviada";
    case "ENTREGADA": return "entregada";
    case "CANCELADA": return "cancelada";
    default: return "rechazada";
  }
};

export function adaptarBoleta(valor: unknown) {
  const b = valor as Registro;
  const usuario = (b.usuario ?? {}) as Registro;
  const detalles = Array.isArray(b.detalles) ? b.detalles as Registro[] : [];
  return {
    id: String(b.id ?? ""),
    numero: texto(b.numero),
    fecha: texto(b.fecha),
    estado: adaptarEstado(b.estado),
    usuarioId: String(usuario.id ?? ""),
    cliente: {
      nombre: texto(usuario.nombre),
      apellidos: texto(usuario.apellido),
      correo: texto(usuario.email),
    },
    entrega: {
      calle: texto(b.direccionEnvio),
      departamento: "",
      region: texto(usuario.region),
      comuna: texto(usuario.comuna),
      indicaciones: "",
    },
    lineas: detalles.map((d) => {
      const p = (d.producto ?? {}) as Registro;
      return {
        idProducto: String(p.id ?? ""),
        nombre: texto(p.nombre),
        imagen: texto(p.imagenUrl),
        precioUnitario: Number(d.precioUnitario ?? 0),
        cantidad: Number(d.cantidad ?? 0),
        subtotal: Number(d.subtotal ?? 0),
      };
    }),
    total: Number(b.total ?? 0),
  };
}

export function adaptarReporte(valor: unknown): ReporteResumen {
  const r = valor as Registro;
  const inventario = (r.inventario ?? {}) as Registro;
  return {
    periodo: String(r.periodo ?? "mes") as ReporteResumen["periodo"],
    totalOperaciones: Number(r.totalOperaciones ?? 0),
    operacionesPagadas: Number(r.operacionesPagadas ?? 0),
    operacionesRechazadas: Number(r.operacionesRechazadas ?? 0),
    operacionesCanceladas: Number(r.operacionesCanceladas ?? 0),
    montoTotal: Number(r.montoTotal ?? 0),
    unidadesVendidas: Number(r.unidadesVendidas ?? 0),
    ticketPromedio: Number(r.ticketPromedio ?? 0),
    topProductos: Array.isArray(r.topProductos) ? r.topProductos as ReporteResumen["topProductos"] : [],
    ventasPorCategoria: Array.isArray(r.ventasPorCategoria) ? r.ventasPorCategoria as ReporteResumen["ventasPorCategoria"] : [],
    serie: Array.isArray(r.serie) ? r.serie as ReporteResumen["serie"] : [],
    inventario: {
      totalProductos: Number(inventario.totalProductos ?? 0),
      stockCritico: Number(inventario.stockCritico ?? 0),
      enOferta: Number(inventario.enOferta ?? 0),
    },
    totalUsuarios: Number(r.totalUsuarios ?? 0),
  };
}
