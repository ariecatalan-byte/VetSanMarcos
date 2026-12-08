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
| Historial | ✅ | El cliente obtuvo una boleta en `/boletas/mis`. |
| Cancelación | ✅ | Boleta pasó a `CANCELADA` y stock volvió de 44 a 45. |
| Recarga de sesión React | ✅ | F5 en `/admin` restauró al administrador y mostró el Dashboard. |
| Pruebas unitarias backend | ✅ | 3 pruebas, 0 fallos, 0 errores, 0 omitidas. |

Los casos de bloqueo por intentos, pago rechazado, aislamiento con dos clientes, cierre de sesión, expiración y reportes requieren ejecución manual separada.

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
| 13 | Persistencia de sesión segura | Iniciar sesión y recargar (F5) | La sesión se restaura desde cookie HttpOnly; el carrito temporal queda vacío | | |
| 14 | Cierre de sesión | Cerrar sesión | Vuelve a invitado; `/perfil` redirige a login; refresh token revocado | | |
| 15 | Expiración | Con `JWT_ACCESS_MS=20000` esperar y navegar | El token se renueva solo; con refresh vencido pide login | | |
| 16 | Compra completa | Agregar al carrito → Checkout → Pagar (aprobado) | Boleta N°, stock descontado en BD | | |
| 17 | Pago rechazado | Elegir "rechazado" | Pantalla de error; stock intacto; queda en historial | | |
| 18 | Historial | Perfil → "Mis compras" | Aparece la compra con id, fecha, estado y total | | |
| 19 | Aislamiento | Con otro cliente abrir `/#/compra/exitosa/<id ajeno>` | 403 "No puedes consultar información de otro usuario" | | |
| 20 | Estados (admin) | Boleta → Enviada → Entregada; otra → Cancelada | Estado cambia; cancelar devuelve stock | | |
| 21 | Reportes | Admin → Reportes, cambiar periodo, hacer una compra y Actualizar | Cifras coinciden con las órdenes y suben tras la compra | | |
| 22 | Swagger | `http://localhost:8080/swagger-ui.html` → Authorize → probar GET/POST/PUT/PATCH/DELETE | Operaciones CRUD responden con el código HTTP correcto | | |
