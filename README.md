# Trux Dashboard

Aplicación web para gestión operativa de cargamentos con roles:

- `SUPERADMIN`: revisa empresas y pedidos de viaje, aprueba/rechaza cargamentos.
- `CLIENT` (admin de empresa): crea cargamentos.
- `DRIVER` (conductor): visualiza cargamentos aprobados/disponibles.

Stack principal:

- Next.js App Router
- TypeScript
- Prisma
- PostgreSQL (Supabase)
- Tailwind CSS

## 1. Requisitos

- Node.js 20+
- npm 10+
- Base de datos PostgreSQL (recomendado Supabase)

## 2. Instalación

```bash
npm install
```

## 3. Variables de entorno

Crear/editar `.env`:

```env
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres?sslmode=require"
DATABASE_URL="postgresql://USER:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&sslmode=require"
JWT_SECRET="tu_secreto_largo_y_seguro"
```

Notas:

- `DIRECT_URL` es para migraciones Prisma (conexión directa).
- `DATABASE_URL` es para runtime de la app (pooler).
- `prisma.config.ts` usa `DIRECT_URL`.

## 4. Base de datos (Prisma)

Generar cliente:

```bash
npx prisma generate
```

Aplicar migraciones:

```bash
npx prisma migrate deploy
```

Si aparece `P1001` (no alcanza `HOST:5432`), revisa red/VPN/firewall y el connection string directo de Supabase.

## 5. Ejecutar en local

```bash
npm run dev
```

Abrir:

- `http://localhost:3000`

## 6. Flujo funcional actual

### 6.1 Autenticación

- Login en `/auth/login`.
- JWT en cookies `httpOnly`.
- Access + refresh token.
- Cierre por inactividad: 15 minutos.

### 6.2 Roles y vistas

- `SUPERADMIN`
  - `/dashboard/superadmin`: resumen.
  - `/dashboard/superadmin/empresas`: CRUD de empresas + perfil por empresa seleccionada.
  - `/dashboard/superadmin/pedidos`: revisa cargamentos (`Shipment`) y puede:
    - Aprobar: `PENDING -> AVAILABLE`
    - Rechazar: `PENDING -> CANCELLED`

- `CLIENT`
  - `/dashboard/admin`: crea y consulta cargamentos.
  - Al crear, el estado inicial es `PENDING`.

- `DRIVER`
  - `/dashboard/driver`: solo lectura.
  - Visualiza cargamentos `AVAILABLE`.

## 7. Estados de Shipment

- `PENDING`: creado por empresa, pendiente revisión.
- `AVAILABLE`: aprobado por superadmin, visible para conductores.
- `ASSIGNED`: asignado.
- `IN_TRANSIT`: en ruta.
- `DELIVERED`: entregado.
- `CANCELLED`: rechazado/cancelado.

## 8. Scripts útiles

```bash
npm run dev
npm run lint
npm run build
npx prisma generate
npx prisma migrate deploy
```

## 9. Estructura clave

- `app/`: páginas y API routes.
- `backend/services/`: lógica de negocio.
- `backend/utils/`: utilidades (`jwt`, `session`, `prisma`).
- `backend/prisma/schema.prisma`: modelo de datos.
- `backend/prisma/migrations/`: migraciones SQL.

## 10. Troubleshooting rápido

1. Error de migración `Schema engine error` o `P1001`:
   - Verifica `DIRECT_URL` con `sslmode=require`.
   - Confirma acceso de red al host directo `:5432`.

2. Error de sesión:
   - Revisa `JWT_SECRET`.
   - Borra cookies del navegador y vuelve a iniciar sesión.

3. Cambios de schema no reflejados:
   - Ejecuta `npx prisma generate`.
   - Reinicia `npm run dev`.

## 11. Estado del proyecto

Flujo operativo implementado:

1. Empresa crea cargamento.
2. Superadmin aprueba/rechaza.
3. Conductor ve los aprobados.

Pendiente recomendado:

- Agregar pruebas automatizadas (unit/e2e).
- Limpiar warning de hooks en `app/dashboard/company-operations-panel.tsx`.
