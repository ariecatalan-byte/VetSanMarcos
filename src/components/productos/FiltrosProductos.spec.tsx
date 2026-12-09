import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { FiltrosProductos as Filtros } from "../../utils/productos";
import { FiltrosProductos } from "./FiltrosProductos";

function FiltrosConEstado() {
  const [filtros, setFiltros] = useState<Filtros>({ categoriaId: "todas", precioMax: null, texto: "" });
  return (
    <>
      <FiltrosProductos filtros={filtros} onCambio={setFiltros} categorias={[]} precioMaximoCatalogo={50000} />
      <output id="filtroActual">{filtros.texto}</output>
    </>
  );
}

describe("FiltrosProductos", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", { value: true, configurable: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("propaga la búsqueda al estado controlado y permite limpiar los filtros", () => {
    act(() => root.render(<FiltrosConEstado />));
    const buscador = container.querySelector<HTMLInputElement>("#buscador");
    expect(buscador).not.toBeNull();

    act(() => {
      if (buscador === null) throw new Error("No se renderizó el buscador");
      const establecerValor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      if (establecerValor === undefined) throw new Error("No se encontró el setter del input");
      establecerValor.call(buscador, "alimento");
      buscador.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(container.querySelector("#filtroActual")?.textContent).toBe("alimento");
    const limpiar = [...container.querySelectorAll("button")].find((boton) => boton.textContent === "Limpiar");
    expect(limpiar).toBeDefined();
    act(() => limpiar?.click());
    expect(container.querySelector("#filtroActual")?.textContent).toBe("");
  });
});
