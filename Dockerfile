# =============================================================================
# Imperio Galáctico — API (NestJS) · Railway
# Contexto de build: raíz del monorepo
# =============================================================================
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/game-engine/package.json ./packages/game-engine/

RUN npm install

COPY packages ./packages
COPY apps/api ./apps/api
COPY scripts ./scripts

RUN npm run build -w @imperio/shared-types \
 && npm run build -w @imperio/game-engine \
 && npm run prisma:generate -w @imperio/api \
 && npm run build -w @imperio/api

# Imagen final ligera (solo API + dependencias de producción)
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl wget
ENV NODE_ENV=production
WORKDIR /app

RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001 -G nodejs

COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/scripts/start-api.sh ./scripts/start-api.sh

RUN chmod +x ./scripts/start-api.sh
USER nestjs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3001}/api/health" || exit 1

CMD ["./scripts/start-api.sh"]
