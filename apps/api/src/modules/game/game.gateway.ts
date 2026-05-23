import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { getCorsOrigins } from "../../config/cors";

/**
 * WebSocket tiempo real — recursos, flotas, ataques, notificaciones.
 * Autenticación JWT en handshake (fase siguiente).
 */
@WebSocketGateway({
  namespace: "/game",
  cors: {
    origin: getCorsOrigins(),
    credentials: true,
  },
  transports: ["websocket", "polling"],
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    console.log(`WS connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`WS disconnected: ${client.id}`);
  }

  emitToUser(userId: string, event: string, payload: unknown) {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  /** Actualización de recursos en tiempo real */
  pushResources(userId: string, planetId: string, resources: unknown) {
    this.emitToUser(userId, "resources:update", { planetId, resources, timestamp: Date.now() });
  }
}
