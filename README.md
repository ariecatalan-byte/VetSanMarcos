# 🐾 Vet San Marcos — Frontend (Evaluación Parcial 3, DSY1104)

Tienda veterinaria en **React 19 + TypeScript + Vite + Bootstrap 5**, conectada por **API REST** al backend
Spring Boot ([`VetSanMarcos_BACKEND`](https://github.com/ariecatalan-byte/VetSanMarcos_BACKEND)).
La aplicación obtiene usuarios, productos, categorías y compras de la API REST versionada y de MariaDB/MySQL. El access token JWT se guarda en `localStorage` como `vetsanmarcos:accessToken`; el carrito persiste únicamente IDs y cantidades en `localStorage`, mientras precios, productos, usuarios y compras permanecen en el backend.

**Equipo:** Ariel Catalán · Vinc González — Duoc UC, 2026.

## Cómo ejecutarlo

Requiere Node.js 18+ y el backend corriendo (ver su README; por defecto en `http://localhost:8080`).

```bash
npm install
cp .env.example .env     # solo si el backend NO está en http://localhost:8080/api/v1
npm run dev              # → http://localhost:5173
npm run build            # tsc + vite build
npm test                 # Jasmine + Karma en jsdom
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
| Persistencia | Productos, categorías, usuarios y compras usan la API (`src/api/`). El carrito guarda solo IDs y cantidades en `localStorage`; los precios se leen del catálogo del backend |
| Cliente HTTP | `src/api/cliente.ts` (Axios): adjunta el JWT desde `localStorage` y convierte errores de red/servidor en mensajes |
| Sesión | `AuthContext`: login/registro/logout contra `/api/v1/auth/*`; access token en `localStorage` y refresh token en cookie HttpOnly. La sesión se valida al recargar y renueva el access token al expirar |
| Rutas protegidas | `RutaProtegida` redirige a `/login` si no hay sesión y muestra "acceso denegado" según rol. Checkout, boletas y perfil exigen sesión |
| Permisos en la UI | `utils/permisos.ts` oculta menús y botones; **el backend vuelve a validar** cada endpoint |
| Compra | `POST /api/v1/compras`: el servidor recalcula precios y valida stock; queda asociada al usuario autenticado |
| Historial | `Perfil` → `GET /api/v1/compras/mis` (solo las del usuario). Admin: `GET /api/v1/compras` y por usuario |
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

`npm test` ejecuta Jasmine mediante Karma y cubre renderizado, props, eventos, estado de filtros, persistencia del carrito y mapeo de roles/productos de la API. Ver [`docs/COBERTURA_TESTING.md`](docs/COBERTURA_TESTING.md) y [`docs/PRUEBAS_INTEGRACION.md`](docs/PRUEBAS_INTEGRACION.md) para resultados y pruebas frontend ⇄ backend ⇄ BD.

## Relación con la base HTML del anexo

La plantilla HTML se usa como referencia de vistas y navegación; su temática de videojuegos no reemplaza la identidad veterinaria. React ya implementa catálogo, detalle, categorías, ofertas, carrito/checkout, registro/login, contacto, nosotros/blog y el panel con productos, categorías, usuarios, órdenes y reportes.
