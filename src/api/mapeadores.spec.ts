import { aProductoBackend, adaptarUsuario } from "./mapeadores";

describe("contrato de autenticación y productos", () => {
  it("reconoce ambos nombres de rol administrador del backend", () => {
    expect(adaptarUsuario({ id: 1, rol: "ADMIN" }).rol).toBe("administrador");
    expect(adaptarUsuario({ id: 2, rol: "ADMINISTRADOR" }).rol).toBe("administrador");
  });

  it("serializa el producto con los nombres de campos que espera la API", () => {
    expect(aProductoBackend({
      nombre: "Alimento",
      categoriaId: "4",
      especie: "Perro",
      precio: 12500,
      descuento: 0,
      stock: 10,
      stockCritico: 2,
      descripcion: "Alimento para perros",
      imagen: "alimento.png",
    })).toEqual({
      nombre: "Alimento",
      descripcion: "Alimento para perros",
      especie: "Perro",
      precio: 12500,
      stock: 10,
      stockCritico: 2,
      imagenUrl: "alimento.png",
      descuento: 0,
      categoriaId: 4,
    });
  });
});
