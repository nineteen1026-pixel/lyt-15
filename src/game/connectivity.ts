import type { GameMap, Room, FoldState, Position } from './mapData';
import { getRoomByPosition, getRoomById, getRoomId } from './mapData';
import { getEffectiveRoomId, areRoomsConnectedByFold } from './fold';

interface NeighborInfo {
  roomId: string;
  direction: 'top' | 'right' | 'bottom' | 'left';
}

function getNeighbors(room: Room): NeighborInfo[] {
  const neighbors: NeighborInfo[] = [];

  neighbors.push({ roomId: getRoomId(room.x, room.y - 1), direction: 'top' });
  neighbors.push({ roomId: getRoomId(room.x + 1, room.y), direction: 'right' });
  neighbors.push({ roomId: getRoomId(room.x, room.y + 1), direction: 'bottom' });
  neighbors.push({ roomId: getRoomId(room.x - 1, room.y), direction: 'left' });

  return neighbors;
}

function getOppositeDirection(dir: 'top' | 'right' | 'bottom' | 'left'): 'top' | 'right' | 'bottom' | 'left' {
  const opposites: Record<'top' | 'right' | 'bottom' | 'left', 'top' | 'right' | 'bottom' | 'left'> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left'
  };
  return opposites[dir];
}

export function areAdjacentRoomsConnected(
  roomA: Room,
  roomB: Room,
  direction: 'top' | 'right' | 'bottom' | 'left'
): boolean {
  const wallA = roomA.walls[direction];
  const wallB = roomB.walls[getOppositeDirection(direction)];
  return !wallA && !wallB;
}

export function findPath(
  map: GameMap,
  start: Position,
  end: Position,
  foldHistory: FoldState[]
): string[] | null {
  const startRoom = getRoomByPosition(map, start.x, start.y);
  const endRoom = getRoomByPosition(map, end.x, end.y);

  if (!startRoom || !endRoom) return null;

  const startId = startRoom.id;
  const endId = endRoom.id;

  const effectiveStartId = getEffectiveRoomId(startId, foldHistory);
  const effectiveEndId = getEffectiveRoomId(endId, foldHistory);

  if (effectiveStartId === effectiveEndId) {
    return [startId, endId];
  }

  const visited = new Set<string>();
  const queue: { roomId: string; path: string[] }[] = [];
  const roomMap = new Map<string, Room>();

  for (const room of map.rooms) {
    roomMap.set(room.id, room);
  }

  queue.push({ roomId: startId, path: [startId] });
  visited.add(effectiveStartId);

  while (queue.length > 0) {
    const { roomId, path } = queue.shift()!;
    const currentRoom = roomMap.get(roomId);
    if (!currentRoom) continue;

    const neighbors = getNeighbors(currentRoom);

    for (const neighbor of neighbors) {
      const neighborRoom = roomMap.get(neighbor.roomId);
      if (!neighborRoom) continue;

      if (areAdjacentRoomsConnected(currentRoom, neighborRoom, neighbor.direction)) {
        const effectiveNeighborId = getEffectiveRoomId(neighbor.roomId, foldHistory);

        if (!visited.has(effectiveNeighborId)) {
          const newPath = [...path, neighbor.roomId];

          if (effectiveNeighborId === effectiveEndId || neighbor.roomId === endId) {
            if (neighbor.roomId !== endId) {
              newPath.push(endId);
            }
            return newPath;
          }

          visited.add(effectiveNeighborId);
          queue.push({ roomId: neighbor.roomId, path: newPath });
        }
      }
    }

    for (const fold of foldHistory) {
      for (const conn of fold.connections) {
      let connectedRoomId: string | null = null;

      if (conn.originalId === roomId) {
        connectedRoomId = conn.targetId;
      } else if (conn.targetId === roomId) {
        connectedRoomId = conn.originalId;
      }

      if (connectedRoomId && !visited.has(connectedRoomId)) {
        const effectiveConnected = roomMap.get(connectedRoomId);
        if (effectiveConnected) {
          const newPath = [...path, connectedRoomId];

          if (connectedRoomId === endId ||
              getEffectiveRoomId(connectedRoomId, foldHistory) === effectiveEndId) {
            if (connectedRoomId !== endId) {
              newPath.push(endId);
            }
            return newPath;
          }

          visited.add(connectedRoomId);
          queue.push({ roomId: connectedRoomId, path: newPath });
        }
      }
    }
    }
  }

  return null;
}

export function canReachEnd(
  map: GameMap,
  foldHistory: FoldState[]
): boolean {
  const path = findPath(map, map.start, map.end, foldHistory);
  return path !== null;
}

export function getAllConnectedRooms(
  map: GameMap,
  roomId: string,
  foldHistory: FoldState[]
): Set<string> {
  const room = getRoomById(map, roomId);
  if (!room) return new Set();

  const visited = new Set<string>();
  const queue: string[] = [];
  const roomMap = new Map<string, Room>();

  for (const r of map.rooms) {
    roomMap.set(r.id, r);
  }

  const effectiveId = getEffectiveRoomId(roomId, foldHistory);
  queue.push(roomId);
  visited.add(effectiveId);

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const currentRoom = roomMap.get(currentId);
    if (!currentRoom) continue;

    const neighbors = getNeighbors(currentRoom);

    for (const neighbor of neighbors) {
      const neighborRoom = roomMap.get(neighbor.roomId);
      if (!neighborRoom) continue;

      if (areAdjacentRoomsConnected(currentRoom, neighborRoom, neighbor.direction)) {
        const effectiveNeighborId = getEffectiveRoomId(neighbor.roomId, foldHistory);

        if (!visited.has(effectiveNeighborId)) {
          visited.add(effectiveNeighborId);
          queue.push(neighbor.roomId);
        }
      }
    }

    for (const fold of foldHistory) {
      for (const conn of fold.connections) {
        let connectedId: string | null = null;

        if (conn.originalId === currentId) {
          connectedId = conn.targetId;
        } else if (conn.targetId === currentId) {
          connectedId = conn.originalId;
        }

        if (connectedId && !visited.has(connectedId)) {
          visited.add(connectedId);
          queue.push(connectedId);
        }
      }
    }
  }

  return visited;
}
