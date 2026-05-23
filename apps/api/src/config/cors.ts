/**
 * Orígenes permitidos para CORS HTTP y WebSockets (Socket.IO).
 * CORS_ORIGIN puede ser una lista separada por comas o "*" (solo si lo aceptas explícitamente).
 */
export function getCorsOrigins(): string[] | string | boolean {
  const raw = process.env.CORS_ORIGIN?.trim();

  if (!raw) {
    return process.env.NODE_ENV === "production"
      ? []
      : ["http://localhost:3000", "http://127.0.0.1:3000"];
  }

  if (raw === "*") return true;

  return raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function getCorsOptions() {
  const origin = getCorsOrigins();
  return {
    origin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}
