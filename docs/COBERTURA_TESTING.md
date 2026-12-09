# Cobertura de pruebas del frontend

Las pruebas usan Jasmine, Karma y jsdom. Ejecuta `npm test` desde la raíz del frontend; el comando compila y ejecuta los archivos `src/**/*.spec.ts` y `src/**/*.spec.tsx`.

| Archivo | Casos cubiertos |
|---|---|
| `src/components/comunes/Alerta.spec.tsx` | Renderizado del contenido, callback de cierre y ausencia del botón opcional |
| `src/components/productos/FiltrosProductos.spec.tsx` | Cambio del estado controlado al escribir y limpieza de filtros |
| `src/utils/carritoStorage.spec.ts` | Guardar/recuperar IDs y cantidades; descartar datos inválidos y JSON corrupto |

**Ejecución validada:** 5 pruebas aprobadas. También se validó el build con `npm run build`.

La cobertura actual es focalizada: verifica componentes y persistencia local del carrito, pero no sustituye pruebas de navegador extremo a extremo ni pruebas de integración HTTP con el backend.
