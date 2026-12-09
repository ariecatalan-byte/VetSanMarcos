# Guia tecnica para defensa - Vet San Marcos

## Resumen del sistema

Vet San Marcos es una tienda veterinaria separada en dos proyectos:

- Frontend: React 19, TypeScript y Vite.
- Backend: Java 17 y Spring Boot 3.
- Base de datos: MariaDB/MySQL de XAMPP, puerto `3306`.
- Seguridad: Spring Security con JWT access y refresh token.
- Documentacion: Springdoc/OpenAPI con Swagger UI.
- Comunicacion: Axios desde React hacia la API REST.

URLs locales:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- API REST: `http://localhost:8080/api/v1`
- Swagger: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- MariaDB/MySQL XAMPP: puerto `3306`, base `vetsanmarcos`

## 1. Controller, Service, Repository y DTO

### Controller

El Controller recibe las peticiones HTTP, mapea rutas y metodos, valida el body con `@Valid` y controla las respuestas HTTP.

Archivo principal de productos:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/controller/ProductoController.java`

Ejemplo:

- `@RestController`: convierte respuestas Java/objetos a JSON.
- `@RequestMapping("/api/v1/productos")`: define la ruta base.
- `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping` y `@DeleteMapping`: definen operaciones REST.
- `@PreAuthorize`: permite o rechaza segun rol.
- `ResponseEntity`: permite devolver estado HTTP como 200, 201, 204, 403 o 404.

### Service

El Service contiene la logica de negocio que no corresponde entregar al Controller.

Archivos principales:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/service/ProductoService.java`
- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/service/BoletaService.java`

Responsabilidades demostrables:

- Buscar el usuario autenticado.
- Validar stock disponible.
- Calcular precios y totales usando el precio almacenado en MySQL.
- Aplicar descuentos existentes.
- Crear la boleta y sus detalles.
- Descontar stock si el pago fue aprobado.
- Devolver stock si se cancela una boleta pagada o enviada.
- Validar transiciones de estado permitidas.

`@Transactional` garantiza que la operacion se complete completa o se revierta ante error.

### Repository

El Repository realiza persistencia con Spring Data JPA.

Ejemplo:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/repository/ProductoRepository.java`
- Extiende `JpaRepository<Producto, Long>`.
- Ya incluye metodos CRUD heredados como `findAll`, `findById`, `save` y `delete`.
- Contiene consultas personalizadas para buscar por categoria, nombre, descripcion y precio.
- Usa bloqueo pesimista `PESSIMISTIC_WRITE` en `findByIdForUpdate` para evitar vender mas stock del disponible.

Tambien existen repositorios para usuarios, categorias, boletas, detalle de boleta y refresh tokens.

### DTO

DTO significa Data Transfer Object.

Sirve para:

- Recibir solo los datos que el frontend debe enviar.
- No exponer directamente todas las propiedades de una entidad JPA.
- Validar datos antes de llegar a la entidad o base de datos.
- Separar el contrato de la API del modelo interno de persistencia.

Ejemplo principal:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/dto/ProductoRequest.java`

Validaciones visibles:

- Nombre obligatorio y longitud maxima.
- Precio obligatorio y mayor a cero.
- Stock obligatorio y no negativo.
- Descuento entre 0 y 100.

Ejemplo de flujo:

`React -> ProductoRequest/JSON -> @Valid -> Controller -> ProductoService -> Repository -> MariaDB/MySQL`

## 2. Swagger/OpenAPI

La configuracion principal esta en:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/config/OpenApiConfig.java`

Contiene:

- `@SecurityScheme`: configura el boton Authorize con un JWT de tipo Bearer.
- `@Bean OpenAPI`: define titulo, version, descripcion y contacto.
- Ruta Swagger definida en `application.properties`:
  - `springdoc.swagger-ui.path=/swagger-ui.html`
  - `springdoc.api-docs.path=/v3/api-docs`

Los textos visibles de los endpoints estan en los controllers:

- `@Tag(name = "Productos", description = "...")`
- `@Operation(summary = "...", description = "...")`
- `@ApiResponse` y `@ApiResponses`

Para probar:

1. Ejecutar el login en `POST /api/v1/auth/login`.
2. Copiar `accessToken`.
3. Pulsar Authorize en Swagger.
4. Escribir `Bearer <accessToken>`.
5. Ejecutar GET, POST, PUT, PATCH y DELETE segun los permisos.

## 3. Cambiar el puerto del backend

El puerto esta en:

- `VetSanMarcos_BACKEND/src/main/resources/application.properties`
- Variable: `server.port=8080`

Para cambiarlo, por ejemplo a `8081`:

```properties
server.port=8081
```

Luego se deben cambiar las conexiones del frontend:

- `VetSanMarcos/src/config.ts`
- `VITE_API_URL=http://localhost:8081/api/v1` en el archivo `.env`

Tambien debe coincidir CORS:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/config/SecurityConfig.java`

El puerto del backend no define por si solo los datos del catalogo. El catalogo aparece al combinar:

- Ruta frontend `/productos`.
- Llamada Axios `GET /productos`.
- Controller `ProductoController`.
- `ProductoService` y `ProductoRepository.buscar(...)`.
- Tabla MySQL `productos`.

Si cambias solo el puerto, actualiza frontend, CORS y URLs del navegador. Si cambias el puerto sin reiniciar el backend o sin crear la base, el catalogo no aparecera.

## 4. Endpoints de productos

Definicion base:

- `ProductoController.java`
- `@RequestMapping("/api/v1/productos")`

Operaciones:

| Metodo | URL | Permiso | Funcion |
|---|---|---|---|
| GET | `/api/v1/productos` | Publico | Listar paginado |
| GET | `/api/v1/productos/{id}` | Publico | Consultar detalle |
| POST | `/api/v1/productos` | ADMIN | Crear |
| PUT | `/api/v1/productos/{id}` | ADMIN | Actualizar |
| PATCH | `/api/v1/productos/{id}/stock` | ADMIN o VENDEDOR | Cambiar stock |
| DELETE | `/api/v1/productos/{id}` | ADMIN | Desactivar producto |

Filtros disponibles en GET:

- `categoriaId`
- `busqueda`
- `precioMax`
- `page`
- `size`

Ejemplo:

```text
http://localhost:8080/api/v1/productos?page=0&size=12
http://localhost:8080/api/v1/productos/1
http://localhost:8080/api/v1/productos?busqueda=perro
http://localhost:8080/api/v1/productos?precioMax=20000
```

Al cambiar la URL en el navegador:

- Si agregas `/1`, consultaras el detalle.
- Si agregas `?page=1&size=5`, cambiaras la paginacion.
- Si agregas `?busqueda=...`, filtraras por texto.
- Si agregas `?categoriaId=1`, filtraras por categoria.

El frontend llama estos endpoints desde:

- `VetSanMarcos/src/api/catalogo.ts`
- `VetSanMarcos/src/api/cliente.ts`

## 5. Roles de usuarios

Definicion backend:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/entity/Rol.java`

```java
public enum Rol {
    ADMIN,
    VENDEDOR,
    CLIENTE
}
```

Explicacion del rol:

- `ADMIN`: administra usuarios, productos, categorias, ordenes y reportes.
- `VENDEDOR`: accede al panel, revisa productos y modifica stock.
- `CLIENTE`: navega, usa el carrito, compra y consulta solo sus operaciones.

El panel frontend representa los permisos traducidos en:

- `VetSanMarcos/src/utils/permisos.ts`

Las rutas estan protegidas en:

- `VetSanMarcos/src/App.tsx`
- `VetSanMarcos/src/components/layout/RutaProtegida.tsx`

Pero el backend vuelve a proteger cada endpoint con:

- `@PreAuthorize("hasRole('ADMIN')")`
- `@PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")`
- `@PreAuthorize("hasAnyRole('ADMIN','VENDEDOR','CLIENTE')")`

Por ejemplo, editar productos solo esta permitido para ADMIN.

## 6. Tiempo del token

El access token y el refresh token se configuran en:

- `VetSanMarcos_BACKEND/src/main/resources/application.properties`
- `app.jwt.expiration-ms=3600000`: access token, por defecto una hora.
- `app.jwt.refresh-expiration-ms=604800000`: refresh token, por defecto siete dias.

El tiempo se expresa en milisegundos.

Ejemplos:

- 20 minutos: `1200000`
- 1 hora: `3600000`
- 1 dia: `86400000`
- 7 dias: `604800000`

La vigencia se aplica al crear JWT en:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/security/JwtService.java`

Importante:

- Access token: acompana las solicitudes protegidas como `Authorization: Bearer <token>`.
- Refresh token: renueva el access token sin pedir nuevamente la contrasena.

## 7. Donde se guarda la sesion y el token

Access token:

- Se guarda en `localStorage` con la clave `vetsanmarcos:accessToken`.
- La variable `accessToken` de `VetSanMarcos/src/api/cliente.ts` lo carga al iniciar.
- Se elimina al cerrar sesion o cuando la renovacion ya no es valida.

La sesion se restaura al recargar con `GET /api/v1/auth/me`. Si el access token expiro,
el cliente intenta renovarlo una vez con `POST /api/v1/auth/refresh` y la cookie HttpOnly.
Las solicitudes simultaneas comparten una sola renovacion.

Refresh token:

- Backend: tabla `refresh_tokens`.
- Se guarda como hash SHA-256, no como texto plano.
- Frontend: cookie HttpOnly llamada `refreshToken`.
- Configuracion en `AuthController.crearSesion(...)`.
- Politicas: `HttpOnly`, `SameSite=Strict` y `path=/api/v1/auth`.

El frontend mantiene el usuario autenticado en:

- `VetSanMarcos/src/context/AuthContext.tsx`

El acceso a endpoints protegidos envia el access token en:

- `VetSanMarcos/src/api/cliente.ts`

El frontend no usa `localStorage` para usuarios, productos, compras ni stock; solo
guarda el access token JWT. El refresh token permanece protegido por `HttpOnly`.

## 8. Proteccion de rutas y endpoints

### React

- `App.tsx` define las rutas privadas.
- `RutaProtegida.tsx` verifica usuario y permiso.
- `/perfil`, `/checkout` y `/compra/...` requieren sesion.
- `/admin/...` requiere `panel:acceder` y permisos adicionales.
- Escribir una URL directa no es suficiente si el frontend rechaza el permiso.

### Backend

- `SecurityConfig.java` configura filtros, CORS y rutas publicas.
- `JwtAuthenticationFilter.java` lee `Authorization: Bearer ...`, valida firma y vigencia.
- `@PreAuthorize` restringe acciones segun rol.
- Los controladores vuelven a comprobar la propiedad privada de las boletas.

Ejemplo: un CLIENTE no puede consultar una boleta ajena.

### CORS

Configurado en `SecurityConfig.java`:

- Permite `http://localhost:5173`.
- Permite los metodos GET, POST, PUT, PATCH y DELETE.
- La autenticacion del frontend usa el encabezado Bearer.

## 9. Errores y respuestas HTTP

Errores globales:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/exception/GlobalExceptionHandler.java`

Maneja:

- `400 Bad Request` para validaciones y reglas invalidas.
- `401 Unauthorized` para credenciales o token invalido.
- `403 Forbidden` para permisos insuficientes.
- `404 Not Found` para recursos inexistentes.
- `204 No Content` al eliminar/desactivar un recurso.
- `201 Created` al crear producto o boleta.

El frontend convierte errores en:

- `ApiError` dentro de `VetSanMarcos/src/api/cliente.ts`.
- Componentes `Alerta`, `EstadoCarga` y estados locales de formularios muestran mensajes al usuario.

## 10. Conexiones frontend -> backend -> MySQL

Configuracion Axios:

- `VetSanMarcos/src/config.ts`: URL base `http://localhost:8080/api/v1`.
- `VetSanMarcos/src/api/cliente.ts`: crea Axios y agrega el JWT guardado en `localStorage`.
- El cliente envia credenciales para que el navegador adjunte la cookie HttpOnly de refresh.
- `VetSanMarcos/src/api/catalogo.ts`: obtiene y modifica productos/categorias.
- `VetSanMarcos/src/api/ordenes.ts`: crea y consulta boletas.

Catalogo:

```text
Productos.tsx
  -> useDatos()
  -> productosApi.listar()
  -> http.get("/productos")
  -> Axios + API_URL
  -> ProductoController.listar()
  -> ProductoService.listar()
  -> ProductoRepository.buscar()
  -> tabla MySQL productos
```

Compra:

```text
Checkout.tsx
  -> ordenesApi.crear()
  -> POST /api/v1/compras
  -> JWT + usuario autenticado
  -> BoletaController.crear()
  -> BoletaService.crear()
  -> valida stock
  -> obtiene precio real desde MySQL
  -> crea boleta y detalles
  -> descuenta stock
  -> devuelve JSON al frontend
```

El frontend envia el ID y la cantidad. No envia el precio final como dato confiable. El backend obtiene el precio de la entidad `Producto` en MySQL y calcula el total.
El carrito persiste en `localStorage` unicamente IDs de productos y cantidades; los precios y demas datos de negocio se vuelven a consultar al backend.

## 11. Configuracion MariaDB/MySQL XAMPP

Archivo principal:

- `VetSanMarcos_BACKEND/pom.xml`: Spring Boot `3.5.0` y driver MariaDB.
- `application.properties`: URL, usuario, contrasena y dialecto MariaDB.
- Flyway aplica el esquema inicial desde `src/main/resources/db/migration/`; `ddl-auto=update` se mantiene para compatibilidad con esquemas locales existentes.
- `application-mysql.properties`: configuracion alternativa por variables de entorno.

Conexion por defecto:

```text
jdbc:mariadb://localhost:3306/vetsanmarcos
usuario: root
contraseña: vacia en XAMPP local
```

Las variables `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` permiten adaptar la conexion
al equipo donde se ejecute.

Tablas principales:

- `usuarios`
- `productos`
- `categorias`
- `boletas`
- `detalle_boleta`
- `refresh_tokens`

JPA crea/actualiza tablas con:

- `spring.jpa.hibernate.ddl-auto=update`

El DataLoader carga datos de prueba solo si no existen usuarios:

- `VetSanMarcos_BACKEND/src/main/java/com/vetsanmarcos/config/DataLoader.java`

## 12. Todos los productos con el mismo precio

Estado actual:

- El proyecto NO tiene todos los productos al mismo precio.
- Los precios provienen de MySQL y fueron cargados por `DataLoader`.
- La compra recalcula desde el precio de base de datos.

Para aplicar un precio uniforme sin cambiar el codigo Java:

```sql
USE vetsanmarcos;
UPDATE productos
SET precio = 10000,
    descuento = 0;
```

Si se desea otro monto, reemplazar `10000`.

Para aplicar el cambio al DataLoader para futuras bases nuevas:

- Cambiar los `new BigDecimal("45990")`, `7990` y `12990` a un mismo valor.
- Agregar o dejar `descuento = 0` para evitar rebajas distintas.

Nota de seguridad:

- Usar el precio uniforme solo como requisito visual o demostrativo.
- Para compras reales, el backend debe seguir calculando el precio desde MySQL y validar el DTO, no confiar en el precio enviado por React.

## 13. Preguntas probables del profesor y respuesta breve

### ¿Que hace el Controller?

Recibe HTTP, valida el request y llama al Service o Repository. No debe ser la unica capa que contenga toda la logica de negocio.

### ¿Que hace el Service?

Implementa reglas de negocio: stock, precios, boletas, estados y transacciones.

### ¿Que hace el Repository?

Accede a la base de datos usando Spring Data JPA y consultas SQL mediante JPQL.

### ¿Para que sirve el DTO?

Define el contrato de entrada/salida y valida datos sin exponer directamente entidades JPA.

### ¿Donde esta Swagger?

En `OpenApiConfig.java`, `application.properties` y las anotaciones de los Controllers.

### ¿Como cambio el puerto?

Cambio `server.port` y despues actualizo `VITE_API_URL`, CORS y cualquier URL documentada.

### ¿Donde estan los endpoints de productos?

En `ProductoController.java`; la ruta base es `/api/v1/productos`.

### ¿Donde estan los roles?

En el enum `Rol` y en `@PreAuthorize`/`SecurityConfig`; React tambien tiene una matriz equivalente en `permisos.ts`.

### ¿Donde cambia la vigencia del token?

En `app.jwt.expiration-ms` y `app.jwt.refresh-expiration-ms`.

### ¿Donde se guarda la sesion?

Access token en `localStorage`; refresh token en cookie HttpOnly y hash en MariaDB/MySQL.

### ¿Como se protege una ruta?

React usa `RutaProtegida` y permisos por rol. Spring Security usa JWT, `SecurityFilterChain`, filtro JWT y `@PreAuthorize`.

### ¿Como llega el dato de la compra al backend?

Checkout envia IDs y cantidades. El backend consulta productos en MySQL, valida stock, obtiene precios y calcula el total.

### ¿Como se rechaza a un usuario sin permiso?

El frontend muestra Acceso denegado y el backend devuelve 403 mediante Spring Security o `GlobalExceptionHandler`.

### ¿Como se evita que un cliente vea boletas ajenas?

`BoletaController.detalle(...)` compara el usuario autenticado con el propietario de la boleta y devuelve 403 si no coincide.
