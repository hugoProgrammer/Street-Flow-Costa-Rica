# Street Flow

Comercio electrónico de ropa urbana y cultura skate para el mercado de Costa Rica.
Proyecto del curso **Desarrollo de Aplicaciones** (Universidad Hispanoamericana, III cuatrimestre 2026).

## Funcionalidades

**Tienda (cliente)**
- Registro, inicio y cierre de sesión
- Catálogo con búsqueda por nombre o SKU y filtros por categoría y marca
- Detalle de producto con variantes (talla y color) y stock
- Carrito de compras
- Checkout con direcciones, costo de envío por provincia e IVA (pago simulado)
- Historial de pedidos y comprobante imprimible en PDF

**Administración**
- Panel con indicadores de ventas
- Gestión de pedidos y cambio de estado
- Control de inventario con movimientos (entrada, merma, devolución, ajuste)
- Reportes de ventas, productos más vendidos, clientes nuevos y stock bajo

## Tecnologías

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 7 · PostgreSQL 16 (Docker) · zod · bcryptjs · jose (JWT)

## Requisitos

- Node.js 20 o superior (desarrollado con 25.6.0)
- Docker y Docker Compose
- Git

## Instalación

1. Clonar el repositorio e instalar dependencias:

   ```bash
   git clone <URL-DEL-REPOSITORIO>
   cd street-flow
   npm install
   ```

2. Crear el archivo de variables de entorno:

   ```bash
   cp .env.example .env
   ```

   Abrir `.env` y reemplazar `SESSION_SECRET` por un texto largo y aleatorio. Una forma de generarlo:

   ```bash
   openssl rand -base64 32
   ```

3. Levantar la base de datos:

   ```bash
   docker compose up -d
   ```

4. Crear las tablas y cargar los datos de prueba:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npx prisma db seed
   ```

5. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abrir <http://localhost:3000>.

## Cuentas de prueba (solo desarrollo)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@streetflow.cr | Admin123! |
| Cliente | cliente@streetflow.cr | Cliente123! |

El panel de administración está en <http://localhost:3000/admin>.

## Imágenes

Las imágenes se sirven desde `public/` por convención de nombres:

- `public/productos/<slug-del-producto>-1.jpg`
- `public/categorias/<slug-de-la-categoria>.jpg`
- `public/inicio/hero.jpg`

## Estructura

```
actions/      Server Actions (auth, carrito, pedidos, admin)
app/          Rutas: (tienda), (auth), admin
components/   Componentes de interfaz
lib/          Prisma, sesión, validaciones y consultas (lib/data)
prisma/       schema.prisma, migraciones y seed
```

## Alcance y limitaciones

El sistema se evalúa en un entorno académico controlado, con datos de prueba:

- El pago es simulado (sin pasarela real) y el comprobante no es factura electrónica de Hacienda.
- Los productos y usuarios se cargan con el seed; no hay pantallas de alta de producto ni de gestión de usuarios.
- El IVA y las tarifas de envío se guardan en base de datos (`Parametro` y `TarifaEnvio`) y se modifican allí.
- Sin recuperación de contraseña por correo.

## Equipo

Hugo Trejos (líder y desarrollo) · Jahir Rodríguez · Kevin Lezcano (pruebas) · Isabel Alvarado (diseño) · Nikol Murillo (análisis y diseño)
