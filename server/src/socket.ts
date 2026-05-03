import { Server as SocketIOServer, type Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { SocketEvent, type SocketId } from "./types/socket";
import { USER_CONNECTION_STATUS, type User } from "./types/user";
import { logger } from "./lib/logger";

let userSocketMap: User[] = [];
let ioInstance: Server | null = null;

export function getActiveRooms(): number {
  const set = new Set(userSocketMap.map((u) => u.roomId));
  return set.size;
}

export function getActiveUserCount(): number {
  return userSocketMap.length;
}

function getUsersInRoom(roomId: string): User[] {
  return userSocketMap.filter((user) => user.roomId === roomId);
}

function getRoomId(socketId: SocketId): string | null {
  const roomId = userSocketMap.find(
    (user) => user.socketId === socketId,
  )?.roomId;
  if (!roomId) return null;
  return roomId;
}

function getUserBySocketId(socketId: SocketId): User | null {
  return userSocketMap.find((user) => user.socketId === socketId) ?? null;
}

export function attachSocketIO(httpServer: HttpServer): Server {
  const io = new SocketIOServer(httpServer, {
    cors: { origin: "*" },
    maxHttpBufferSize: 1e8,
    pingTimeout: 60000,
    path: "/api/socket.io",
  });
  ioInstance = io;

  io.on("connection", (socket) => {
    socket.on(SocketEvent.JOIN_REQUEST, ({ roomId, username }) => {
      const isUsernameExist = getUsersInRoom(roomId).filter(
        (u) => u.username === username,
      );
      if (isUsernameExist.length > 0) {
        io.to(socket.id).emit(SocketEvent.USERNAME_EXISTS);
        return;
      }
      const user: User = {
        username,
        roomId,
        status: USER_CONNECTION_STATUS.ONLINE,
        cursorPosition: 0,
        typing: false,
        socketId: socket.id,
        currentFile: null,
      };
      userSocketMap.push(user);
      socket.join(roomId);
      socket.broadcast.to(roomId).emit(SocketEvent.USER_JOINED, { user });
      const users = getUsersInRoom(roomId);
      io.to(socket.id).emit(SocketEvent.JOIN_ACCEPTED, { user, users });
    });

    socket.on("disconnecting", () => {
      const user = getUserBySocketId(socket.id);
      if (!user) return;
      const roomId = user.roomId;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.USER_DISCONNECTED, { user });
      userSocketMap = userSocketMap.filter((u) => u.socketId !== socket.id);
      socket.leave(roomId);
    });

    socket.on(
      SocketEvent.SYNC_FILE_STRUCTURE,
      ({ fileStructure, openFiles, activeFile, socketId }) => {
        io.to(socketId).emit(SocketEvent.SYNC_FILE_STRUCTURE, {
          fileStructure,
          openFiles,
          activeFile,
        });
      },
    );

    socket.on(
      SocketEvent.DIRECTORY_CREATED,
      ({ parentDirId, newDirectory }) => {
        const roomId = getRoomId(socket.id);
        if (!roomId) return;
        socket.broadcast.to(roomId).emit(SocketEvent.DIRECTORY_CREATED, {
          parentDirId,
          newDirectory,
        });
      },
    );

    socket.on(SocketEvent.DIRECTORY_UPDATED, ({ dirId, children }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast.to(roomId).emit(SocketEvent.DIRECTORY_UPDATED, {
        dirId,
        children,
      });
    });

    socket.on(SocketEvent.DIRECTORY_RENAMED, ({ dirId, newName }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast.to(roomId).emit(SocketEvent.DIRECTORY_RENAMED, {
        dirId,
        newName,
      });
    });

    socket.on(SocketEvent.DIRECTORY_DELETED, ({ dirId }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.DIRECTORY_DELETED, { dirId });
    });

    socket.on(SocketEvent.FILE_CREATED, ({ parentDirId, newFile }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.FILE_CREATED, { parentDirId, newFile });
    });

    socket.on(SocketEvent.FILE_UPDATED, ({ fileId, newContent }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.FILE_UPDATED, { fileId, newContent });
    });

    socket.on(SocketEvent.FILE_RENAMED, ({ fileId, newName }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.FILE_RENAMED, { fileId, newName });
    });

    socket.on(SocketEvent.FILE_DELETED, ({ fileId }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.FILE_DELETED, { fileId });
    });

    socket.on(SocketEvent.USER_OFFLINE, ({ socketId }) => {
      userSocketMap = userSocketMap.map((user) => {
        if (user.socketId === socketId) {
          return { ...user, status: USER_CONNECTION_STATUS.OFFLINE };
        }
        return user;
      });
      const roomId = getRoomId(socketId);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.USER_OFFLINE, { socketId });
    });

    socket.on(SocketEvent.USER_ONLINE, ({ socketId }) => {
      userSocketMap = userSocketMap.map((user) => {
        if (user.socketId === socketId) {
          return { ...user, status: USER_CONNECTION_STATUS.ONLINE };
        }
        return user;
      });
      const roomId = getRoomId(socketId);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.USER_ONLINE, { socketId });
    });

    socket.on(SocketEvent.SEND_MESSAGE, ({ message }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.RECEIVE_MESSAGE, { message });
    });

    socket.on(SocketEvent.TYPING_START, ({ cursorPosition }) => {
      userSocketMap = userSocketMap.map((user) => {
        if (user.socketId === socket.id) {
          return { ...user, typing: true, cursorPosition };
        }
        return user;
      });
      const user = getUserBySocketId(socket.id);
      if (!user) return;
      const roomId = user.roomId;
      socket.broadcast.to(roomId).emit(SocketEvent.TYPING_START, { user });
    });

    socket.on(SocketEvent.TYPING_PAUSE, () => {
      userSocketMap = userSocketMap.map((user) => {
        if (user.socketId === socket.id) {
          return { ...user, typing: false };
        }
        return user;
      });
      const user = getUserBySocketId(socket.id);
      if (!user) return;
      const roomId = user.roomId;
      socket.broadcast.to(roomId).emit(SocketEvent.TYPING_PAUSE, { user });
    });

    socket.on(SocketEvent.REQUEST_DRAWING, () => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast
        .to(roomId)
        .emit(SocketEvent.REQUEST_DRAWING, { socketId: socket.id });
    });

    socket.on(SocketEvent.SYNC_DRAWING, ({ drawingData, socketId }) => {
      socket.broadcast
        .to(socketId)
        .emit(SocketEvent.SYNC_DRAWING, { drawingData });
    });

    socket.on(SocketEvent.DRAWING_UPDATE, ({ snapshot }) => {
      const roomId = getRoomId(socket.id);
      if (!roomId) return;
      socket.broadcast.to(roomId).emit(SocketEvent.DRAWING_UPDATE, { snapshot });
    });
  });

  logger.info("Socket.IO attached at path /api/socket.io");
  return io;
}

export function getIO(): Server | null {
  return ioInstance;
}
