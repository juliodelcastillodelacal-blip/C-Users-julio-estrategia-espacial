# Arquitectura — Imperio Galáctico MMO

## Visión

MMO espacial estratégico (inspirado en OGame) con economía en tiempo real, combate por rondas, galaxia interactiva y alianzas.

## Monorepo

```
estrategia-espacial/
├── apps/
│   ├── web/          # Next.js 15 — UI futurista, PixiJS galaxia
│   └── api/          # NestJS — REST + WebSockets + colas BullMQ
├── packages/
│   ├── shared-types/ # Tipos TypeScript compartidos
│   └── game-engine/  # Fórmulas, combate, producción (sin I/O)
├── legacy/           # Prototipo HTML single-file (referencia)
└── docker-compose.yml
```

## Capas backend (Clean Architecture)

```
Presentation  → Controllers, Gateways (HTTP/WS)
Application   → Use cases, DTOs, event handlers
Domain        → Entidades, reglas de juego (delegadas a game-engine)
Infrastructure→ Prisma, Redis, BullMQ, JWT
```

## Módulos NestJS

| Módulo | Responsabilidad |
|--------|-----------------|
| `AuthModule` | JWT, refresh, registro, login |
| `EmpireModule` | Planetas, lunas, estaciones del jugador |
| `EconomyModule` | Producción tick, almacenes, energía |
| `BuildingsModule` | Colas construcción, costes, requisitos |
| `ResearchModule` | Árbol tecnológico, colas investigación |
| `FleetModule` | Misiones, viaje, combustible |
| `CombatModule` | Motor batalla por rondas |
| `GalaxyModule` | Vista universo, coordenadas |
| `AllianceModule` | Alianzas, chat, permisos |
| `NotificationsModule` | Push WS + persistencia |
| `JobsModule` | BullMQ: ticks, llegadas flota, combates |

## Tiempo real

- **WebSocket** (`/game`): recursos, flotas, ataques, notificaciones
- **BullMQ**: producción cada minuto, finalización colas, llegada flotas
- **Redis**: sesiones, rate limit, pub/sub para WS horizontal

## Frontend

- **Zustand**: estado UI local (paneles, selección planeta)
- **React Query**: datos servidor, invalidación tras WS
- **Framer Motion**: transiciones HUD
- **PixiJS**: vista galaxia (zoom, órbitas, selección)

## Despliegue objetivo

- Frontend → Vercel
- API + workers → Railway/VPS + Docker
- PostgreSQL + Redis → managed o Docker

## Fases de desarrollo

1. **Fase 1** ✅ Auth, planeta, edificios, economía, UI HUD
2. **Fase 2** ✅ BullMQ, hangar, investigación, flotas
3. **Fase 3** ✅ Combate, espionaje, galaxia PixiJS interactiva
4. **Fase 4** ✅ Alianzas, eventos IA, sonido, mobile tabs
