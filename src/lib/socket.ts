import { io, type Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

let socket: Socket | null = null;
let socketToken: string | null = null;

/**
 * One shared connection to the backend's `/notifications` namespace,
 * authenticated with the current access token. Reconnects with the new
 * token whenever it changes (refresh, org switch).
 */
export function getNotificationSocket(token: string): Socket {
  if (socket && socketToken === token) return socket;
  socket?.disconnect();
  socketToken = token;
  socket = io(`${SOCKET_URL}/notifications`, {
    auth: { token },
  });
  return socket;
}

export function disconnectNotificationSocket(): void {
  socket?.disconnect();
  socket = null;
  socketToken = null;
}
