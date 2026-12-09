import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Alerta } from "./Alerta";

describe("Alerta", () => {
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

  it("muestra el contenido y ejecuta el cierre recibido por props", () => {
    const alCerrar = jasmine.createSpy("alCerrar");

    act(() => root.render(<Alerta tipo="danger" onCerrar={alCerrar}>No se pudo guardar</Alerta>));

    expect(container.querySelector('[role="alert"]')?.textContent).toContain("No se pudo guardar");
    const boton = container.querySelector<HTMLButtonElement>('[aria-label="Cerrar"]');
    expect(boton).not.toBeNull();
    act(() => boton?.click());
    expect(alCerrar).toHaveBeenCalledTimes(1);
  });

  it("omite el botón de cierre cuando no recibe esa prop", () => {
    act(() => root.render(<Alerta tipo="success">Guardado</Alerta>));
    expect(container.textContent).toContain("Guardado");
    expect(container.querySelector('[aria-label="Cerrar"]')).toBeNull();
  });
});
