## ATS LTI ESM

Monorepo con:

- `backend/`: API NestJS + Prisma conectada a PostgreSQL.
- `frontend/`: Next.js (React) como frontend.
- `docker-compose.yml`: servicio PostgreSQL para desarrollo local.

### Requisitos previos

- Node.js 20+ y npm.
- Docker y Docker Compose.

### Resumen de pasos (orden recomendado)

1. **Clonar e instalar** dependencias en la raíz.
2. **Configurar variables de entorno**: `.env` en la raíz, `.env` en `backend/` (con `DATABASE_URL`) y `.env.local` en `frontend/`.
3. **Levantar PostgreSQL** con `docker compose up -d postgres`.
4. **Generar cliente Prisma y aplicar migraciones** en `backend/` (`prisma:generate` y `prisma:migrate`). Sin esto el backend fallará con *"@prisma/client did not initialize yet"*.
5. **Arrancar la app** con `npm run dev` desde la raíz.

---

### 1. Clonar e instalar dependencias

```bash
git clone <REPO_URL>
cd ats-lti-ESM

# Instalar dependencias del monorepo (raíz + workspaces frontend/backend)
npm install
```

### 2. Configurar variables de entorno

En la raíz del proyecto existe un `.env.example` con valores por defecto.

1. Copia el archivo en la raíz:

```bash
cp .env.example .env
```

2. (Opcional) Ajusta puertos o credenciales de PostgreSQL si lo necesitas:

- `BACKEND_PORT` (por defecto `3000`)
- `FRONTEND_PORT` (por defecto `3001`)
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`

3. Backend (**obligatorio** para Prisma y para que el backend arranque):

```bash
cd backend
cp .env.example .env
cd ..
```

Si no existe `backend/.env` con `DATABASE_URL`, verás errores al ejecutar `prisma migrate` o al levantar el backend.

El `.env.example` del backend define:

- `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/lti_db?schema=public`
- `PORT=3000`

4. Frontend:

```bash
cd frontend
cp .env.local.example .env.local
cd ..
```

El `.env.local.example` del frontend define:

- `NEXT_PUBLIC_API_URL=http://localhost:3000`

### 3. Levantar la base de datos con Docker

Desde la raíz del repo:

```bash
docker compose up -d postgres
```

Esto levanta un contenedor PostgreSQL (`lti-postgres`) con:

- Usuario: `POSTGRES_USER` (por defecto `postgres`)
- Password: `POSTGRES_PASSWORD` (por defecto `postgres`)
- Base de datos: `POSTGRES_DB` (por defecto `lti_db`)
- Puerto expuesto: `POSTGRES_PORT` (por defecto `5432`)

Puedes comprobar que el contenedor está funcionando con:

```bash
docker ps
```

### 4. Ejecutar migraciones Prisma y generar el cliente

**Haz este paso antes de ejecutar `npm run dev` por primera vez.** Con la base de datos ya levantada y `backend/.env` configurado:

```bash
cd backend

# 1. Generar cliente Prisma (necesario para que Nest arranque sin "Prisma client did not initialize yet")
npm run prisma:generate

# 2. Aplicar migración inicial (requiere DATABASE_URL en backend/.env y Postgres en marcha)
npm run prisma:migrate

cd ..
```

Si ves *"@prisma/client did not initialize yet"* al arrancar el backend, ejecuta en `backend/`:

```bash
npm run prisma:generate
```

y vuelve a lanzar `npm run dev` desde la raíz.

Si todo va bien:

- Se aplicará la migración inicial al esquema `public` de la base de datos `lti_db`.
- Se generará el cliente Prisma en `node_modules/@prisma/client`.

### 5. Levantar backend y frontend en desarrollo

Desde la raíz del monorepo (asegúrate de haber completado los pasos 2, 3 y 4 antes):

```bash
npm run dev
```

Este script arranca en paralelo:

- **Backend NestJS** en `http://localhost:3000` (o el puerto configurado en `BACKEND_PORT` / `PORT`).
- **Frontend Next.js** en `http://localhost:3001` (o el puerto configurado en `FRONTEND_PORT`).

También puedes arrancarlos por separado:

```bash
# Backend solo
npm run dev:backend

# Frontend solo
npm run dev:frontend
```

### 6. Verificaciones de salud y entorno

#### 6.1 Backend health check

Con el backend en ejecución, abre en el navegador o usa `curl`:

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{ "status": "ok" }
```

Si has cambiado el puerto, sustituye `3000` por el valor de `BACKEND_PORT` / `PORT`.

#### 6.2 Frontend funcionando

Con el frontend arrancado, abre:

- `http://localhost:3001`

Deberías ver la página principal de la app sin errores en consola del navegador.

Si configuraste `FRONTEND_PORT` con otro valor en `.env`, usa ese puerto.

#### 6.3 Conexión a la base de datos

La conexión a la base de datos se verifica principalmente al ejecutar `prisma migrate`:

- Si el comando `npm run prisma:migrate` se ejecuta sin errores, la aplicación se ha conectado correctamente al contenedor PostgreSQL definido en `docker-compose.yml`.
- También puedes conectarte manualmente a la base de datos usando un cliente (DBeaver, TablePlus, psql, etc.) con los datos:

  - Host: `localhost`
  - Puerto: `POSTGRES_PORT` (`5432` por defecto)
  - Usuario: `POSTGRES_USER`
  - Password: `POSTGRES_PASSWORD`
  - Base de datos: `POSTGRES_DB`

#### 6.4 Prisma client generado

Después de ejecutar:

```bash
cd backend
npm run prisma:generate
cd ..
```

Comprueba que:

- Existe el directorio `backend/node_modules/@prisma/client`.
- No aparecen errores de Prisma en la consola durante `prisma:generate`.

Con estas verificaciones tendrás la confirmación de que:

- El **backend** está en pie y responde en `/health`.
- El **frontend** arranca correctamente.
- La **base de datos PostgreSQL** está en ejecución y accesible.
- **Prisma** está configurado, genera su cliente y se conecta a la base de datos.

