import type { GameMap, FoldLine, Room, FoldState, FoldedRoomMapping } from './mapData';
import { getRoomId, getRoomById, getRoomByPosition } from './mapData';

export function getMirroredPosition(
  x: number,
  y: number,
  foldLine: FoldLine
): { x: number; y: number } {
  if (foldLine.direction === 'horizontal') {
    const distance = y - foldLine.position;
    const mirroredY = foldLine.position - distance + 1;
    return { x, y: mirroredY };
  } else {
    const distance = x - foldLine.position;
    const mirroredX = foldLine.position - distance + 1;
    return { x: mirroredX, y };
  }
}

export function isOnFoldSide(
  x: number,
  y: number,
  foldLine: FoldLine
): boolean {
  if (foldLine.direction === 'horizontal') {
    if (foldLine.foldSide === 'positive') {
      return y > foldLine.position;
    } else {
      return y <= foldLine.position;
    }
  } else {
    if (foldLine.foldSide === 'positive') {
      return x > foldLine.position;
    } else {
      return x <= foldLine.position;
    }
  }
}

function getSharedWallDirection(
  foldLine: FoldLine
): 'top' | 'bottom' | 'left' | 'right' {
  if (foldLine.direction === 'horizontal') {
    if (foldLine.foldSide === 'positive') {
      return 'top';
    } else {
      return 'bottom';
    }
  } else {
    if (foldLine.foldSide === 'positive') {
      return 'left';
    } else {
      return 'right';
    }
  }
}

function getOppositeWall(wall: 'top' | 'bottom' | 'left' | 'right'): 'top' | 'bottom' | 'left' | 'right' {
  const opposites: Record<'top' | 'bottom' | 'left' | 'right', 'top' | 'bottom' | 'left' | 'right'> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left'
  };
  return opposites[wall];
}

export function computeFoldState(map: GameMap, foldLineId: string): FoldState | null {
  const foldLine = map.foldLines.find(f => f.id === foldLineId);
  if (!foldLine) return null;

  const foldedRooms = new Map<string, string>();
  const connections: FoldedRoomMapping[] = [];
  const sharedWallDir = getSharedWallDirection(foldLine);
  const targetWallDir = getOppositeWall(sharedWallDir);

  for (const room of map.rooms) {
    if (isOnFoldSide(room.x, room.y, foldLine)) {
      const mirrored = getMirroredPosition(room.x, room.y, foldLine);
      const targetRoom = getRoomByPosition(map, mirrored.x, mirrored.y);

      if (targetRoom) {
        foldedRooms.set(room.id, targetRoom.id);

        const sourceHasWall = room.walls[sharedWallDir];
        const targetHasWall = targetRoom.walls[targetWallDir];

        if (!sourceHasWall && !targetHasWall) {
          connections.push({
            originalId: room.id,
            targetId: targetRoom.id,
            sharedWall: sharedWallDir
          });
        }
      }
    }
  }

  return {
    foldLineId,
    foldedRooms,
    connections
  };
}

export function getEffectiveRoomId(
  roomId: string,
  foldHistory: FoldState[]
): string {
  let currentId = roomId;

  for (const fold of foldHistory) {
    const mapped = fold.foldedRooms.get(currentId);
    if (mapped) {
      currentId = mapped;
    }
  }

  return currentId;
}

export function getEffectivePosition(
  x: number,
  y: number,
  foldHistory: FoldState[]
): { x: number; y: number } {
  let posX = x;
  let posY = y;

  for (const fold of foldHistory) {
    const foldLine = fold.foldLineId;
  }

  return { x: posX, y: posY };
}

export function areRoomsConnectedByFold(
  roomAId: string,
  roomBId: string,
  foldHistory: FoldState[]
): boolean {
  for (const fold of foldHistory) {
    for (const conn of fold.connections) {
      if (
        (conn.originalId === roomAId && conn.targetId === roomBId) ||
        (conn.originalId === roomBId && conn.targetId === roomAId)
      ) {
        return true;
      }
    }

    const effectiveA = fold.foldedRooms.get(roomAId);
    const effectiveB = fold.foldedRooms.get(roomBId);

    if (effectiveA && effectiveB && effectiveA === effectiveB) {
      return true;
    }
  }

  return false;
}
