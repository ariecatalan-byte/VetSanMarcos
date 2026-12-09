import { guardarCarrito, leerCarrito } from "./carritoStorage";

describe("persistencia del carrito", () => {
  beforeEach(() => localStorage.clear());

  it("guarda y recupera solo identificadores y cantidades", () => {
    const items = [{ idProducto: "12", cantidad: 2 }];

    guardarCarrito(items);

    expect(leerCarrito()).toEqual(items);
    expect(localStorage.getItem("vetsanmarcos:carrito")).toBe(JSON.stringify(items));
  });

  it("descarta entradas inválidas y limpia JSON corrupto", () => {
    localStorage.setItem("vetsanmarcos:carrito", JSON.stringify([
      { idProducto: "12", cantidad: 1 },
      { idProducto: "13", cantidad: 0 },
      { idProducto: 14, cantidad: 2 },
    ]));
    expect(leerCarrito()).toEqual([{ idProducto: "12", cantidad: 1 }]);

    localStorage.setItem("vetsanmarcos:carrito", "{");
    expect(leerCarrito()).toEqual([]);
    expect(localStorage.getItem("vetsanmarcos:carrito")).toBeNull();
  });
});
