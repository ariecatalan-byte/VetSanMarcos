# 🐾 Vet San Marcos — Frontend (Evaluación Parcial 3, DSY1104)

Tienda veterinaria en **React 19 + TypeScript + Vite + Bootstrap 5**, conectada por **API REST** al backend
Spring Boot ([`VetSanMarcos_BACKEND`](https://github.com/ariecatalan-byte/VetSanMarcos_BACKEND)).
La aplicación obtiene usuarios, productos, categorías y compras de la API REST y de MariaDB/MySQL. El access token JWT se guarda en `localStorage` como `vetsanmarcos:accessToken` para restaurar la sesión al recargar. El carrito vive en memoria.

**Equipo:** Ariel Catalán · Vinc González — Duoc UC, 2026.

## Cómo ejecutarlo

Requiere Node.js 18+ y el backend corriendo (ver su README; por defecto en `http://localhost:8080`).

```bash
npm install
cp .env.example .env     # solo si el backend NO está en http://localhost:8080/api
npm run dev              # → http://localhost:5173
npm run build            # tsc + vite build
```

## Cuentas de prueba (las crea el backend al iniciar con la BD vacía)

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@duoc.cl | Admin1234 |
| Vendedor | vendedor@duoc.cl | Vendedor1234 |
| Cliente | cliente@duoc.cl | Cliente1234 |

## Qué cambió en EP3

| Tema | Implementación |
|---|---|
| React 19 | `react@19`, `@types/react@19` |
| Persistencia | Productos, categorías, usuarios y compras se consultan y modifican mediante la API (`src/api/`). El carrito es temporal y vive en memoria; solo el JWT de acceso se guarda en `localStorage` |
| Cliente HTTP | `src/api/cliente.ts` (Axios): adjunta el JWT desde `localStorage` y convierte errores de red/servidor en mensajes |
| Sesión | `AuthContext`: login/registro/logout contra `/api/auth/*`; access token en `localStorage`. La sesión válida se restaura al recargar; el registro inicia la sesión |
| Rutas protegidas | `RutaProtegida` redirige a `/login` si no hay sesión y muestra "acceso denegado" según rol. Checkout, boletas y perfil exigen sesión |
| Permisos en la UI | `utils/permisos.ts` oculta menús y botones; **el backend vuelve a validar** cada endpoint |
| Compra | `POST /api/compras`: el servidor recalcula precios y valida stock; queda asociada al usuario autenticado |
| Historial | `Perfil` → `GET /api/compras/mis` (solo las del usuario). Admin: `GET /api/compras` y por usuario |
| Estados de orden | Admin: pagada → enviada → entregada / cancelada (devuelve stock) en la boleta |
| Reportes | `GET /reportes/resumen?periodo=semana\|mes\|anio\|todo`: tarjetas, gráfico de barras, tabla de más vendidos, ventas por categoría |
| Errores | `EstadoCarga` (spinner / error + "Reintentar"), banner global si el backend no responde, mensajes de éxito/error en cada formulario |

## Estructura

```
src/
├── main.tsx · App.tsx           Entrada, providers y mapa de rutas
├── config.ts                    URL de la API (VITE_API_URL)
├── api/                         cliente.ts (Axios + JWT) · auth · catalogo · usuarios · ordenes (+reportes)
├── types/                       Interfaces y tipos (Usuario, Producto, Orden, ReporteResumen...)
├── context/                     AuthContext (sesión) · DatosContext (catálogo) · CarritoContext
├── hooks/                       useFormulario (validación) · useCarga (peticiones a la API)
├── utils/                       permisos, validaciones, formato, filtros, estados de orden
├── components/                  comunes · layout · formularios · productos · ordenes · admin
└── pages/                       tienda/ (públicas y de cliente) · admin/ (panel)
```

## Seguridad (resumen)

- Contraseñas: nunca se guardan en el navegador; solo viajan al backend, que las almacena con BCrypt.
- El refresh token no es accesible para JavaScript (`HttpOnly`); un 401 intenta renovar la sesión activa una sola vez y, si falla, se cierra la sesión.
- `.env` está en `.gitignore`; no hay secretos en el frontend.

## Pruebas

Ver [`docs/PRUEBAS_INTEGRACION.md`](docs/PRUEBAS_INTEGRACION.md) (matriz de casos frontend ⇄ backend ⇄ BD).
