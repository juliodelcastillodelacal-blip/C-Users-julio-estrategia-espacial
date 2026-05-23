# Imperio Galáctico — MMO espacial

MMO estratégico inspirado en OGame. Monorepo con **Next.js 15**, **NestJS**, **PostgreSQL**, **Redis** y motor de juego compartido.

## Estructura

| Ruta | Descripción |
|------|-------------|
| `apps/web` | Frontend Next.js — HUD futurista, PixiJS galaxia |
| `apps/api` | Backend NestJS — REST, WebSockets, Prisma |
| `packages/game-engine` | Fórmulas economía, combate, flotas |
| `packages/shared-types` | Tipos TypeScript compartidos |
| `legacy/index.html` | Prototipo single-file (referencia) |
| `docs/ARCHITECTURE.md` | Arquitectura detallada |

## Requisitos

- Node.js 20+
- Docker (PostgreSQL + Redis)

## Inicio rápido

```bash
# 1. Infraestructura
docker compose up -d

# 2. Dependencias
npm install

# 3. Variables de entorno
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Base de datos
npm run db:generate
npm run db:migrate

# 5. Desarrollo (web :3000 + api :3001)
npm run dev
```

- **UI:** http://localhost:3000  
- **API:** http://localhost:3001/api  
- **WebSocket:** ws://localhost:3001/game  

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registro + planeta inicial |
| POST | `/api/auth/login` | Login JWT |
| GET | `/api/empire/planets` | Planetas del jugador |
| POST | `/api/planets/:id/buildings/upgrade` | Cola construcción |
| POST | `/api/planets/:id/shipyard/build` | Cola naves |
| POST | `/api/research/planets/:id/queue` | Investigación |
| POST | `/api/fleets/planets/:id/send` | Enviar flota |
| GET | `/api/galaxy/:g/:s` | Vista sistema |
| GET | `/api/espionage/reports` | Informes espionaje |
| GET/POST | `/api/alliances/*` | Alianzas |
| GET | `/api/universe/events` | Eventos IA |

## Fases implementadas

**Fase 1** — Arquitectura, Prisma, Auth, economía, UI HUD  
**Fase 2** — BullMQ (producción/min, colas), hangar, investigación, flotas  
**Fase 3** — Combate por rondas, espionaje, galaxia PixiJS (zoom, minimapa)  
**Fase 4** — Alianzas, eventos universo, sonidos HUD, navegación móvil  

> Requiere **Redis** en marcha (`docker compose up`) para las colas BullMQ.

## Despliegue en producción (público)

Guía completa paso a paso: **[docs/DEPLOY.md](docs/DEPLOY.md)**

- Frontend → **Vercel** (`vercel.json`)
- API → **Railway** (`Dockerfile`, `railway.toml`)
- PostgreSQL + Redis → plugins Railway
- Deploy automático al hacer push a `main`

Plantilla de variables: [`.env.production.example`](.env.production.example)

## Prototipo legacy

El juego HTML original sigue en `legacy/index.html` (abrir directamente en el navegador, sin servidor).
