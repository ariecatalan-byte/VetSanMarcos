# Pruebas de integración — Vet San Marcos (EP3)

**Cómo ejecutarlas:** levantar backend (`mvn spring-boot:run`) y frontend (`npm run dev`); usar las cuentas de prueba del README.
Las pruebas automatizadas del backend (`mvn test`) cubren los casos marcados con 🤖 y se documentan en
`VetSanMarcos_BACKEND/docs/PRUEBAS_INTEGRACION.md`.

> Resultados verificables añadidos el 7 de diciembre de 2026. Los casos marcados como pendientes requieren ejecución manual adicional.

## Resultado ejecutado el 7-12-2026

| Caso | Resultado | Evidencia ejecutada |
|---|---|---|
| Conexión frontend-backend-MySQL | ✅ | Catálogo público respondió con 12 productos desde MySQL. |
| Login administrador | ✅ | `admin@duoc.cl` inició sesión y devolvió rol `ADMIN`, `accessToken` y vigencia. |
| Login cliente | ✅ | `cliente@duoc.cl` inició sesión y devolvió rol `CLIENTE`. |
| Login vendedor | ✅ | `vendedor@duoc.cl` inició sesión y devolvió rol `VENDEDOR`. |
| Login incorrecto | ✅ | Usuario inexistente recibió `401` con credenciales inválidas. |
| Sin token | ✅ | `/auth/me` rechazó la solicitud sin JWT con `401`. |
| Cliente intenta crear producto | ✅ | Recibió `403 Forbidden`. |
| Vendedor modifica stock | ✅ | Patch de stock recibió `200` y persistió el nuevo stock. |
| CRUD productos admin | ✅ | Crear `201`, editar `200`, cambiar stock `200` y desactivar temporal; producto de prueba eliminado. |
| Compra aprobada | ✅ | Stock cambió de 45 a 44 y se creó boleta `PAGADA` 1. |
| Historial | ✅ | El cliente obtuvo sus boletas desde `GET /api/v1/compras/mis`. |
| Cancelación | ✅ | Boleta pasó a `CANCELADA` y stock volvió de 44 a 45. |
| Recarga de sesión React | ✅ | F5 en `/admin` restauró al administrador y mostró el Dashboard. |
| Pruebas Jasmine/Karma | ✅ | `npm test`: 7 pruebas aprobadas de alertas, filtros, carrito y mapeo de roles/productos. |
| Creación de producto con ADMIN | ✅ | Prueba MockMvc con login real: `POST /api/v1/productos` devuelve 201 para ADMIN y 403 para CLIENTE. |
| Pruebas backend | ✅ | `mvnw test`: 6 pruebas (3 unitarias y 3 de integración), 0 fallos. |

La ejecución descrita arriba se amplía con las pruebas complementarias fechadas el 8 de diciembre.

### Ejecución complementaria del 8 de diciembre de 2026

| Prueba | Resultado | Evidencia |
|---|---|---|
| CRUD y persistencia MySQL | ✅ | En un esquema MySQL temporal aislado se crearon/editaron productos y usuarios, se actualizó stock y se creó/editó/eliminó una categoría. Los registros de producto, categoría y compra sobrevivieron al reinicio del backend. El esquema temporal se eliminó al terminar. |
| Compra completa desde React | ✅ | Frontend conectado al esquema MySQL temporal: login de cliente, catálogo, carrito y checkout aprobado. La boleta quedó pagada por `$1.554`; tras reiniciar el backend seguía en el historial y el stock era 5. |
| Validación de precios | ✅ | Producto de prueba a `$777`; la interfaz pidió 2 unidades y el backend calculó `$1.554`. Crear un producto con precio 0 fue rechazado con HTTP 400. |
| Sesión y protección de rutas en React | ✅ | En el frontend de desarrollo: login de ADMIN, recarga y restauración en `/admin`; sin sesión se redirigió a `/login`; CLIENTE recibió “Acceso denegado” al abrir `/admin`. |
| Permisos de VENDEDOR en React | ✅ | Puede acceder a productos; la interfaz deniega usuarios, órdenes y reportes. |
| Bloqueo y desbloqueo | ✅ | En MySQL temporal, tres contraseñas incorrectas dieron 401 y bloquearon la cuenta; ADMIN la desbloqueó y pudo iniciar sesión nuevamente. |
| Expiración y renovación JWT | ✅ | Access token temporal de 5 s expiró y recibió 401; el refresh rotó la cookie y el nuevo token autorizó. Logout revocó el refresh. |
| Pago rechazado y aislamiento | ✅ | El rechazo quedó en el historial sin descontar stock; un segundo cliente recibió 403 al consultar una boleta ajena. Cancelar una compra aprobada restauró stock. |
| Catálogo responsivo | ✅ | Revisado en Chrome a 390×844, 768×1024 y 1440×900. No se encontró desbordamiento horizontal. Capturas en [`docs/evidencias/`](evidencias/). |
| Swagger y CORS | ✅ | Swagger respondió HTTP 200. El preflight desde `http://localhost:5173` permitió el origen, los métodos REST y credenciales. |
| Validación automatizada | ✅ | `mvnw test`: 6 pruebas; `npm test`: 7 pruebas; `npm run build`: TypeScript y Vite completados. |

La compra de interfaz se ejecutó en una instancia frontend y un esquema MySQL temporales; el navegador de prueba permitió el acceso entre esos puertos alternativos. CORS se comprobó por separado para el origen normal del proyecto (`http://localhost:5173`). No se modificaron productos ni compras de la base MySQL habitual.

No se ejecutaron los casos que requieren apagar el backend, ni se hizo una compra de prueba contra el esquema MySQL habitual. Los CRUD y la compra completa sí se ejercitaron contra MySQL en un esquema aislado que se eliminó al finalizar.

| # | Caso | Pasos | Resultado esperado | Resultado | Evidencia |
|---|---|---|---|---|---|
| 1 | Conexión front ⇄ back ⇄ BD | Abrir `/#/productos` con el backend encendido | El catálogo se muestra con productos de la BD | | |
| 2 | Backend apagado | Apagar backend y recargar | Banner rojo "No se pudo conectar…" con botón Reintentar | | |
| 3 | Login correcto | Entrar con `cliente@duoc.cl` / `Cliente1234` | Sesión iniciada, navbar muestra el usuario | | |
| 4 | Login incorrecto | Contraseña errónea | Mensaje "Correo o contraseña incorrectos. Intentos restantes: 2" | | |
| 5 | Bloqueo | 3 intentos fallidos | Cuenta bloqueada; el admin la desbloquea en Usuarios | | |
| 6 | Rol cliente | Ir a `/#/admin` escribiendo la URL | "Acceso denegado" | | |
| 7 | Sin sesión | Ir a `/#/perfil` sin login | Redirige a `/login` | | |
| 8 | Rol vendedor | Entrar como vendedor | Ve productos/stock; NO ve usuarios, órdenes ni reportes (ni por URL) | | |
| 9 | Rol admin | Entrar como admin | Acceso a todo el panel | | |
| 10 | CRUD productos (admin) | Crear, editar, eliminar un producto | Cambios visibles en la tienda y persisten al recargar | | |
| 11 | CRUD categorías | Crear/editar/eliminar; intentar borrar una con productos | Mensaje de error 409 al borrar con productos | | |
| 12 | CRUD usuarios | Crear, editar rol, eliminar (con y sin compras) | Con compras queda "Desactivada" | | |
| 13 | Persistencia de sesión segura | Iniciar sesión y recargar (F5) | La sesión se restaura desde el JWT en `localStorage`; el carrito recupera sus IDs y cantidades | | |
| 14 | Cierre de sesión | Cerrar sesión | Vuelve a invitado; `/perfil` redirige a login; el JWT se elimina de `localStorage` | | |
| 15 | Expiración | Con `JWT_ACCESS_MS=20000` esperar y navegar | El token se renueva solo; con refresh vencido pide login | | |
| 16 | Compra completa | Agregar al carrito → Checkout → Pagar (aprobado) | Boleta N°, stock descontado en BD | | |
| 17 | Pago rechazado | Elegir "rechazado" | Pantalla de error; stock intacto; queda en historial | | |
| 18 | Historial | Perfil → "Mis compras" | Aparece la compra con id, fecha, estado y total | | |
| 19 | Aislamiento | Con otro cliente abrir `/#/compra/exitosa/<id ajeno>` | 403 "No puedes consultar información de otro usuario" | | |
| 20 | Estados (admin) | Boleta → Enviada → Entregada; otra → Cancelada | Estado cambia; cancelar devuelve stock | | |
| 21 | Reportes | Admin → Reportes, cambiar periodo, hacer una compra y Actualizar | Cifras coinciden con las órdenes y suben tras la compra | | |
| 22 | Swagger | `http://localhost:8080/swagger-ui.html` → Authorize → probar GET/POST/PUT/PATCH/DELETE | Operaciones CRUD responden con el código HTTP correcto | | |
