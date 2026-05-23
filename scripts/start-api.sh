#!/bin/sh
set -e

echo "==> Imperio Galáctico API — arranque producción"

if [ -z "$DATABASE_URL" ]; then
  echo "ERROR: DATABASE_URL no está definida"
  exit 1
fi

if [ -z "$JWT_SECRET" ]; then
  echo "ERROR: JWT_SECRET no está definida"
  exit 1
fi

echo "==> Aplicando esquema base de datos..."
if [ -d "apps/api/prisma/migrations" ] && [ "$(ls -A apps/api/prisma/migrations 2>/dev/null | grep -v migration_lock)" ]; then
  npx prisma migrate deploy --schema=apps/api/prisma/schema.prisma
else
  echo "Sin migraciones SQL: usando prisma db push (primer despliegue)"
  npx prisma db push --schema=apps/api/prisma/schema.prisma --skip-generate
fi

echo "==> Iniciando servidor NestJS..."
exec node apps/api/dist/main.js
