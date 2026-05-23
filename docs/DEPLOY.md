# Despliegue público — Imperio Galáctico

Guía para publicar el MMO con **Vercel** (frontend) + **Railway** (API, PostgreSQL, Redis).

## Arquitectura en producción

```
Usuario → https://tu-juego.vercel.app (Next.js)
              ↓ REST /api
          https://tu-api.up.railway.app (NestJS + Docker)
              ↓                    ↓
         PostgreSQL              Redis
         (Railway)            (Railway)
              ↑ WebSocket (Socket.IO /game)
```

---

## Requisitos previos

1. Cuenta [GitHub](https://github.com) con el código subido
2. Cuenta [Vercel](https://vercel.com)
3. Cuenta [Railway](https://railway.com)
4. Node.js 20+ en local (para generar `package-lock.json` y migraciones)

---

## Paso 1 — Preparar el repositorio

```bash
cd estrategia-espacial
npm install
npm run db:generate
npm run db:push
git add .
git commit -m "chore: prepare production deploy"
git push origin main
```

Opcional (recomendado): crear migración formal antes de producción:

```bash
npm run db:migrate
# Nombre sugerido: init
git add apps/api/prisma/migrations
git commit -m "chore: add prisma migrations"
git push
```

---

## Paso 2 — Railway: PostgreSQL + Redis

1. Entra en [railway.app](https://railway.app) → **New Project**
2. **Add PostgreSQL** → copia `DATABASE_URL` (Variables del servicio)
3. **Add Redis** → copia `REDIS_URL`
4. **Add GitHub Repo** → selecciona tu repositorio
5. Railway detectará `Dockerfile` y `railway.toml` en la raíz

### Variables del servicio API (Settings → Variables)

| Variable | Valor |
|----------|--------|
| `DATABASE_URL` | Referencia `${{Postgres.DATABASE_URL}}` o pegar URL |
| `REDIS_URL` | Referencia `${{Redis.REDIS_URL}}` |
| `JWT_SECRET` | String aleatorio ≥ 32 caracteres |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `CORS_ORIGIN` | `https://TU-PROYECTO.vercel.app` (actualizar tras Vercel) |
| `JWT_EXPIRES_IN` | `15m` |

`PORT` lo asigna Railway automáticamente.

6. **Settings → Networking → Generate Domain**  
   Obtendrás algo como: `https://imperio-api-production.up.railway.app`

7. Comprueba salud:  
   `https://TU-DOMINIO-RAILWAY.up.railway.app/api/health`  
   Debe responder `{ "status": "ok", ... }`

---

## Paso 3 — Vercel: Frontend

1. [vercel.com](https://vercel.com) → **Add New Project** → importa el repo de GitHub
2. Configuración del proyecto:

| Campo | Valor |
|-------|--------|
| **Framework Preset** | Next.js |
| **Root Directory** | dejar vacío (raíz del monorepo) |
| **Build Command** | `npm run build:web` |
| **Install Command** | `npm install` |
| **Output Directory** | `apps/web/.next` |

(O usa el `vercel.json` ya incluido en la raíz.)

3. **Environment Variables** (Production):

| Variable | Valor |
|----------|--------|
| `NEXT_PUBLIC_API_URL` | `https://TU-DOMINIO-RAILWAY.up.railway.app/api` |
| `NEXT_PUBLIC_WS_URL` | `https://TU-DOMINIO-RAILWAY.up.railway.app` |

4. **Deploy**

5. Copia la URL de Vercel: `https://tu-proyecto.vercel.app`

---

## Paso 4 — Cerrar el círculo (CORS)

Vuelve a **Railway → Variables** del servicio API y actualiza:

```
CORS_ORIGIN=https://tu-proyecto.vercel.app
```

Si usas dominio custom en Vercel:

```
CORS_ORIGIN=https://juego.tudominio.com,https://tu-proyecto.vercel.app
```

Redeploy del servicio API en Railway.

---

## Paso 5 — Probar el juego público

1. Abre `https://tu-proyecto.vercel.app/register`
2. Crea una cuenta → se crea planeta inicial en PostgreSQL
3. Juega: edificios, hangar, flotas
4. Abre DevTools → Network: las peticiones deben ir a `*.railway.app/api`

### WebSockets

El cliente conecta a `NEXT_PUBLIC_WS_URL` namespace `/game`.  
En Railway, Socket.IO usa el mismo dominio HTTPS (transporte `polling` + `websocket`).

---

## Deploy automático con GitHub

| Plataforma | Comportamiento |
|------------|----------------|
| **Vercel** | Push a `main` → redeploy frontend |
| **Railway** | Push a `main` → rebuild Docker API |
| **GitHub Actions** | `.github/workflows/ci.yml` valida build en cada PR/push |

Conecta ambos servicios al mismo branch `main` en la configuración de GitHub.

---

## Archivos de despliegue incluidos

| Archivo | Uso |
|---------|-----|
| `Dockerfile` | Imagen optimizada API para Railway |
| `.dockerignore` | Build más rápido |
| `railway.toml` / `railway.json` | Healthcheck y Docker builder |
| `vercel.json` | Build monorepo Next.js |
| `scripts/start-api.sh` | Migraciones + arranque NestJS |
| `.env.production.example` | Plantilla de variables |
| `.github/workflows/ci.yml` | CI build |

---

## Comandos útiles en local

```bash
# Simular build de producción
npm run build

# Probar imagen Docker (como Railway)
npm run docker:build
docker run --rm -p 3001:3001 \
  -e DATABASE_URL="..." \
  -e REDIS_URL="redis://localhost:6379" \
  -e JWT_SECRET="local-test-secret-minimum-32-chars" \
  -e CORS_ORIGIN="http://localhost:3000" \
  imperio-api
```

---

## Solución de problemas

### API no arranca en Railway
- Revisa logs: **Deployments → View logs**
- Confirma `DATABASE_URL` y `REDIS_URL`
- `JWT_SECRET` obligatorio

### CORS / login falla desde Vercel
- `CORS_ORIGIN` debe coincidir exactamente con la URL de Vercel (https, sin `/` final)
- Incluye preview URLs si pruebas branches: `https://xxx.vercel.app,https://tu-proyecto.vercel.app`

### WebSocket no conecta
- `NEXT_PUBLIC_WS_URL` sin `/api` al final
- Mismo dominio que la API Railway
- No mezclar `http` en frontend y `https` en API

### Base de datos vacía
- Primer deploy ejecuta `prisma db push` si no hay carpeta `migrations/`
- Registra un usuario en `/register` para crear el primer planeta

### Build Vercel falla
- Ejecuta `npm run build:web` en local y corrige errores TypeScript
- Verifica que `package-lock.json` esté en el repo (`npm install` + commit)

---

## Dominio propio (opcional)

**Vercel:** Settings → Domains → añade `juego.tudominio.com`  
**Railway:** Settings → Custom Domain → `api.tudominio.com`  

Actualiza:
- `CORS_ORIGIN=https://juego.tudominio.com`
- `NEXT_PUBLIC_API_URL=https://api.tudominio.com/api`
- `NEXT_PUBLIC_WS_URL=https://api.tudominio.com`

---

## Checklist final

- [ ] PostgreSQL en Railway conectado
- [ ] Redis en Railway conectado
- [ ] API con dominio público + `/api/health` OK
- [ ] Vercel con variables `NEXT_PUBLIC_*`
- [ ] `CORS_ORIGIN` = URL de Vercel
- [ ] Registro de usuario funciona
- [ ] Producción de recursos (Redis + BullMQ activo)

¡Tu MMO estará en línea para cualquier jugador con la URL de Vercel!
