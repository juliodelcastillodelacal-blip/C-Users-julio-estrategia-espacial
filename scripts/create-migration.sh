#!/bin/sh
# Genera migración Prisma inicial (ejecutar en local con Postgres activo)
set -e
npx prisma migrate dev --schema=apps/api/prisma/schema.prisma --name init
